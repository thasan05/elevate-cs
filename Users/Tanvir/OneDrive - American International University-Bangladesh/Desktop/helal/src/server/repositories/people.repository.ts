import 'server-only'

import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Accounts, for the People screen.
 *
 * Deactivated accounts are listed rather than hidden. "Who has access?" is the
 * question this page answers, and an answer that silently omits the person
 * whose access was withdrawn last month is not an answer — it is how a
 * reactivated account goes unnoticed.
 */
export async function listPeople(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listPeople requires an admin scope')

  return db.user.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      totpEnabledAt: true,
      lastLoginAt: true,
      lockedUntil: true,
      createdAt: true,
    },
    // Owner first, then by name. Role order is the order somebody scanning
    // this page cares about.
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })
}

export type Person = Awaited<ReturnType<typeof listPeople>>[number]
