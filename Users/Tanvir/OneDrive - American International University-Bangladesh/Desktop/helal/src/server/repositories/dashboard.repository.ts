import 'server-only'

import { ForbiddenError } from '@/lib/errors'
import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Dashboard counts.
 *
 * Separate from `attention.repository` because the two answer different
 * questions: that one is "what is blocking me", this one is "where do things
 * stand". Merging them would produce a single query returning everything the
 * dashboard might want, which is how a fast page becomes a slow one.
 */

export interface DashboardSummary {
  unreadEnquiries: number
  totalProjects: number
  publishedProjects: number
  awaitingPermission: number
  recentlyEdited: { id: string; name: string; status: string; updatedAt: Date }[]
}

export async function getDashboardSummary(scope: ViewerScope): Promise<DashboardSummary> {
  if (!isAdminScope(scope)) throw new ForbiddenError({ action: 'getDashboardSummary' })

  const [unreadEnquiries, totalProjects, publishedProjects, awaitingPermission, recentlyEdited] =
    await Promise.all([
      db.enquiry.count({ where: { status: 'NEW' } }),
      db.project.count({ where: { deletedAt: null } }),
      db.project.count({ where: { deletedAt: null, status: 'PUBLISHED' } }),
      db.project.count({ where: { deletedAt: null, textPermission: 'PENDING' } }),
      db.project.findMany({
        where: { deletedAt: null },
        select: { id: true, name: true, status: true, updatedAt: true },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
    ])

  return { unreadEnquiries, totalProjects, publishedProjects, awaitingPermission, recentlyEdited }
}
