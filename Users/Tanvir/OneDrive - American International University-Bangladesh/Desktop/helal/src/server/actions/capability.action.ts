'use server'

import { z } from 'zod'

import { Prisma } from '@prisma/client'

import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Capabilities — what he can do, and the projects that prove it.
 *
 * The evidence links are the substance. A capability page that lists skills
 * without naming the work behind them is a CV bullet, and Phase 2 rejected
 * exactly that: every claim here has to be traceable to a project sheet.
 */

const capabilitySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'A name is required.').max(120),

  /*
   * Constrained to a URL-safe shape, and never derived silently from the name.
   *
   * Auto-generating it is the usual convenience and it goes wrong in one
   * direction that matters: renaming a published capability would change its
   * address, breaking every link to it. Typed once, deliberately, it stays put
   * — and the redirect table exists for the day it genuinely has to move.
   */
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'A web address is required.')
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens only.'),

  method: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .transform((value) => (value === undefined || value === '' ? null : value)),

  /**
   * Project ids, from a set of checkboxes.
   *
   * `Object.fromEntries` keeps only the LAST value for a repeated key, so the
   * checkboxes cannot be read through the parsed object — they are pulled from
   * the FormData directly with `getAll` and validated separately. Reading them
   * the ordinary way would silently link exactly one project no matter how
   * many were ticked.
   */
  status: z.enum(['DRAFT', 'PUBLISHED']),
  sortRank: z.string().trim().min(1).max(32),
})

const projectIdSchema = z.string().uuid()

export async function saveCapabilityAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  // Read before `runMutation` parses, for the reason given above.
  const projectIds = formData
    .getAll('projectIds')
    .filter((value): value is string => typeof value === 'string')
    .filter((value) => projectIdSchema.safeParse(value).success)

  return runMutation(formData, {
    entity: 'capability',
    roles: ['OWNER', 'EDITOR'],
    schema: capabilitySchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/expertise', '/'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = {
        name: input.name,
        slug: input.slug,
        // Matches what the public renderer accepts — a bare string or an
        // object with a `text` property. Stored as the object so the shape has
        // somewhere to grow if this ever becomes rich text.
        //
        // `Prisma.DbNull`, not `null`. A nullable Json column has two distinct
        // empty values — SQL NULL and the JSON literal `null` — and Prisma
        // refuses plain `null` rather than guess. SQL NULL is the one meaning
        // "no method written", which is what the renderer's `!== null` check
        // is asking about.
        methodBody: input.method === null ? Prisma.DbNull : { text: input.method },
        status: input.status,
        sortRank: input.sortRank,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
      }

      return db.$transaction(async (tx) => {
        const capability =
          input.id !== undefined && input.id !== ''
            ? await tx.capability.update({ where: { id: input.id }, data })
            : await tx.capability.create({ data })

        // Replaced wholesale rather than diffed. The join row carries nothing
        // but the pair, so there is no state to preserve — and the transaction
        // is what stops a failure halfway leaving a capability with no
        // evidence at all.
        await tx.capabilityProject.deleteMany({ where: { capabilityId: capability.id } })

        if (projectIds.length > 0) {
          await tx.capabilityProject.createMany({
            data: projectIds.map((projectId) => ({ capabilityId: capability.id, projectId })),
          })
        }

        return { id: capability.id }
      })
    },
  })
}

const deleteSchema = z.object({ id: z.string().uuid() })

export async function deleteCapabilityAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'capability',
    roles: ['OWNER', 'EDITOR'],
    schema: deleteSchema,
    action: 'DELETE',
    revalidate: ['/expertise', '/'],
    entityId: (input) => input.id,
    run: async (input) => {
      await db.capability.update({
        where: { id: input.id },
        data: { deletedAt: new Date(), status: 'DRAFT', publishedAt: null },
      })
      return undefined
    },
  })
}
