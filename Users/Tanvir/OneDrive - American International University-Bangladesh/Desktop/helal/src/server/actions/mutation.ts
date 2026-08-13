import 'server-only'

import { revalidatePath } from 'next/cache'
import type { AuditAction, UserRole } from '@prisma/client'
import type { z } from 'zod'

import { logger } from '@/lib/logger'
import { requireAdminAction } from '@/server/auth/guard'
import { recordAudit } from '@/server/services/audit.service'
import type { ViewerScope } from '@/server/repositories/scope'

/**
 * The shared body of every content mutation in the admin.
 *
 * ── WHY THIS EXISTS ──────────────────────────────────────────────────────
 * Eight content sections, each with create, update and delete, is
 * twenty-four Server Actions that all have to do the same five things in the
 * same order: authenticate, check the role, validate the input, write the
 * audit entry, invalidate the cached pages.
 *
 * Written out twenty-four times, the interesting part of each action — the
 * actual write — is four lines buried in thirty of boilerplate, and the
 * boilerplate is where the mistakes live. Not "this validation is subtly
 * wrong", but "this one forgot the audit entry", or "this one revalidated the
 * admin list and not the public page, so the client edited their biography and
 * the site kept showing the old one for an hour".
 *
 * Those are invisible in review precisely because the surrounding code looks
 * identical to the twenty-three that got it right.
 *
 * ── WHAT IT DELIBERATELY DOES NOT DO ─────────────────────────────────────
 * It does not hide the guard. Every action still names its own allowed roles,
 * because "who may do this" is the security decision and burying it in a
 * default is how a Contributor ends up able to publish. There is no default
 * value for `roles`.
 *
 * It does not catch unexpected errors. A governance rule refusing a write must
 * reach the caller — swallowing it here would turn "this cannot be published
 * without consent" into a silent no-op, which is the worst possible outcome
 * for a rule that exists to prevent harm.
 */

export type MutationResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? { data?: undefined } : { data: T }))
  | { ok: false; message: string; fieldErrors?: Record<string, string> }

export interface MutationConfig<TSchema extends z.ZodType, TResult> {
  /**
   * Audit `entityType`, and the admin path segment to invalidate.
   * Singular and lowercase: `career-role`, `credential`, `capability`.
   */
  entity: string

  /** Explicit. See the note above about there being no default. */
  roles: readonly UserRole[]

  schema: TSchema

  /**
   * Recorded in the audit log.
   *
   * The full enum rather than a create/update/delete subset. `PERMISSION_CHANGE`
   * is the one that matters: reading the log later, "who was given Editor and
   * when" is a different question from "who edited a row", and collapsing them
   * into UPDATE would make the log answer neither.
   */
  action: AuditAction

  /**
   * Paths to invalidate beyond the admin section itself.
   *
   * Nearly always needed: content edited in the admin is rendered on a public
   * page that is statically cached, and forgetting this is the defect that
   * makes an editor believe the CMS is broken.
   */
  revalidate?: readonly string[]

  run: (input: z.infer<TSchema>, context: { scope: ViewerScope; userId: string }) => Promise<TResult>

  /** The row this concerns, when it is known before the write. */
  entityId?: (input: z.infer<TSchema>) => string | undefined
}

export async function runMutation<TSchema extends z.ZodType, TResult>(
  formData: FormData,
  config: MutationConfig<TSchema, TResult>,
): Promise<MutationResult<TResult>> {
  const { session, scope } = await requireAdminAction()

  if (!config.roles.includes(session.role)) {
    // Not a thrown ForbiddenError: this is reached by a person clicking a
    // button, and a rendered sentence is more use to them than an error page.
    // The route still throws for anything that bypasses the form.
    return {
      ok: false,
      message: 'Your account does not have permission to make this change.',
    }
  }

  const parsed = config.schema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (typeof field === 'string' && fieldErrors[field] === undefined) {
        fieldErrors[field] = issue.message
      }
    }

    return {
      ok: false,
      message: 'Some fields need attention.',
      fieldErrors,
    }
  }

  // `parsed.data` is typed `any` by Zod's inference through a generic
  // parameter. The cast is narrowed by the `safeParse` above rather than
  // asserted blindly — the value has been validated against this exact schema.
  const input = parsed.data as z.infer<TSchema>
  const result = await config.run(input, { scope, userId: session.userId })

  await recordAudit(scope, {
    action: config.action,
    entityType: config.entity,
    ...(config.entityId?.(input) === undefined ? {} : { entityId: config.entityId(input) }),
  })

  revalidatePath(`/admin/${config.entity}s`)
  for (const path of config.revalidate ?? []) revalidatePath(path)

  logger.info('content mutated', {
    entity: config.entity,
    action: config.action,
    role: session.role,
  })

  return { ok: true, data: result } as MutationResult<TResult>
}
