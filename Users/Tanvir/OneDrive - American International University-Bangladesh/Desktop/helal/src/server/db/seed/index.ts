import { PrismaClient } from '@prisma/client'

import {
  CAPABILITIES,
  CAREER_ROLES,
  CREDENTIALS,
  DISTRICTS,
  ORGANISATIONS,
  PERMISSION_PENDING_CLIENTS,
  PROJECTS,
  SECTORS,
} from './data'

/**
 * Database seed.
 *
 * Idempotent — every write is an upsert keyed on a natural key, so running it
 * repeatedly converges rather than duplicating. That matters because this runs
 * on every preview branch and after every `db:reset`.
 *
 * WHAT THIS SEED DELIBERATELY DOES NOT DO
 * It does not make the site look finished. Defence and government projects
 * seed as DRAFT with PENDING permission, because no publication clearance has
 * actually been sought from any client organisation. The database constraints
 * will refuse to publish them, and that refusal is correct: the seed reflects
 * the real state of the project rather than a convenient one.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §18 pass 3.3
 */

const db = new PrismaClient()

/**
 * Lexicographic ordering rank. Gaps of 100 leave room to insert between two
 * neighbours without renumbering the table — reordering one item rewrites one
 * row, not all of them.
 */
function rankAt(index: number): string {
  return (index * 100 + 1000).toString(36).padStart(6, '0')
}

async function seedTaxonomy(): Promise<void> {
  for (const [index, sector] of SECTORS.entries()) {
    await db.sector.upsert({
      where: { slug: sector.slug },
      create: { slug: sector.slug, name: sector.name, sortRank: rankAt(index) },
      update: { name: sector.name },
    })
  }

  for (const district of DISTRICTS) {
    await db.district.upsert({
      where: { slug: district.slug },
      create: { slug: district.slug, name: district.name, division: district.division },
      update: { name: district.name, division: district.division },
    })
  }

  for (const org of ORGANISATIONS) {
    const isDefence = 'isDefence' in org ? org.isDefence : false
    const isGovernment = 'isGovernment' in org ? org.isGovernment : false

    await db.organisation.upsert({
      where: { slug: org.slug },
      create: {
        slug: org.slug,
        name: org.name,
        shortName: 'shortName' in org ? org.shortName : null,
        orgType: org.orgType,
        isDefence,
        isGovernment,
        // logoUsageRights stays NOT_SOUGHT. No insignia rights have been
        // requested, and the trigger blocks attaching a mark without them.
      },
      update: { name: org.name, isDefence, isGovernment },
    })
  }

  for (const [index, capability] of CAPABILITIES.entries()) {
    // `findFirst` + create/update rather than `upsert`.
    //
    // The governance migration replaces the plain unique index on
    // (slug, locale) with a PARTIAL one excluding soft-deleted rows, so a
    // deleted item does not reserve its URL forever. Postgres cannot use a
    // partial index to satisfy `ON CONFLICT`, so `upsert` fails with 42P10.
    //
    // The partial index is the better design and the seed adapts to it.
    const existing = await db.capability.findFirst({
      where: { slug: capability.slug, locale: 'en', deletedAt: null },
      select: { id: true },
    })

    const data = {
      name: capability.name,
      sortRank: rankAt(index),
      status: 'PUBLISHED' as const,
      publishedAt: new Date(),
    }

    if (existing === null) {
      await db.capability.create({ data: { slug: capability.slug, locale: 'en', ...data } })
    } else {
      await db.capability.update({ where: { id: existing.id }, data })
    }
  }
}

async function seedCareer(): Promise<void> {
  for (const [index, role] of CAREER_ROLES.entries()) {
    const organisation = await db.organisation.findUniqueOrThrow({
      where: { slug: role.organisationSlug },
    })

    const existing = await db.careerRole.findFirst({
      where: { organisationId: organisation.id, title: role.title },
    })

    const data = {
      organisationId: organisation.id,
      title: role.title,
      secondaryTitle: role.secondaryTitle,
      startDate: new Date(role.startDate),
      endDate: role.endDate === null ? null : new Date(role.endDate),
      isCurrent: role.isCurrent,
      sortRank: rankAt(index),
      status: 'PUBLISHED' as const,
      publishedAt: new Date(),
    }

    const saved =
      existing === null
        ? await db.careerRole.create({ data })
        : await db.careerRole.update({ where: { id: existing.id }, data })

    await db.roleAchievement.deleteMany({ where: { careerRoleId: saved.id } })
    await db.roleAchievement.createMany({
      data: role.achievements.map((body, achievementIndex) => ({
        careerRoleId: saved.id,
        body,
        sortRank: rankAt(achievementIndex),
      })),
    })
  }
}

async function seedCredentials(): Promise<void> {
  for (const [index, credential] of CREDENTIALS.entries()) {
    const existing = await db.credential.findFirst({
      where: { title: credential.title, institution: credential.institution },
    })

    const data = {
      kind: credential.kind,
      title: credential.title,
      institution: credential.institution,
      yearStart: 'yearStart' in credential ? credential.yearStart : null,
      // An in-progress credential must not carry an end year — the PMP is
      // listed as 2026 and must read "in progress" until confirmed held.
      yearEnd: 'yearEnd' in credential ? credential.yearEnd : null,
      isInProgress: credential.isInProgress,
      sortRank: rankAt(index),
      status: 'PUBLISHED' as const,
      publishedAt: new Date(),
    }

    if (existing === null) await db.credential.create({ data })
    else await db.credential.update({ where: { id: existing.id }, data })
  }
}

async function seedProjects(): Promise<{ published: number; blocked: number }> {
  let published = 0
  let blocked = 0

  for (const [index, project] of PROJECTS.entries()) {
    const [sector, district, client, employer] = await Promise.all([
      db.sector.findUniqueOrThrow({ where: { slug: project.sectorSlug } }),
      db.district.findUniqueOrThrow({ where: { slug: project.districtSlug } }),
      db.organisation.findUniqueOrThrow({ where: { slug: project.clientSlug } }),
      db.organisation.findUniqueOrThrow({ where: { slug: project.employerSlug } }),
    ])

    const careerRole = await db.careerRole.findFirst({
      where: { organisationId: employer.id },
      orderBy: { startDate: 'desc' },
    })

    const permissionPending = PERMISSION_PENDING_CLIENTS.has(project.clientSlug)
    if (permissionPending) blocked += 1
    else published += 1

    const data = {
      name: project.name,
      locale: 'en',
      sectorId: sector.id,
      clientOrgId: client.id,
      districtId: district.id,
      careerRoleId: careerRole?.id ?? null,
      locationDetail: project.locationDetail ?? null,
      scopeSummary: project.scopeSummary ?? null,
      // Absent by design. The résumé dates employment, not projects; inferring
      // a project year would be fabrication.
      yearStart: project.yearStart ?? null,
      yearEnd: project.yearEnd ?? null,
      sheetTier: 'RECORD' as const,
      sortRank: rankAt(index),
      ...(permissionPending
        ? {
            textPermission: 'PENDING' as const,
            imageryPermission: 'PENDING' as const,
            status: 'DRAFT' as const,
            publishedAt: null,
          }
        : {
            // DEVELOPMENT ASSUMPTION — see the header of data.ts. Must be
            // re-verified per project before real content entry.
            textPermission: 'GRANTED' as const,
            imageryPermission: 'PENDING' as const,
            status: 'PUBLISHED' as const,
            publishedAt: new Date(),
          }),
    }

    // Same partial-unique-index reason as capabilities above.
    const existingProject = await db.project.findFirst({
      where: { slug: project.slug, locale: 'en', deletedAt: null },
      select: { id: true },
    })

    const saved =
      existingProject === null
        ? await db.project.create({ data: { slug: project.slug, ...data } })
        : await db.project.update({ where: { id: existingProject.id }, data })

    await db.capabilityProject.deleteMany({ where: { projectId: saved.id } })
    for (const capabilitySlug of project.capabilities) {
      const capability = await db.capability.findUniqueOrThrow({
        where: { slug_locale: { slug: capabilitySlug, locale: 'en' } },
      })
      await db.capabilityProject.create({
        data: { capabilityId: capability.id, projectId: saved.id },
      })
    }
  }

  return { published, blocked }
}

/**
 * Adversarial fixtures.
 *
 * Present in every environment so the governance constraints are exercised
 * against realistic data on every run, rather than passing trivially until
 * real defence content eventually arrives.
 */
async function seedAdversarialFixtures(): Promise<void> {
  await db.testimonial.upsert({
    where: { id: '00000000-0000-7000-8000-000000000001' },
    create: {
      id: '00000000-0000-7000-8000-000000000001',
      authorName: 'Referee withheld',
      quote: 'Placeholder. Unpublishable until written consent is recorded.',
      consentStatus: 'NONE',
      status: 'DRAFT',
      sortRank: rankAt(0),
    },
    update: {},
  })

  await db.media.upsert({
    where: { storageKey: 'fixtures/unstripped-aerial.jpg' },
    create: {
      filename: 'unstripped-aerial.jpg',
      mimeType: 'image/jpeg',
      filesize: 3_100_000,
      category: 'AERIAL',
      storageKey: 'fixtures/unstripped-aerial.jpg',
      exifStripped: false,
      status: 'DRAFT',
    },
    update: {},
  })
}

async function main(): Promise<void> {
  console.log('Seeding…')

  await seedTaxonomy()
  await seedCareer()
  await seedCredentials()
  const { published, blocked } = await seedProjects()
  await seedAdversarialFixtures()

  console.log(
    `✓ ${String(SECTORS.length)} sectors, ${String(DISTRICTS.length)} districts, ${String(ORGANISATIONS.length)} organisations`,
  )
  console.log(`✓ ${String(CAREER_ROLES.length)} career roles, ${String(CREDENTIALS.length)} credentials`)
  console.log(
    `✓ ${String(PROJECTS.length)} projects — ${String(published)} published, ${String(blocked)} awaiting client clearance`,
  )
  console.log(`✓ adversarial fixtures present (unconsented testimonial, un-stripped aerial asset)`)
  console.log('')
  console.log(`${String(blocked)} projects cannot be published until written permission is obtained.`)
  console.log('That is the accurate state of this project, not a seed defect.')
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
