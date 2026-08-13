'use server'

import { z } from 'zod'

import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Downloads.
 *
 * The version number is the reason this table exists rather than a bare link
 * to a media file: replacing the attached file bumps the version and every
 * saved link keeps working. A procurement officer who bookmarked the profile
 * in March must get the current one in September, not a 404.
 */

const downloadSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, 'A title is required.').max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'A web address is required.')
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens only.'),
  mediaId: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === undefined || value === '' ? null : value)),
  status: z.enum(['DRAFT', 'PUBLISHED']),
})

export async function saveDownloadAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'download',
    roles: ['OWNER', 'EDITOR'],
    schema: downloadSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/', '/career', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      if (input.id !== undefined && input.id !== '') {
        const existing = await db.download.findUniqueOrThrow({
          where: { id: input.id },
          select: { mediaId: true, version: true },
        })

        // The version tracks the FILE, not the record. Renaming a download or
        // publishing it is not a new version — swapping the attached file is,
        // and that is what somebody re-downloading needs to be able to tell.
        const fileChanged = existing.mediaId !== input.mediaId

        const updated = await db.download.update({
          where: { id: input.id },
          data: {
            title: input.title,
            slug: input.slug,
            mediaId: input.mediaId,
            status: input.status,
            publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
            ...(fileChanged ? { version: existing.version + 1 } : {}),
          },
        })

        return { id: updated.id }
      }

      const created = await db.download.create({
        data: {
          title: input.title,
          slug: input.slug,
          mediaId: input.mediaId,
          status: input.status,
          publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
        },
      })

      return { id: created.id }
    },
  })
}

const deleteSchema = z.object({ id: z.string().uuid() })

export async function deleteDownloadAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'download',
    roles: ['OWNER', 'EDITOR'],
    schema: deleteSchema,
    action: 'DELETE',
    revalidate: ['/', '/career', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      await db.download.update({
        where: { id: input.id },
        data: { deletedAt: new Date(), status: 'DRAFT', publishedAt: null },
      })
      return undefined
    },
  })
}
