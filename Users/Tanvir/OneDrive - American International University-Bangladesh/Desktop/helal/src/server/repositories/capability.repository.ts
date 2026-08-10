import 'server-only'

import { db } from '@/server/db/client'

import { PUBLIC_SCOPE, visibleProjectWhere, visibleWhere, type ViewerScope } from './scope'

/**
 * Capabilities and their evidence.
 *
 * ── THE EVIDENCE IS THE POINT ────────────────────────────────────────────
 * Every capability carries the projects that demonstrate it, filtered through
 * the SAME visibility and publication-permission rules as the project pages.
 *
 * That filter is what makes the count honest: a visitor can click through to
 * every project counted, and a project awaiting client clearance is absent
 * from both the list and the number. There is no stored counter to drift, and
 * no way to inflate the figure without inflating the evidence.
 *
 * Nested reads inherit the parent's scope implicitly here, which is the one
 * place a repository can leak by omission — hence the explicit
 * `visibleProjectWhere` on the relation rather than relying on the outer
 * filter.
 */
export async function listCapabilitiesWithEvidence(scope: ViewerScope = PUBLIC_SCOPE) {
  return db.capability.findMany({
    where: visibleWhere(scope),
    select: {
      id: true,
      slug: true,
      name: true,
      methodBody: true,
      projects: {
        where: { project: visibleProjectWhere(scope) },
        select: {
          project: {
            select: {
              id: true,
              slug: true,
              name: true,
              yearStart: true,
              clientOrg: { select: { name: true, shortName: true } },
            },
          },
        },
        orderBy: { project: { yearStart: 'desc' } },
      },
    },
    orderBy: { sortRank: 'asc' },
  })
    // Flattened at the boundary so the page renders projects directly rather
    // than reaching through a join row — the join is a storage detail.
    .then((rows) =>
      rows.map((row) => ({
        ...row,
        projects: row.projects.map((link) => link.project),
      })),
    )
}

export type CapabilityWithEvidence = Awaited<
  ReturnType<typeof listCapabilitiesWithEvidence>
>[number]
