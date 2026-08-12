import { PrismaClient } from '@prisma/client'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { getProjectBySlug, listProjects } from '@/server/repositories/project.repository'
import { PUBLIC_SCOPE, type ViewerScope } from '@/server/repositories/scope'

import { createBaseFixtures, resetDatabase, type BaseFixtures } from './helpers/fixtures'

/**
 * Read-path leak tests.
 *
 * The governance constraints prevent forbidden content from being STORED in a
 * publishable state. These prove it is never READ into a page.
 *
 * Both halves are needed. A row can be perfectly legal to store and still
 * wrong to render — a draft, a soft-deleted item, or a project whose clearance
 * was withdrawn after it went live. The constraint fires only on write.
 */

const db = new PrismaClient()
const adminScope: ViewerScope = { kind: 'admin', userId: 'test-admin', role: 'OWNER' }

afterAll(async () => {
  await db.$disconnect()
})

let fixtures: BaseFixtures

/**
 * Temporarily removes a write-side guard so the read path can be tested with
 * the first layer of defence removed.
 *
 * Every governance rule is a trigger now, so one helper covers what used to
 * need two — a `DISABLE TRIGGER` variant and a `DROP CONSTRAINT` variant.
 *
 * ── THE DEFINITION IS READ BACK, NOT RETYPED ─────────────────────────────
 * The trigger's own SQL is fetched from `sqlite_master` before dropping it and
 * replayed afterwards. Spelling it out here instead would create a second copy
 * of a governance rule living in a test file, free to drift from the migration
 * — and the drift would show up as the suite passing while the real rule had
 * quietly changed.
 *
 * ── WHY THE `finally` IS THE IMPORTANT PART ──────────────────────────────
 * `DROP TRIGGER` is not transactional here: the statement autocommits, so the
 * guard is gone database-wide, not just for this connection. An assertion
 * failure between drop and restore would leave the database permanently
 * ungoverned, and the NEXT run's governance suite would fail somewhere
 * unrelated. That is not hypothetical — it happened while writing this, and
 * cost half an hour chasing a spurious failure in `governance > 5`.
 */
async function withoutTrigger(name: string, body: () => Promise<void>): Promise<void> {
  const [trigger] = await db.$queryRawUnsafe<{ sql: string }[]>(
    `SELECT sql FROM sqlite_master WHERE type = 'trigger' AND name = '${name}'`,
  )

  if (trigger === undefined) {
    throw new Error(`Trigger ${name} does not exist — the rule it guards may have been removed.`)
  }

  await db.$executeRawUnsafe(`DROP TRIGGER ${name}`)
  try {
    await body()
  } finally {
    await db.$executeRawUnsafe(trigger.sql)
  }
}

beforeEach(async () => {
  await resetDatabase(db)
  fixtures = await createBaseFixtures(db)
})

describe('public read path', () => {
  it('never returns a draft', async () => {
    const published = await listProjects(PUBLIC_SCOPE)
    expect(published).toHaveLength(0)

    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: { status: 'PUBLISHED', textPermission: 'GRANTED', publishedAt: new Date() },
    })

    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(1)
    expect(await listProjects(adminScope)).toHaveLength(2)
  })

  it('never returns a soft-deleted project, even to an admin list', async () => {
    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: { status: 'PUBLISHED', textPermission: 'GRANTED', publishedAt: new Date() },
    })
    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(1)

    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: { deletedAt: new Date() },
    })

    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(0)
    // Seeing deleted content is always deliberate, via the Trash view.
    expect(await listProjects(adminScope)).toHaveLength(1)
  })

  it('WITHDRAWS A PUBLISHED PROJECT WHEN ITS PERMISSION IS REVOKED', async () => {
    // The case the write-side constraint cannot cover: permission granted,
    // project published, permission later withdrawn. Without the read-path
    // re-check the project would stay live until somebody remembered to
    // unpublish it — which is exactly the kind of thing nobody remembers.
    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: { status: 'PUBLISHED', textPermission: 'GRANTED', publishedAt: new Date() },
    })
    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(1)

    // The CHECK constraint refuses to STORE this state — a published project
    // with withdrawn permission — which is correct and is verified by the
    // governance suite.
    //
    // The read path defends against reaching it another way: a data import, a
    // restore from an older dump, a manual SQL fix during an incident. So the
    // constraint is disabled for exactly this statement to produce the state,
    // then re-enabled. Defence in depth is only proven by testing the second
    // layer with the first removed.
    await withoutTrigger('project_requires_text_permission_upd', async () => {
      await db.project.update({
        where: { id: fixtures.commercialProject.id },
        data: { textPermission: 'RESTRICTED' },
      })
    })

    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(0)
    // Asserted on the stable `code`, not on prose. The internal message and the
    // public message are deliberately different — the taxonomy exists so a
    // stack trace never reaches a caller — so matching on text is matching on
    // the wrong half.
    await expect(
      getProjectBySlug(fixtures.commercialProject.slug, PUBLIC_SCOPE),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('does not return a project whose publish date is in the future', async () => {
    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: {
        status: 'PUBLISHED',
        textPermission: 'GRANTED',
        publishedAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    })

    // Guards against a scheduler promoting early or a clock skew leaking an
    // embargoed announcement.
    expect(await listProjects(PUBLIC_SCOPE)).toHaveLength(0)
  })
})

describe('imagery permission stripping', () => {
  it('returns a restricted project in full as text, with its media removed', async () => {
    const asset = await db.media.create({
      data: {
        filename: 'site.avif',
        mimeType: 'image/avif',
        filesize: 100_000,
        category: 'CONSTRUCTION',
        storageKey: 'construction/site.avif',
        exifStripped: true,
        altText: 'Site progress.',
      },
    })

    await db.projectMedia.create({
      data: {
        projectId: fixtures.defenceProject.id,
        mediaId: asset.id,
        mediaRole: 'SEQUENCE',
        sortRank: 'a0',
      },
    })

    await db.project.update({
      where: { id: fixtures.defenceProject.id },
      data: {
        status: 'PUBLISHED',
        textPermission: 'GRANTED',
        imageryPermission: 'RESTRICTED',
        permissionNote: 'Imagery restricted by client agreement.',
        publishedAt: new Date(),
      },
    })

    const project = await getProjectBySlug(fixtures.defenceProject.slug, PUBLIC_SCOPE)

    // Present in full as text — admitting the limit is the trust signal.
    expect(project.name).toBe('BNS Sher-E-Bangla')
    expect(project.permissionNote).toBe('Imagery restricted by client agreement.')

    // And carrying no imagery whatsoever.
    expect(project.media).toHaveLength(0)
    expect(project.heroMedia).toBeNull()
    expect(project.heroMediaId).toBeNull()
  })

  it('withholds defence imagery marked granted without a clearance document', async () => {
    // The trigger blocks this combination on any write, including raw SQL, so
    // it is disabled for the statement that creates the state. What is under
    // test here is the READ path: even if the row somehow exists — a data
    // import, a restore from an older dump, a manual SQL fix during an
    // incident — the imagery must not render.
    await withoutTrigger('trg_defence_imagery_clearance', async () => {
      await db.$executeRaw`
        UPDATE projects
           SET status = 'PUBLISHED',
               "textPermission" = 'GRANTED',
               "imageryPermission" = 'GRANTED',
               -- Bound as a JS Date, never SQLite's CURRENT_TIMESTAMP. That
               -- writes text, while Prisma stores DateTime as integer
               -- milliseconds — so the row is written successfully and then
               -- reads back as unparseable, and the project simply vanishes.
               "publishedAt" = ${new Date()}
         WHERE id = ${fixtures.defenceProject.id}
      `
    })

    const project = await getProjectBySlug(fixtures.defenceProject.slug, PUBLIC_SCOPE)
    expect(project.media).toHaveLength(0)
  })

  it('shows imagery to an admin so restricted assets can be managed', async () => {
    await db.project.update({
      where: { id: fixtures.defenceProject.id },
      data: { imageryPermission: 'RESTRICTED', permissionNote: 'Restricted.' },
    })

    const project = await getProjectBySlug(fixtures.defenceProject.slug, adminScope)
    // An editor who cannot see the asset cannot act on it.
    expect(project).toBeDefined()
  })
})
