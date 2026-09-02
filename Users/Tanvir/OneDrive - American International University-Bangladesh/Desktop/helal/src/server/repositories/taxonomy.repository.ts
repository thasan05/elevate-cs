import 'server-only'

import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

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

/**
 * Every organisation, for the admin's select menus.
 *
 * Distinct from `listClientOrganisations`, which is a PUBLIC read and
 * deliberately narrow: it returns only clients with published, cleared work,
 * because it feeds a public filter. Reusing it in the admin would silently
 * hide every employer from the career form and make it impossible to record a
 * role at a firm whose projects are not yet cleared — which is most of them.
 */
export async function listAllOrganisations(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listAllOrganisations requires an admin scope')

  return db.organisation.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true, shortName: true, orgType: true },
    orderBy: { name: 'asc' },
  })
}

/** Sectors, for the reference screen. Ordered as they appear on the site. */
export async function listSectorsForAdmin(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listSectorsForAdmin requires an admin scope')

  return db.sector.findMany({ where: { deletedAt: null }, orderBy: { sortRank: 'asc' } })
}

/** Districts, grouped the way Bangladesh is actually addressed: division first. */
export async function listDistrictsForAdmin(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listDistrictsForAdmin requires an admin scope')

  return db.district.findMany({ orderBy: [{ division: 'asc' }, { name: 'asc' }] })
}
