import 'server-only'

import { db } from '@/server/db/client'

import { PUBLIC_SCOPE, visibleWhere, type ViewerScope } from './scope'

/**
 * Career repository.
 *
 * `durationMonths` is maintained by a database trigger and is the value the
 * timeline uses to size each block. It is fetched rather than computed here so
 * that the number driving the geometry and the number stated in text are the
 * same number — if they could diverge, the visual argument and the accessible
 * one would eventually disagree.
 */

export async function listCareerRoles(scope: ViewerScope = PUBLIC_SCOPE) {
  return db.careerRole.findMany({
    where: visibleWhere(scope),
    select: {
      id: true,
      title: true,
      secondaryTitle: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      summary: true,
      durationMonths: true,
      organisation: { select: { name: true, shortName: true } },
      achievements: {
        orderBy: { sortRank: 'asc' },
        select: { id: true, body: true },
      },
      _count: { select: { projects: true } },
    },
    // Most recent first. The visitor reads a career from now backwards.
    orderBy: { startDate: 'desc' },
  })
}

export type CareerRole = Awaited<ReturnType<typeof listCareerRoles>>[number]
