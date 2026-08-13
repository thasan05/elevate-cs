import 'server-only'

import { db } from '@/server/db/client'

import { isAdminScope, PUBLIC_SCOPE, visibleWhere, type ViewerScope } from './scope'

/**
 * Career repository.
 *
 * `durationMonths` sizes each block on the timeline and is also stated in
 * words beside it. Both come from one number here, so the visual argument and
 * the accessible one cannot drift apart.
 *
 * ── COMPUTED ON READ, NOT STORED ─────────────────────────────────────────
 * Under Postgres a trigger wrote this column on every insert and update. That
 * worked for a role with an end date and quietly rotted for a current one:
 * `now()` is not immutable, so a role still running got a duration frozen at
 * the moment it was last written, and a NIGHTLY JOB existed purely to go round
 * and refresh them.
 *
 * SQLite has no equivalent trigger, and rather than reproduce the arrangement
 * this now derives the value at read time. A current role is therefore correct
 * on the day it is read, by construction — there is no window in which it can
 * be stale, and the scheduled job has one less reason to exist.
 *
 * The stored column remains in the schema and is simply not read. Removing it
 * is a migration for its own sake; leaving it costs a few bytes and keeps the
 * door open if a report ever wants the value as it stood at write time.
 */

/**
 * Whole months between two dates, floored, never below one.
 *
 * A role of any length occupies at least one month of timeline: a zero-height
 * block would read as a rendering fault rather than as a short appointment.
 */
export function durationInMonths(start: Date, end: Date | null): number {
  const finish = end ?? new Date()

  const months =
    (finish.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (finish.getUTCMonth() - start.getUTCMonth()) -
    // Not yet reached the anniversary day this month, so the month is not
    // complete. Without this, one day of service reads as a full month.
    (finish.getUTCDate() < start.getUTCDate() ? 1 : 0)

  return Math.max(1, months)
}

export async function listCareerRoles(scope: ViewerScope = PUBLIC_SCOPE) {
  const roles = await db.careerRole.findMany({
    where: visibleWhere(scope),
    select: {
      id: true,
      title: true,
      secondaryTitle: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      summary: true,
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

  return roles.map((role) => ({
    ...role,
    durationMonths: durationInMonths(role.startDate, role.endDate),
  }))
}

export type CareerRole = Awaited<ReturnType<typeof listCareerRoles>>[number]

/**
 * Admin listing — every role, drafts included.
 *
 * Newest first, matching the public timeline. A career is read from now
 * backwards, and an admin list ordered differently from the page it produces
 * makes reordering guesswork.
 */
export async function listCareerRolesForAdmin(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listCareerRolesForAdmin requires an admin scope')

  const roles = await db.careerRole.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      title: true,
      secondaryTitle: true,
      startDate: true,
      endDate: true,
      isCurrent: true,
      status: true,
      sortRank: true,
      organisation: { select: { name: true, shortName: true } },
      _count: { select: { achievements: true } },
    },
    orderBy: { startDate: 'desc' },
  })

  return roles.map((role) => ({
    ...role,
    durationMonths: durationInMonths(role.startDate, role.endDate),
  }))
}

export async function getCareerRoleForAdmin(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getCareerRoleForAdmin requires an admin scope')

  return db.careerRole.findFirst({
    where: { id, deletedAt: null },
    include: { achievements: { orderBy: { sortRank: 'asc' } } },
  })
}

export type AdminCareerRole = NonNullable<Awaited<ReturnType<typeof getCareerRoleForAdmin>>>
