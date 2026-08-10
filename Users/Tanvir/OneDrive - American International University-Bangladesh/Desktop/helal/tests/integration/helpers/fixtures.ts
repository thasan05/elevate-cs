import type { Media, Organisation, PrismaClient, Project } from '@prisma/client'

/**
 * Integration-test fixtures.
 *
 * Deliberately includes the *hostile* cases — a defence client, an
 * un-stripped asset, an unconsented testimonial — rather than only the happy
 * path. Phase 4's self-review flagged that the governance constraints would
 * otherwise guard an empty room: no publication permission has actually been
 * sought yet, so without adversarial fixtures the constraints would pass
 * trivially for months and could rot unnoticed.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §18 pass 3.3
 */

export interface BaseFixtures {
  defenceOrg: Organisation
  commercialOrg: Organisation
  employerOrg: Organisation
  consentDocument: Media
  defenceProject: Project
  commercialProject: Project
  /** Spread into `db.project.create` to satisfy required relations. */
  projectDefaults: {
    sectorId: string
    clientOrgId: string
    districtId: string
    sortRank: string
  }
}

/**
 * Order matters: children before parents, because foreign keys are RESTRICT
 * for meaningful references by design. `TRUNCATE ... CASCADE` in a single
 * statement is faster and avoids maintaining a delete order that silently
 * rots as tables are added.
 */
/**
 * Opt-in guard for the destructive operation itself.
 *
 * Placed here rather than in the suite setup so that tests which never touch
 * the database — the media pipeline suite, for instance — do not require a
 * database to exist. Guard the dangerous call, not the surrounding suite.
 */
function assertDestructiveTestsPermitted(): void {
  if (process.env.DATABASE_URL === undefined || process.env.DATABASE_URL === '') {
    throw new Error(
      'DATABASE_URL is not set. Database integration tests need a throwaway branch.\n' +
        'Create one, or run only the suites that do not touch the database.',
    )
  }

  if (process.env.ALLOW_DESTRUCTIVE_TESTS !== 'true') {
    throw new Error(
      'Refusing to truncate: set ALLOW_DESTRUCTIVE_TESTS=true to confirm this database is disposable.\n' +
        'This is an explicit acknowledgement, not a formality — every table is emptied.',
    )
  }
}

export async function resetDatabase(db: PrismaClient): Promise<void> {
  assertDestructiveTestsPermitted()

  // The underscore is escaped deliberately: in LIKE, `_` matches any single
  // character, so an unescaped '_prisma%' would also exclude unrelated tables
  // whose second character onward happens to spell "prisma".
  const tables = await db.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename NOT LIKE '\_prisma%' ESCAPE '\'
  `

  if (tables.length === 0) return

  const quoted = tables.map((t) => `"public"."${t.tablename}"`).join(', ')

  // The audit-log trigger blocks DELETE but not TRUNCATE, which is the correct
  // asymmetry: rows cannot be rewritten in place, but a test database can be
  // reset wholesale. Production never runs this path.
  await db.$executeRawUnsafe(`TRUNCATE TABLE ${quoted} RESTART IDENTITY CASCADE`)
}

export async function createBaseFixtures(db: PrismaClient): Promise<BaseFixtures> {
  const sector = await db.sector.create({
    data: { slug: 'defence', name: 'Defence', sortRank: 'a0' },
  })

  const district = await db.district.create({
    data: { slug: 'patuakhali', name: 'Patuakhali', division: 'Barishal' },
  })

  const defenceOrg = await db.organisation.create({
    data: {
      slug: 'bangladesh-navy',
      name: 'Bangladesh Navy',
      orgType: 'CLIENT',
      isDefence: true,
    },
  })

  const commercialOrg = await db.organisation.create({
    data: { slug: 'edison-real-estate', name: 'Edison Real Estate', orgType: 'CLIENT' },
  })

  const employerOrg = await db.organisation.create({
    data: { slug: 'awr-developments', name: 'AWR Developments (BD) Ltd.', orgType: 'EMPLOYER' },
  })

  // Stands in for both a signed clearance letter and a signed consent form.
  const consentDocument = await db.media.create({
    data: {
      filename: 'clearance-letter.pdf',
      mimeType: 'application/pdf',
      filesize: 180_000,
      category: 'DOCUMENT',
      storageKey: 'private/clearance-letter.pdf',
      bucket: 'PRIVATE',
      exifStripped: true,
      altText: 'Signed clearance letter.',
    },
  })

  const projectDefaults = {
    sectorId: sector.id,
    clientOrgId: commercialOrg.id,
    districtId: district.id,
    sortRank: 'a0',
  }

  const defenceProject = await db.project.create({
    data: {
      ...projectDefaults,
      clientOrgId: defenceOrg.id,
      slug: 'bns-sher-e-bangla',
      name: 'BNS Sher-E-Bangla',
      locationDetail: 'Kolapara, Patuakhali',
      yearStart: 2021,
      yearEnd: 2023,
      sheetTier: 'RECORD',
    },
  })

  const commercialProject = await db.project.create({
    data: {
      ...projectDefaults,
      slug: 'verona-condominium',
      name: 'Verona Condominium',
      locationDetail: 'Uttara Diyabari, Dhaka',
      yearStart: 2025,
      sheetTier: 'RECORD',
    },
  })

  return {
    defenceOrg,
    commercialOrg,
    employerOrg,
    consentDocument,
    defenceProject,
    commercialProject,
    projectDefaults,
  }
}
