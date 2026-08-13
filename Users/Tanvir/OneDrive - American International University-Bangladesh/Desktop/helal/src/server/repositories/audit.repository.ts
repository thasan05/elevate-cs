import 'server-only'

import type { AuditAction } from '@prisma/client'

import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * The audit log — who did what, and when.
 *
 * READ ONLY, and there is no write function here on purpose. Entries are
 * created by `audit.service.ts` alongside the change they describe, inside the
 * same transaction where one exists. A repository that could write them would
 * invite an entry recorded without the change, or a change without the entry,
 * and either makes the log worse than useless — it makes it misleading.
 *
 * The rows themselves cannot be modified or deleted at all: two database
 * triggers refuse it. An audit trail the application can rewrite is not an
 * audit trail.
 */

const ACTIONS = new Set<string>([
  'CREATE',
  'UPDATE',
  'PUBLISH',
  'UNPUBLISH',
  'DELETE',
  'RESTORE',
  'LOGIN',
  'LOGIN_FAILED',
  'LOGOUT',
  'PERMISSION_CHANGE',
  'CONSENT_CHANGE',
  'EXPORT',
])

export interface AuditFilters {
  action?: string | undefined
  entityType?: string | undefined
}

export async function listAuditEntries(scope: ViewerScope, filters: AuditFilters = {}) {
  if (!isAdminScope(scope)) throw new Error('listAuditEntries requires an admin scope')

  // Query-string values checked against a closed set. An unchecked value
  // reaching a Prisma enum filter throws, turning a mistyped URL into a 500.
  const action =
    filters.action !== undefined && ACTIONS.has(filters.action)
      ? (filters.action as AuditAction)
      : undefined

  return db.auditLog.findMany({
    where: {
      ...(action === undefined ? {} : { action }),
      ...(filters.entityType === undefined || filters.entityType === ''
        ? {}
        : { entityType: filters.entityType }),
    },
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      diff: true,
      occurredAt: true,
      actor: { select: { name: true, email: true } },
    },
    orderBy: { occurredAt: 'desc' },
    // A cap rather than pagination. This is a record to consult when something
    // is in question, not a feed to browse — and an unbounded query against a
    // table that only ever grows is a page that eventually stops loading.
    take: 200,
  })
}

/** The entity types actually present, so the filter offers only real options. */
export async function listAuditEntityTypes(scope: ViewerScope): Promise<string[]> {
  if (!isAdminScope(scope)) throw new Error('listAuditEntityTypes requires an admin scope')

  const rows = await db.auditLog.findMany({
    select: { entityType: true },
    distinct: ['entityType'],
    orderBy: { entityType: 'asc' },
  })

  return rows.map((row) => row.entityType)
}
