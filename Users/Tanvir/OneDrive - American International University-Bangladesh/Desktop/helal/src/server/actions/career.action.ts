'use server'

import { z } from 'zod'

import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Career roles and their achievements.
 *
 * The timeline is the page that carries the central claim of this site —
 * twenty years of continuous delivery — so the dates here are load-bearing in
 * a way most content is not. A wrong end date does not merely read wrongly, it
 * changes the physical height of a block on the page.
 */

const dateField = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the date picker, or type it as YYYY-MM-DD.')
  // Parsed as UTC midnight rather than through `new Date(string)`, which
  // interprets a bare date in the SERVER's timezone. On a machine behind UTC
  // that shifts every date back a day, and a role would silently start on the
  // last day of the previous month.
  .transform((value) => new Date(`${value}T00:00:00.000Z`))

const careerRoleSchema = z
  .object({
    id: z.string().uuid().optional(),
    organisationId: z.string().uuid('Choose the organisation.'),
    title: z.string().trim().min(1, 'A job title is required.').max(200),

    // Concurrent titles are real here — General Manager (Construction) AND
    // Project Director at the same time — and a timeline that cannot express
    // that renders it as either a lie or a mess.
    secondaryTitle: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((value) => (value === undefined || value === '' ? null : value)),

    startDate: dateField,

    /*
     * `.optional()` matters as much as the empty-string case.
     *
     * A DISABLED input posts nothing at all — not an empty string, nothing —
     * and this field disables itself whenever the role is marked current. So
     * the commonest save on this form, a current role, arrived with `endDate`
     * absent and was rejected as "Invalid input" against a field the editor
     * could not even reach to correct.
     *
     * Absent and empty both mean "no end date". They must be handled together.
     */
    endDate: z
      .union([z.literal(''), dateField])
      .optional()
      .transform((value) => (value === undefined || value === '' ? null : value)),

    isCurrent: z
      .union([z.literal('on'), z.literal('')])
      .optional()
      .transform((value) => value === 'on'),

    summary: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .transform((value) => (value === undefined || value === '' ? null : value)),

    /**
     * One achievement per line.
     *
     * A repeatable field set with add and remove buttons would be the
     * conventional answer, and it would be worse. These are bullet points; a
     * textarea is how people already write bullet points, reordering is
     * cut-and-paste rather than a drag handle, and there is no JavaScript
     * between the editor and the text. The cost is that achievements have no
     * stable identity across edits — acceptable, because nothing references
     * them individually.
     */
    achievements: z.string().max(8000).optional(),

    status: z.enum(['DRAFT', 'PUBLISHED']),
    sortRank: z.string().trim().min(1).max(32),
  })
  .refine((value) => !value.isCurrent || value.endDate === null, {
    path: ['endDate'],
    message: 'A role marked current cannot have an end date.',
  })
  .refine((value) => value.endDate === null || value.endDate >= value.startDate, {
    path: ['endDate'],
    message: 'The end date cannot be before the start date.',
  })
  .refine((value) => value.startDate <= new Date(), {
    path: ['startDate'],
    message: 'A role cannot start in the future.',
  })

function parseAchievements(raw: string | undefined): string[] {
  if (raw === undefined) return []

  return raw
    .split('\n')
    .map((line) => line.trim())
    // Blank lines are how people space out a list while typing it. Keeping
    // them would render empty bullets on the public page.
    .filter((line) => line.length > 0)
    .slice(0, 20)
}

export async function saveCareerRoleAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'career-role',
    roles: ['OWNER', 'EDITOR'],
    schema: careerRoleSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/career', '/', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = {
        organisationId: input.organisationId,
        title: input.title,
        secondaryTitle: input.secondaryTitle,
        startDate: input.startDate,
        endDate: input.endDate,
        isCurrent: input.isCurrent,
        summary: input.summary,
        status: input.status,
        sortRank: input.sortRank,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
      }

      const achievements = parseAchievements(input.achievements)

      /*
       * One transaction, and achievements are replaced wholesale rather than
       * diffed.
       *
       * Diffing would need stable ids the textarea cannot provide. Replacing
       * is correct here because nothing else references an achievement row —
       * but it must be atomic: a failure between the delete and the insert
       * would leave a role with its history erased, which is worse than the
       * edit not saving.
       */
      return db.$transaction(async (tx) => {
        const role =
          input.id !== undefined && input.id !== ''
            ? await tx.careerRole.update({ where: { id: input.id }, data })
            : await tx.careerRole.create({ data })

        await tx.roleAchievement.deleteMany({ where: { careerRoleId: role.id } })

        if (achievements.length > 0) {
          await tx.roleAchievement.createMany({
            data: achievements.map((body, index) => ({
              careerRoleId: role.id,
              body,
              // Zero-padded so 10 sorts after 9 rather than after 1.
              sortRank: `a${String(index).padStart(3, '0')}`,
            })),
          })
        }

        return { id: role.id }
      })
    },
  })
}

const deleteSchema = z.object({ id: z.string().uuid() })

export async function deleteCareerRoleAction(formData: FormData): Promise<MutationResult> {
  return runMutation(formData, {
    entity: 'career-role',
    roles: ['OWNER', 'EDITOR'],
    schema: deleteSchema,
    action: 'DELETE',
    revalidate: ['/career', '/', '/about'],
    entityId: (input) => input.id,
    run: async (input) => {
      await db.careerRole.update({
        where: { id: input.id },
        data: { deletedAt: new Date(), status: 'DRAFT', publishedAt: null },
      })
      return undefined
    },
  })
}
