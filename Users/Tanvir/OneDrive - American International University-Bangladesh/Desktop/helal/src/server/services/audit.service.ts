import 'server-only'

import type { AuditAction, Prisma } from '@prisma/client'

import { logger } from '@/lib/logger'
import { redact } from '@/lib/redact'
import { db } from '@/server/db/client'
import { isAdminScope, type ViewerScope } from '@/server/repositories/scope'

/**
 * Audit trail.
 *
 * The table is append-only by privilege and by trigger — the application role
 * cannot UPDATE or DELETE. This module is the only writer.
 *
 * WHY IT MATTERS FOR THIS CLIENT SPECIFICALLY
 * If a dispute ever arises over whether a defence client authorised
 * publication of a project, the audit log is the only evidence of who set
 * `imageryPermission = GRANTED`, when, and from where. That is not a
 * hypothetical compliance scenario for a portfolio containing cantonments, a
 * naval base and a border-guard headquarters.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.9
 */

export interface AuditInput {
  action: AuditAction
  entityType: string
  entityId?: string | undefined
  /** Changed fields only, `{ field: { before, after } }`. Redacted before write. */
  diff?: Record<string, { before: unknown; after: unknown }> | undefined
  ipHash?: string | undefined
  userAgent?: string | undefined
}

/**
 * Actions that are always recorded, regardless of volume.
 *
 * Everything on this list either changes who can do what, changes what the
 * public can see, or represents an assertion about a real-world permission.
 */
const ALWAYS_AUDITED: ReadonlySet<AuditAction> = new Set<AuditAction>([
  'LOGIN',
  'LOGIN_FAILED',
  'LOGOUT',
  'PUBLISH',
  'UNPUBLISH',
  'DELETE',
  'RESTORE',
  'PERMISSION_CHANGE',
  'CONSENT_CHANGE',
  'EXPORT',
])

/**
 * Writes an audit entry.
 *
 * NEVER THROWS. An audit failure must not roll back the operation it was
 * describing — losing a legitimate content change because the log write failed
 * is a worse outcome than a gap in the log, and the failure itself is loud in
 * the error tracker. This is a deliberate trade, recorded here so it is not
 * "fixed" later by someone who reads it as a swallowed error.
 *
 * Consequence: the audit log is best-effort, not transactional. Where an
 * unbroken chain is genuinely required — permission and consent changes — the
 * caller must write the entry inside the same transaction as the change.
 * `recordAuditInTransaction` exists for that.
 */
export async function recordAudit(scope: ViewerScope, input: AuditInput): Promise<void> {
  try {
    await db.auditLog.create({ data: buildRow(scope, input) })
  } catch (error) {
    logger.error('audit write failed', error, {
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
    })
  }
}

/**
 * Transactional variant for changes where the entry must not be lost.
 * Propagates failure — if the audit entry cannot be written, the permission
 * change is rolled back with it.
 */
export async function recordAuditInTransaction(
  tx: Prisma.TransactionClient,
  scope: ViewerScope,
  input: AuditInput,
): Promise<void> {
  await tx.auditLog.create({ data: buildRow(scope, input) })
}

function buildRow(scope: ViewerScope, input: AuditInput): Prisma.AuditLogCreateInput {
  const actor = isAdminScope(scope) ? scope : null

  return {
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    actorRole: actor?.role ?? null,
    // Redacted before persistence: a diff on a user record would otherwise
    // capture a password hash, and a diff on an enquiry would capture PII.
    //
    // Conditional spread, not `diff: undefined` — under
    // `exactOptionalPropertyTypes` an explicit undefined is not the same as an
    // absent key, and Prisma's input type accepts only the latter.
    ...(input.diff === undefined ? {} : { diff: redact(input.diff) as Prisma.InputJsonValue }),
    ipHash: input.ipHash ?? null,
    userAgent: input.userAgent ?? null,
    ...(actor === null ? {} : { actor: { connect: { id: actor.userId } } }),
  }
}

export function isAlwaysAudited(action: AuditAction): boolean {
  return ALWAYS_AUDITED.has(action)
}

/**
 * Builds a diff containing only fields that actually changed.
 *
 * Storing a full before/after snapshot per edit would bloat the table and bury
 * the signal — the question an auditor asks is "what changed", not "what did
 * the row look like".
 */
export function buildDiff<T extends Record<string, unknown>>(
  before: T,
  after: Partial<T>,
): Record<string, { before: unknown; after: unknown }> {
  const diff: Record<string, { before: unknown; after: unknown }> = {}

  for (const [key, nextValue] of Object.entries(after)) {
    const previousValue = before[key]
    if (!Object.is(previousValue, nextValue)) {
      diff[key] = { before: previousValue, after: nextValue }
    }
  }

  return diff
}
