import 'server-only'

import type { EnquiryStatus, EnquiryType } from '@prisma/client'

import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Enquiry repository.
 *
 * Admin-only in its entirety. There is no public read path for enquiries and
 * there must never be one — these rows contain the names, organisations, email
 * addresses and message bodies of government officials and developers.
 *
 * Retention is 24 months, enforced by a scheduled purge. That is a claim the
 * Privacy page makes, so it has to be true.
 */

const STATUSES = new Set<string>(['NEW', 'READ', 'RESPONDED', 'ARCHIVED', 'SPAM'])
const TYPES = new Set<string>(['CONSULTING', 'DELIVERY', 'SPEAKING', 'MEDIA', 'OTHER'])

export interface EnquiryFilters {
  status?: string | undefined
  type?: string | undefined
}

export async function listEnquiries(scope: ViewerScope, filters: EnquiryFilters = {}) {
  if (!isAdminScope(scope)) throw new Error('listEnquiries requires an admin scope')

  // Query-string values validated against closed sets. An unchecked value
  // reaching a Prisma enum filter throws at runtime, turning a mistyped URL
  // into a 500.
  const status =
    filters.status !== undefined && STATUSES.has(filters.status)
      ? (filters.status as EnquiryStatus)
      : undefined

  const type =
    filters.type !== undefined && TYPES.has(filters.type) ? (filters.type as EnquiryType) : undefined

  return db.enquiry.findMany({
    where: {
      ...(status === undefined ? {} : { status }),
      ...(type === undefined ? {} : { type }),
      // Suspected spam is hidden by default but never deleted — a false
      // positive is a lost enquiry from exactly the audience this site exists
      // for, so it must stay recoverable via the filter.
      ...(status === undefined ? { status: { not: 'SPAM' } } : {}),
    },
    select: {
      id: true,
      type: true,
      name: true,
      organisation: true,
      status: true,
      sourcePage: true,
      createdAt: true,
      sourceProject: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    // A cap rather than pagination: at realistic volume this is the whole
    // list, and the cap exists so a spam flood cannot produce an unbounded
    // page rather than as a paging mechanism.
    take: 500,
  })
}

export async function getEnquiry(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getEnquiry requires an admin scope')

  return db.enquiry.findUnique({
    where: { id },
    include: { sourceProject: { select: { id: true, name: true } } },
  })
}

/**
 * Marks an enquiry read on first open.
 *
 * `updateMany` with a status guard rather than `update`: opening an enquiry
 * that has already been responded to must not silently demote it back to
 * "read", which would lose the fact that a reply was sent.
 */
export async function markEnquiryRead(scope: ViewerScope, id: string): Promise<void> {
  if (!isAdminScope(scope)) throw new Error('markEnquiryRead requires an admin scope')

  await db.enquiry.updateMany({
    where: { id, status: 'NEW' },
    data: { status: 'READ' },
  })
}
