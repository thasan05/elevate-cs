'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { ForbiddenError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { requireAdminAction } from '@/server/auth/guard'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'

/**
 * Trash and restore.
 *
 * The client-facing safety net the manual promises on page two, and the reason
 * nothing in this system is ever hard-deleted by a person.
 *
 * Two rules:
 *
 *   • DELETE ALWAYS SOFT-DELETES. Permanent removal is a scheduled job's job,
 *     30 days later, never a button. A confirmation dialogue is not a
 *     substitute for a recovery window — people click through dialogues,
 *     especially tired people at 11pm.
 *
 *   • RESTORE MUST NOT SILENTLY REPUBLISH. A project deleted while live comes
 *     back as a DRAFT. Restoring is "I want this back", not "put this in front
 *     of clients again" — and the difference matters when the reason it was
 *     deleted was that a client objected to it.
 */

const targetSchema = z.object({
  entity: z.enum(['project', 'media', 'article']),
  id: z.string().uuid(),
})

export type TrashResult = { ok: true } | { ok: false; message: string }

export async function softDeleteAction(formData: FormData): Promise<TrashResult> {
  const { session, scope } = await requireAdminAction()

  if (session.role === 'VIEWER' || session.role === 'CONTRIBUTOR') {
    throw new ForbiddenError({ action: 'softDelete', role: session.role })
  }

  const parsed = targetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: 'Nothing to delete.' }

  const { entity, id } = parsed.data
  const deletedAt = new Date()

  try {
    switch (entity) {
      case 'project':
        await db.project.update({
          where: { id },
          // Unpublished in the same write. A soft-deleted row that is still
          // PUBLISHED would be filtered from the public site by `deletedAt`
          // alone — correct today, and one careless query away from a leak.
          data: { deletedAt, status: 'DRAFT', publishedAt: null },
        })
        break
      case 'media':
        await db.media.update({ where: { id }, data: { deletedAt, status: 'DRAFT' } })
        break
      case 'article':
        await db.article.update({
          where: { id },
          data: { deletedAt, status: 'DRAFT', publishedAt: null },
        })
        break
    }
  } catch (error) {
    // A RESTRICT foreign key is the usual cause: the item is still referenced
    // somewhere that matters. Say which, rather than failing opaquely.
    logger.warn('soft delete refused', { entity, id, error: String(error) })
    return {
      ok: false,
      message: 'This is still used elsewhere on the site. Remove those references first, then delete it.',
    }
  }

  await recordAudit(scope, {
    action: 'DELETE',
    entityType: entity,
    entityId: id,
    diff: { deletedAt: { before: null, after: deletedAt.toISOString() } },
  })

  revalidatePath('/admin/trash')
  revalidatePath(`/admin/${entity}s`)

  return { ok: true }
}

/**
 * Form-shaped wrapper.
 *
 * A `<form action={…}>` in a Server Component requires a void-returning
 * action — there is no `useActionState` to receive a value. Failures surface
 * by throwing, which the route's error boundary renders.
 */
export async function restoreFormAction(formData: FormData): Promise<void> {
  const result = await restoreAction(formData)
  if (!result.ok) throw new ValidationError({ _form: result.message })
}

export async function restoreAction(formData: FormData): Promise<TrashResult> {
  const { session, scope } = await requireAdminAction()

  if (session.role === 'VIEWER') {
    throw new ForbiddenError({ action: 'restore', role: session.role })
  }

  const parsed = targetSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, message: 'Nothing to restore.' }

  const { entity, id } = parsed.data

  try {
    switch (entity) {
      case 'project':
        // Restored as a DRAFT, deliberately. See the header.
        await db.project.update({
          where: { id },
          data: { deletedAt: null, status: 'DRAFT' },
        })
        break
      case 'media':
        await db.media.update({ where: { id }, data: { deletedAt: null, status: 'DRAFT' } })
        break
      case 'article':
        await db.article.update({ where: { id }, data: { deletedAt: null, status: 'DRAFT' } })
        break
    }
  } catch {
    // The commonest cause is a slug collision: something else took the URL
    // while this was in the bin, and the partial unique index refuses.
    throw new ValidationError({
      _form:
        'This could not be restored — something else may now be using its web address. Rename that item first.',
    })
  }

  await recordAudit(scope, {
    action: 'RESTORE',
    entityType: entity,
    entityId: id,
  })

  revalidatePath('/admin/trash')
  revalidatePath(`/admin/${entity}s`)

  return { ok: true }
}
