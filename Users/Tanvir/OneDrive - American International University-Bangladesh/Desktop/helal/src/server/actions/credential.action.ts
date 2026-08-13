'use server'

import { z } from 'zod'

import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Credentials — education, certification, membership.
 *
 * The one rule worth stating twice: an in-progress credential must never
 * carry an end year. The résumé lists PMP as "(2026)", and if it is not yet
 * held it must not read as held — a credential overstated and then checked
 * during procurement due diligence invalidates everything else on the site.
 *
 * The database refuses that combination outright. This form refuses it too,
 * one step earlier, because the database's refusal reaches the operator as
 * `P2003 Foreign key constraint violated` and explains nothing.
 */

const KINDS = ['EDUCATION', 'CERTIFICATION', 'MEMBERSHIP'] as const

const currentYear = new Date().getUTCFullYear()

const credentialSchema = z
  .object({
    id: z.string().uuid().optional(),
    kind: z.enum(KINDS),
    title: z.string().trim().min(1, 'A title is required.').max(200),
    institution: z.string().trim().min(1, 'Name the awarding institution.').max(200),

    /*
     * Three states, not two: a number, an empty string, and ABSENT.
     *
     * `''` is what an empty number input posts. Absent is what a DISABLED one
     * posts — and `yearEnd` disables itself whenever the credential is marked
     * in progress, which is precisely when it is most likely to be saved.
     * Without `.optional()` that save fails as "Invalid input" against a field
     * the editor cannot reach to correct.
     */
    yearStart: z
      .union([z.literal(''), z.coerce.number().int().min(1950).max(currentYear + 10)])
      .optional()
      .transform((value) => (value === undefined || value === '' ? null : value)),
    yearEnd: z
      .union([z.literal(''), z.coerce.number().int().min(1950).max(currentYear + 10)])
      .optional()
      .transform((value) => (value === undefined || value === '' ? null : value)),

    // An unchecked checkbox posts nothing at all, so absence is false.
    isInProgress: z
      .union([z.literal('on'), z.literal('')])
      .optional()
      .transform((value) => value === 'on'),

    status: z.enum(['DRAFT', 'PUBLISHED']),
    sortRank: z.string().trim().min(1).max(32),
  })
  .refine((value) => !value.isInProgress || value.yearEnd === null, {
    path: ['yearEnd'],
    message: 'A credential still in progress cannot have an end year — it would read as already held.',
  })
  .refine(
    (value) => value.yearStart === null || value.yearEnd === null || value.yearEnd >= value.yearStart,
    { path: ['yearEnd'], message: 'The end year cannot be before the start year.' },
  )

export async function saveCredentialAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'credential',
    // Credentials are claims about qualifications. A Contributor may draft
    // project copy; asserting that somebody holds a chartership is a different
    // kind of statement and belongs to the roles accountable for it.
    roles: ['OWNER', 'EDITOR'],
    schema: credentialSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    // The credentials page and the About page both render these.
    revalidate: ['/credentials', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = {
        kind: input.kind,
        title: input.title,
        institution: input.institution,
        yearStart: input.yearStart,
        yearEnd: input.yearEnd,
        isInProgress: input.isInProgress,
        status: input.status,
        sortRank: input.sortRank,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
      }

      if (input.id !== undefined && input.id !== '') {
        const updated = await db.credential.update({ where: { id: input.id }, data })
        return { id: updated.id }
      }

      const created = await db.credential.create({ data })
      return { id: created.id }
    },
  })
}

const deleteSchema = z.object({ id: z.string().uuid() })

/**
 * Soft delete, like everything else in this system.
 *
 * Nothing here is ever removed by a person — permanent removal is a scheduled
 * job's job, thirty days later. A confirmation dialogue is not a substitute
 * for a recovery window: people click through dialogues, especially tired
 * people at 11pm.
 */
export async function deleteCredentialAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'credential',
    roles: ['OWNER', 'EDITOR'],
    schema: deleteSchema,
    action: 'DELETE',
    revalidate: ['/credentials', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      await db.credential.update({
        where: { id: input.id },
        // Unpublished in the same write. A soft-deleted row that is still
        // PUBLISHED is filtered from the public site by `deletedAt` alone —
        // correct today, and one careless query away from a leak.
        data: { deletedAt: new Date(), status: 'DRAFT', publishedAt: null },
      })
      return undefined
    },
  })
}
