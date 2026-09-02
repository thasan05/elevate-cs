'use server'

import { z } from 'zod'

import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Organisations, sectors and districts.
 *
 * ── WHY THIS EXISTS AT ALL ───────────────────────────────────────────────
 * These are reference data — small, stable, written almost never — and the
 * temptation is to leave them to the seed. That was the state until now, and
 * it made two forms unusable in the way that matters: the career form lists
 * organisations to choose from and offers no way to add one, so a role at a
 * new employer could not be recorded, and the project form has the same
 * problem for a new client. A dropdown with no route to extend it is a dead
 * end wearing the costume of a choice.
 *
 * ── ORGANISATIONS CARRY THE DEFENCE FLAGS ────────────────────────────────
 * `isDefence` and `isGovernment` are not descriptive labels. A database
 * trigger reads them: imagery for a project whose client carries either flag
 * cannot be published without an attached clearance document. Setting them
 * wrongly does not mis-label an organisation, it disarms a control that exists
 * to stop a naval base being published without written permission.
 *
 * So the form says so, and the flags are Owner-only.
 */

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'A short name for the web address is required.')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens only.')

const checkbox = z
  .union([z.literal('on'), z.literal('')])
  .optional()
  .transform((value) => value === 'on')

const organisationSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'A name is required.').max(200),
  shortName: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((value) => (value === undefined || value === '' ? null : value)),
  slug: slugField,
    // Matches the OrgType enum exactly. 'PARTNER' does not exist in the schema
  // and would have been refused by the database after passing validation.
  orgType: z.enum(['CLIENT', 'EMPLOYER', 'BOTH']),
  isDefence: checkbox,
  isGovernment: checkbox,
})

export async function saveOrganisationAction(
  formData: FormData,
): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'organisation',
    // Owner only. The defence and government flags arm a publication control;
    // that is not a decision to delegate along with ordinary copy editing.
    roles: ['OWNER'],
    schema: organisationSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/work', '/career', '/'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = {
        name: input.name,
        shortName: input.shortName,
        slug: input.slug,
        orgType: input.orgType,
        isDefence: input.isDefence,
        isGovernment: input.isGovernment,
      }

      if (input.id !== undefined && input.id !== '') {
        const updated = await db.organisation.update({ where: { id: input.id }, data })
        return { id: updated.id }
      }

      const created = await db.organisation.create({ data })
      return { id: created.id }
    },
  })
}

const sectorSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'A name is required.').max(120),
  slug: slugField,
  sortRank: z.string().trim().min(1).max(32),
})

export async function saveSectorAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'sector',
    roles: ['OWNER', 'EDITOR'],
    schema: sectorSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/work', '/expertise'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = { name: input.name, slug: input.slug, sortRank: input.sortRank }

      if (input.id !== undefined && input.id !== '') {
        const updated = await db.sector.update({ where: { id: input.id }, data })
        return { id: updated.id }
      }

      const created = await db.sector.create({ data })
      return { id: created.id }
    },
  })
}

const districtSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'A name is required.').max(120),
  slug: slugField,
  division: z.string().trim().min(1, 'Name the division it belongs to.').max(120),
})

export async function saveDistrictAction(formData: FormData): Promise<MutationResult<{ id: string }>> {
  const isUpdate = typeof formData.get('id') === 'string' && formData.get('id') !== ''

  return runMutation(formData, {
    entity: 'district',
    roles: ['OWNER', 'EDITOR'],
    schema: districtSchema,
    action: isUpdate ? 'UPDATE' : 'CREATE',
    revalidate: ['/work'],
    entityId: (input) => input.id,
    run: async (input) => {
      const data = { name: input.name, slug: input.slug, division: input.division }

      if (input.id !== undefined && input.id !== '') {
        const updated = await db.district.update({ where: { id: input.id }, data })
        return { id: updated.id }
      }

      const created = await db.district.create({ data })
      return { id: created.id }
    },
  })
}
