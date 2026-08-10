import { Prisma, PrismaClient } from '@prisma/client'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { createBaseFixtures, resetDatabase, type BaseFixtures } from './helpers/fixtures'

/**
 * THE SEVEN GOVERNANCE TESTS — the system's conscience.
 *
 * Every assertion here defends a rule that Phases 2 and 3 established as an
 * ethical or legal commitment rather than a preference. They are the reason the
 * constraints live in the database instead of in a style guide: application
 * layers get rewritten, and the next team will not have read the brand
 * documents.
 *
 * These run against a REAL Postgres branch database. They cannot be mocked —
 * mocking the database would mock the thing under test.
 *
 * If any test here fails, the CMS does not ship.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §13.3
 */

const db = new PrismaClient()

afterAll(async () => {
  await db.$disconnect()
})

let fixtures: BaseFixtures

beforeEach(async () => {
  await resetDatabase(db)
  fixtures = await createBaseFixtures(db)
})

// A check_violation surfaces from both CHECK constraints and our triggers.
const CHECK_VIOLATION = /check_violation|violates check constraint|23514/i

describe('governance constraints', () => {
  // ---------------------------------------------------------------------------
  it('1 — refuses to publish a testimonial without granted, documented consent', async () => {
    // The résumé names two private referees together with their personal mobile
    // numbers. This is the constraint that makes publishing them impossible.
    const draft = await db.testimonial.create({
      data: {
        authorName: 'A. Referee',
        quote: 'He delivered on time.',
        consentStatus: 'NONE',
        status: 'DRAFT',
        sortRank: 'a0',
      },
    })

    await expect(
      db.testimonial.update({ where: { id: draft.id }, data: { status: 'PUBLISHED' } }),
    ).rejects.toThrow(CHECK_VIOLATION)

    // Consent alone is insufficient — the signed document must be attached.
    await expect(
      db.testimonial.update({
        where: { id: draft.id },
        data: { status: 'PUBLISHED', consentStatus: 'GRANTED' },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)

    // With both, publication succeeds.
    const published = await db.testimonial.update({
      where: { id: draft.id },
      data: {
        status: 'PUBLISHED',
        consentStatus: 'GRANTED',
        consentDocumentId: fixtures.consentDocument.id,
        consentDate: new Date(),
      },
    })
    expect(published.status).toBe('PUBLISHED')
  })

  // ---------------------------------------------------------------------------
  it('2 — refuses to publish a project without written text clearance', async () => {
    const project = await db.project.create({
      data: {
        ...fixtures.projectDefaults,
        slug: 'unpermitted-project',
        name: 'Unpermitted Project',
        textPermission: 'PENDING',
      },
    })

    await expect(
      db.project.update({ where: { id: project.id }, data: { status: 'PUBLISHED' } }),
    ).rejects.toThrow(CHECK_VIOLATION)

    const published = await db.project.update({
      where: { id: project.id },
      data: { status: 'PUBLISHED', textPermission: 'GRANTED', publishedAt: new Date() },
    })
    expect(published.status).toBe('PUBLISHED')
  })

  // ---------------------------------------------------------------------------
  it('3 — refuses to publish a project carrying an ESTIMATED statistic', async () => {
    // One fabricated metric, caught by a procurement officer, invalidates every
    // other claim on the site. Both write orders are blocked.
    const project = await db.project.create({
      data: {
        ...fixtures.projectDefaults,
        slug: 'estimated-stats',
        name: 'Estimated Stats',
        textPermission: 'GRANTED',
      },
    })

    await db.projectStat.create({
      data: {
        projectId: project.id,
        label: 'On-time delivery',
        value: '99.2%',
        source: 'ESTIMATED',
        sortRank: 'a0',
      },
    })

    // Direction A: publish a project that already holds an estimate.
    await expect(
      db.project.update({ where: { id: project.id }, data: { status: 'PUBLISHED' } }),
    ).rejects.toThrow(CHECK_VIOLATION)

    // Direction B: add an estimate to an already-published project.
    await db.projectStat.deleteMany({ where: { projectId: project.id } })
    await db.project.update({ where: { id: project.id }, data: { status: 'PUBLISHED' } })

    await expect(
      db.projectStat.create({
        data: {
          projectId: project.id,
          label: 'Cost saving',
          value: '18%',
          source: 'ESTIMATED',
          sortRank: 'a1',
        },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)

    // A verified figure is accepted.
    const verified = await db.projectStat.create({
      data: {
        projectId: project.id,
        label: 'Buildings',
        value: '12',
        source: 'RESUME',
        sortRank: 'a2',
      },
    })
    expect(verified.source).toBe('RESUME')
  })

  // ---------------------------------------------------------------------------
  it('4 — refuses to publish media that still carries EXIF, or that lacks alt text', async () => {
    // Priority-1 control. Drone imagery of cantonments and a naval base carries
    // GPS coordinates by default, and EXIF is invisible in every normal viewing
    // workflow — the disclosure would be entirely accidental.
    const asset = await db.media.create({
      data: {
        filename: 'aerial-parade-ground.jpg',
        mimeType: 'image/jpeg',
        filesize: 2_400_000,
        category: 'AERIAL',
        storageKey: 'media/aerial-parade-ground.jpg',
        altText: 'Aerial view of the completed parade ground.',
        exifStripped: false,
        status: 'DRAFT',
      },
    })

    await expect(db.media.update({ where: { id: asset.id }, data: { status: 'PUBLISHED' } })).rejects.toThrow(
      CHECK_VIOLATION,
    )

    // Stripped but unlabelled is equally unpublishable.
    await db.media.update({ where: { id: asset.id }, data: { exifStripped: true, altText: null } })
    await expect(db.media.update({ where: { id: asset.id }, data: { status: 'PUBLISHED' } })).rejects.toThrow(
      CHECK_VIOLATION,
    )

    const published = await db.media.update({
      where: { id: asset.id },
      data: { status: 'PUBLISHED', altText: 'Aerial view of the completed parade ground.' },
    })
    expect(published.status).toBe('PUBLISHED')
  })

  // ---------------------------------------------------------------------------
  it('4b — refuses to attach un-stripped media to a project at all', async () => {
    // Attachment is a separate path from publication: an asset can reach a
    // public page through a project relation without ever being "published".
    const unstripped = await db.media.create({
      data: {
        filename: 'site-progress.jpg',
        mimeType: 'image/jpeg',
        filesize: 900_000,
        category: 'CONSTRUCTION',
        storageKey: 'media/site-progress.jpg',
        exifStripped: false,
      },
    })

    await expect(
      db.projectMedia.create({
        data: {
          projectId: fixtures.defenceProject.id,
          mediaId: unstripped.id,
          mediaRole: 'SEQUENCE',
          sortRank: 'a0',
        },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)
  })

  // ---------------------------------------------------------------------------
  it('5 — refuses defence imagery marked GRANTED without an attached clearance document', async () => {
    // GRANTED alone is a checkbox, and a checkbox is not evidence. If a dispute
    // arises, the clearance document and the audit entry recording who attached
    // it are the only proof that permission existed.
    await expect(
      db.project.update({
        where: { id: fixtures.defenceProject.id },
        data: {
          status: 'PUBLISHED',
          textPermission: 'GRANTED',
          imageryPermission: 'GRANTED',
          clearanceMediaId: null,
        },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)

    const cleared = await db.project.update({
      where: { id: fixtures.defenceProject.id },
      data: {
        status: 'PUBLISHED',
        textPermission: 'GRANTED',
        imageryPermission: 'GRANTED',
        clearanceMediaId: fixtures.consentDocument.id,
        publishedAt: new Date(),
      },
    })
    expect(cleared.imageryPermission).toBe('GRANTED')

    // A commercial client needs no clearance document — the stricter rule
    // applies only to defence and government.
    const commercial = await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: {
        status: 'PUBLISHED',
        textPermission: 'GRANTED',
        imageryPermission: 'GRANTED',
        publishedAt: new Date(),
      },
    })
    expect(commercial.status).toBe('PUBLISHED')
  })

  // ---------------------------------------------------------------------------
  it('6 — refuses to publish a FLAGSHIP sheet with an incomplete narrative', async () => {
    // A RECORD-tier sheet is honest. A FLAGSHIP with empty sections is not —
    // it looks half-finished, which is worse than looking brief.
    const flagship = await db.project.create({
      data: {
        ...fixtures.projectDefaults,
        slug: 'incomplete-flagship',
        name: 'Incomplete Flagship',
        sheetTier: 'FLAGSHIP',
        textPermission: 'GRANTED',
        briefBody: { root: 'brief' },
        // `Prisma.DbNull` writes a SQL NULL. A bare `null` on a Json column is
        // ambiguous — Prisma cannot tell it from the JSON value `null`, which
        // is a different thing and would satisfy the "is not null" constraint.
        constraintBody: Prisma.DbNull,
        deliveryBody: Prisma.DbNull,
      },
    })

    await expect(
      db.project.update({ where: { id: flagship.id }, data: { status: 'PUBLISHED' } }),
    ).rejects.toThrow(CHECK_VIOLATION)

    // Demoting to RECORD tier is the honest escape hatch, and it is allowed.
    const demoted = await db.project.update({
      where: { id: flagship.id },
      data: { sheetTier: 'RECORD', status: 'PUBLISHED', publishedAt: new Date() },
    })
    expect(demoted.status).toBe('PUBLISHED')
  })

  // ---------------------------------------------------------------------------
  it('7 — refuses to attach an organisation logo without granted usage rights', async () => {
    // Displaying Bangladesh Army, Navy or BGB insignia without written
    // permission is a real risk. The safe state is enforced at write time so
    // the renderer cannot get it wrong.
    await expect(
      db.organisation.update({
        where: { id: fixtures.defenceOrg.id },
        data: { logoMediaId: fixtures.consentDocument.id, logoUsageRights: 'NOT_SOUGHT' },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)

    const licensed = await db.organisation.update({
      where: { id: fixtures.defenceOrg.id },
      data: { logoMediaId: fixtures.consentDocument.id, logoUsageRights: 'GRANTED' },
    })
    expect(licensed.logoMediaId).toBe(fixtures.consentDocument.id)
  })
})

describe('audit log immutability', () => {
  it('accepts inserts but rejects updates and deletes', async () => {
    const entry = await db.auditLog.create({
      data: { action: 'PUBLISH', entityType: 'Project', entityId: fixtures.commercialProject.id },
    })

    await expect(db.auditLog.update({ where: { id: entry.id }, data: { action: 'DELETE' } })).rejects.toThrow(
      /append-only|insufficient_privilege|42501/i,
    )

    await expect(db.auditLog.delete({ where: { id: entry.id } })).rejects.toThrow(
      /append-only|insufficient_privilege|42501/i,
    )
  })
})

describe('structural invariants', () => {
  it('permits exactly one AS_DRAWN and one AS_BUILT per project', async () => {
    const first = await db.media.create({
      data: {
        filename: 'drawing-a.pdf',
        mimeType: 'application/pdf',
        filesize: 500_000,
        category: 'DRAWING',
        storageKey: 'media/drawing-a.pdf',
        exifStripped: true,
      },
    })
    const second = await db.media.create({
      data: {
        filename: 'drawing-b.pdf',
        mimeType: 'application/pdf',
        filesize: 500_000,
        category: 'DRAWING',
        storageKey: 'media/drawing-b.pdf',
        exifStripped: true,
      },
    })

    await db.projectMedia.create({
      data: {
        projectId: fixtures.commercialProject.id,
        mediaId: first.id,
        mediaRole: 'AS_DRAWN',
        sortRank: 'a0',
      },
    })

    // The comparison slider must never receive an ambiguous pair.
    await expect(
      db.projectMedia.create({
        data: {
          projectId: fixtures.commercialProject.id,
          mediaId: second.id,
          mediaRole: 'AS_DRAWN',
          sortRank: 'a1',
        },
      }),
    ).rejects.toThrow(/unique|P2002/i)
  })

  it('reuses a slug after the previous owner is soft-deleted', async () => {
    // The partial unique index exists so a deleted project does not
    // permanently reserve its URL.
    await db.project.update({
      where: { id: fixtures.commercialProject.id },
      data: { deletedAt: new Date() },
    })

    const replacement = await db.project.create({
      data: {
        ...fixtures.projectDefaults,
        slug: fixtures.commercialProject.slug,
        name: 'Replacement Project',
      },
    })
    expect(replacement.slug).toBe(fixtures.commercialProject.slug)
  })

  it('computes career duration so the timeline can encode tenure as length', async () => {
    const role = await db.careerRole.create({
      data: {
        organisationId: fixtures.employerOrg.id,
        title: 'Chief Operating Officer',
        startDate: new Date('2016-01-01'),
        endDate: new Date('2024-01-01'),
        sortRank: 'a0',
      },
    })
    // Eight years must render as visibly the longest block on the page.
    expect(role.durationMonths).toBe(96)
  })

  it('rejects an enquiry without privacy consent', async () => {
    await expect(
      db.enquiry.create({
        data: {
          type: 'DELIVERY',
          name: 'A. Official',
          organisation: 'Ministry of Housing',
          email: 'a@example.gov.bd',
          message: 'Please advise.',
          consentPrivacy: false,
        },
      }),
    ).rejects.toThrow(CHECK_VIOLATION)
  })
})
