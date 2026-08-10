import 'server-only'

import { db } from '@/server/db/client'

/**
 * Sectors, districts and organisations.
 *
 * Small, stable reference data. Read frequently, written almost never — the
 * shape most worth caching, and the least worth over-engineering.
 */

export async function listSectors() {
  return db.sector.findMany({
    where: { deletedAt: null },
    select: { id: true, slug: true, name: true },
    orderBy: { sortRank: 'asc' },
  })
}

export async function listDistrictsWithProjects() {
  return db.district.findMany({
    where: {
      // Only districts that actually hold a visible project. Listing an empty
      // district on the map would imply work that is not there.
      projects: {
        some: { deletedAt: null, status: 'PUBLISHED', textPermission: 'GRANTED' },
      },
    },
    select: {
      id: true,
      slug: true,
      name: true,
      division: true,
      _count: {
        select: {
          projects: { where: { deletedAt: null, status: 'PUBLISHED', textPermission: 'GRANTED' } },
        },
      },
    },
    orderBy: { name: 'asc' },
  })
}

/**
 * Client organisations with published work.
 *
 * `logoUsageRights` travels with the row so the renderer can decide. It shows
 * a mark ONLY when rights are `GRANTED` and falls back to the typographic
 * treatment otherwise — displaying Army, Navy or BGB insignia without written
 * permission is a real risk, and the safe state is the default state.
 */
export async function listClientOrganisations() {
  return db.organisation.findMany({
    where: {
      deletedAt: null,
      orgType: { in: ['CLIENT', 'BOTH'] },
      clientOf: { some: { deletedAt: null, status: 'PUBLISHED', textPermission: 'GRANTED' } },
    },
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
      isDefence: true,
      isGovernment: true,
      logoMediaId: true,
      logoUsageRights: true,
    },
    orderBy: { name: 'asc' },
  })
}
