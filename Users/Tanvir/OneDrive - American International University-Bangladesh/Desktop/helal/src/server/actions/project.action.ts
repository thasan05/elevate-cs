'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { ForbiddenError, ValidationError, normalizeError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { requireAdminAction } from '@/server/auth/guard'
import { db } from '@/server/db/client'
import { assertMayWriteFields, OWNER_ONLY_FIELDS } from '@/server/repositories/scope'
import { buildDiff, recordAuditInTransaction } from '@/server/services/audit.service'
import { publishProject, translateGovernanceError, unpublishProject } from '@/server/services/publish.service'

/**
 * Project mutations.
 *
 * Three things happen here that do not happen anywhere else in the codebase,
 * and all three are worth understanding before editing this file.
 *
 * 1. FIELD-LEVEL AUTHORISATION IS ASSERTED ON *CHANGED* FIELDS, NOT SUBMITTED
 *    ONES. The form posts every field it renders, including the permission
 *    fields an Editor can see but not modify. Asserting on presence would make
 *    the form unusable for Editors — they would be refused for submitting a
 *    value they never touched. So the diff is computed first, and only the keys
 *    that actually changed are checked.
 *
 * 2. THE OPTIMISTIC LOCK IS PART OF THE WRITE, NOT A PRECHECK. A read-then-
 *    compare-then-write is a race. The conditional `updateMany` makes the
 *    check and the write one atomic operation.
 *
 * 3. GOVERNANCE REJECTIONS BECOME FIELD ERRORS. A raw `check_violation` tells
 *    an editor nothing and teaches them the CMS is broken. `publish.service`
 *    maps each constraint to the field it concerns and the action that
 *    resolves it.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.3, §5.5, §5.9
 */

export type ActionResult =
  { ok: true; updatedAt: string } | { ok: false; fieldErrors: Record<string, string>; formError?: string }

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const PERMISSION = z.enum(['PENDING', 'GRANTED', 'RESTRICTED'])

/**
 * Everything an editor can send.
 *
 * `expectedUpdatedAt` is required, not optional. A save without it would
 * silently overwrite a concurrent edit, and "optional concurrency control" is
 * concurrency control that is never supplied.
 */
const updateSchema = z.object({
  id: z.string().uuid(),
  expectedUpdatedAt: z.coerce.date(),

  name: z.string().trim().min(2).max(200),
  scopeSummary: z.string().trim().max(600).optional().or(z.literal('')),
  locationDetail: z.string().trim().max(200).optional().or(z.literal('')),
  roleHeld: z.string().trim().max(200).optional().or(z.literal('')),

  // Years are nullable and stay nullable. The résumé dates employment, not
  // projects — a blank field must round-trip as null rather than as 0.
  yearStart: z.coerce.number().int().min(1950).max(2100).nullable().optional(),
  yearEnd: z.coerce.number().int().min(1950).max(2100).nullable().optional(),

  sheetTier: z.enum(['FLAGSHIP', 'RECORD']),

  // --- Owner-only ---------------------------------------------------------
  textPermission: PERMISSION,
  imageryPermission: PERMISSION,
  permissionNote: z.string().trim().max(400).optional().or(z.literal('')),
  clearanceMediaId: z.string().uuid().nullable().optional(),
})

type UpdateInput = z.infer<typeof updateSchema>

// ---------------------------------------------------------------------------
// Save
// ---------------------------------------------------------------------------

export async function saveProjectAction(formData: FormData): Promise<ActionResult> {
  const { session, scope } = await requireAdminAction()

  if (session.role === 'VIEWER') {
    throw new ForbiddenError({ action: 'saveProject', role: session.role })
  }

  const parsed = updateSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { ok: false, fieldErrors: zodFieldErrors(parsed.error) }
  }

  const input = parsed.data

  const current = await db.project.findUnique({
    where: { id: input.id },
    select: {
      id: true,
      slug: true,
      updatedAt: true,
      name: true,
      scopeSummary: true,
      locationDetail: true,
      roleHeld: true,
      yearStart: true,
      yearEnd: true,
      sheetTier: true,
      textPermission: true,
      imageryPermission: true,
      permissionNote: true,
      clearanceMediaId: true,
      sector: { select: { slug: true } },
    },
  })

  if (current === null) return { ok: false, fieldErrors: { id: 'That project no longer exists.' } }

  const next = normalise(input)
  const diff = buildDiff(current as Record<string, unknown>, next)
  const changedFields = Object.keys(diff)

  if (changedFields.length === 0) {
    return { ok: true, updatedAt: current.updatedAt.toISOString() }
  }

  // Point 1 in the header: assert on what CHANGED.
  try {
    assertMayWriteFields(scope, changedFields)
  } catch {
    const restricted = changedFields.filter((field) =>
      (OWNER_ONLY_FIELDS as readonly string[]).includes(field),
    )
    return {
      ok: false,
      fieldErrors: Object.fromEntries(
        restricted.map((field) => [
          field,
          'Only the site owner can change permission and consent settings. These record a real agreement with a client.',
        ]),
      ),
    }
  }

  const touchesPermission = changedFields.some((field) =>
    (OWNER_ONLY_FIELDS as readonly string[]).includes(field),
  )

  try {
    const saved = await db.$transaction(async (tx) => {
      // Point 2: the lock IS the write.
      const result = await tx.project.updateMany({
        where: { id: input.id, updatedAt: current.updatedAt },
        data: next,
      })

      if (result.count !== 1) {
        throw new ValidationError(
          {
            _form:
              'Someone else saved this project while you were editing. Reload to see their changes — your text is still in the form.',
          },
          { projectId: input.id },
        )
      }

      // A permission change is transactional, not best-effort. If the audit
      // entry cannot be written, the change is rolled back with it — the trail
      // for these six fields must have no gaps.
      await recordAuditInTransaction(tx, scope, {
        action: touchesPermission ? 'PERMISSION_CHANGE' : 'UPDATE',
        entityType: 'Project',
        entityId: input.id,
        diff,
      })

      return tx.project.findUniqueOrThrow({
        where: { id: input.id },
        select: { updatedAt: true },
      })
    })

    if (touchesPermission) {
      logger.warn('project permission changed', {
        projectId: input.id,
        actorId: session.userId,
        fields: changedFields.filter((field) => (OWNER_ONLY_FIELDS as readonly string[]).includes(field)),
      })
    }

    revalidatePath(`/admin/projects/${input.id}`)

    return { ok: true, updatedAt: saved.updatedAt.toISOString() }
  } catch (thrown) {
    const error = normalizeError(thrown)

    if (error instanceof ValidationError && error.details !== undefined) {
      return { ok: false, fieldErrors: stringifyDetails(error.details) }
    }

    // Point 3: turn the database's refusal into something actionable.
    try {
      translateGovernanceError(thrown)
    } catch (translated) {
      const asError = normalizeError(translated)
      if (asError instanceof ValidationError && asError.details !== undefined) {
        return { ok: false, fieldErrors: stringifyDetails(asError.details) }
      }
    }

    logger.error('project save failed', error, { projectId: input.id })
    return { ok: false, fieldErrors: {}, formError: error.publicMessage }
  }
}

// ---------------------------------------------------------------------------
// Publish / unpublish
// ---------------------------------------------------------------------------

export async function publishProjectAction(formData: FormData): Promise<ActionResult> {
  const { scope } = await requireAdminAction()

  const schema = z.object({
    id: z.string().uuid(),
    expectedUpdatedAt: z.coerce.date(),
    scheduledFor: z.coerce.date().optional(),
  })

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, fieldErrors: zodFieldErrors(parsed.error) }

  try {
    const result = await publishProject(scope, {
      projectId: parsed.data.id,
      expectedUpdatedAt: parsed.data.expectedUpdatedAt,
      ...(parsed.data.scheduledFor === undefined ? {} : { scheduledFor: parsed.data.scheduledFor }),
    })

    revalidatePath(`/admin/projects/${parsed.data.id}`)
    return { ok: true, updatedAt: result.publishedAt.toISOString() }
  } catch (thrown) {
    const error = normalizeError(thrown)

    if (error instanceof ValidationError && error.details !== undefined) {
      return { ok: false, fieldErrors: stringifyDetails(error.details) }
    }

    return { ok: false, fieldErrors: {}, formError: error.publicMessage }
  }
}

export async function unpublishProjectAction(formData: FormData): Promise<ActionResult> {
  const { scope } = await requireAdminAction()

  const schema = z.object({
    id: z.string().uuid(),
    // Required. An unpublish removes something a client may have been shown,
    // and "why" is the first question anyone asks afterwards.
    reason: z.string().trim().min(3).max(300),
  })

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { ok: false, fieldErrors: { reason: 'Please give a short reason.' } }
  }

  try {
    await unpublishProject(scope, parsed.data.id, parsed.data.reason)
    revalidatePath(`/admin/projects/${parsed.data.id}`)
    return { ok: true, updatedAt: new Date().toISOString() }
  } catch (thrown) {
    const error = normalizeError(thrown)
    return { ok: false, fieldErrors: {}, formError: error.publicMessage }
  }
}

// ---------------------------------------------------------------------------
// Form-shaped wrappers
//
// A `<form action={…}>` in a Server Component requires a void-returning
// action — there is no `useActionState` to receive a value. These wrap the
// typed actions above and surface failures by redirecting back with an error
// code, so the page can render the message on reload.
//
// The typed versions remain the ones to call from a client component.
// ---------------------------------------------------------------------------

export async function publishProjectFormAction(formData: FormData): Promise<void> {
  const result = await publishProjectAction(formData)
  const id = readId(formData)

  if (!result.ok) {
    const message = result.formError ?? Object.values(result.fieldErrors)[0] ?? 'Could not publish.'
    redirect(`/admin/projects/${id}?error=${encodeURIComponent(message)}`)
  }

  redirect(`/admin/projects/${id}?published=1`)
}

export async function unpublishProjectFormAction(formData: FormData): Promise<void> {
  const result = await unpublishProjectAction(formData)
  const id = readId(formData)

  if (!result.ok) {
    const message = result.formError ?? Object.values(result.fieldErrors)[0] ?? 'Could not unpublish.'
    redirect(`/admin/projects/${id}?error=${encodeURIComponent(message)}`)
  }

  redirect(`/admin/projects/${id}?unpublished=1`)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * `FormData.get` returns `FormDataEntryValue`, which may be a `File`. Coercing
 * a File with `String()` yields '[object File]' and would silently produce a
 * broken redirect target.
 */
function readId(formData: FormData): string {
  const value = formData.get('id')
  return typeof value === 'string' ? value : ''
}

/**
 * Empty strings become null.
 *
 * A form posts `''` for an untouched optional field. Stored as `''` it would
 * differ from `null` in the diff, producing a phantom change on every save and
 * an audit log full of noise — which is how a real permission change gets
 * missed.
 */
function normalise(input: UpdateInput): Record<string, unknown> {
  const blank = (value: string | undefined): string | null =>
    value === undefined || value.trim() === '' ? null : value.trim()

  return {
    name: input.name.trim(),
    scopeSummary: blank(input.scopeSummary),
    locationDetail: blank(input.locationDetail),
    roleHeld: blank(input.roleHeld),
    yearStart: input.yearStart ?? null,
    yearEnd: input.yearEnd ?? null,
    sheetTier: input.sheetTier,
    textPermission: input.textPermission,
    imageryPermission: input.imageryPermission,
    permissionNote: blank(input.permissionNote),
    clearanceMediaId: input.clearanceMediaId ?? null,
  }
}

function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const output: Record<string, string> = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && output[field] === undefined) output[field] = issue.message
  }
  return output
}

function stringifyDetails(details: Record<string, unknown>): Record<string, string> {
  const output: Record<string, string> = {}
  for (const [key, value] of Object.entries(details)) {
    if (typeof value === 'string') output[key] = value
  }
  return output
}
