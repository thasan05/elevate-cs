'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'

import { SITE_SETTINGS } from '@/lib/site-settings'
import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Site settings.
 *
 * Owner-only. These are the addresses and promises the site makes on his
 * behalf — a wrong enquiry address does not degrade the site, it silently
 * stops it working, and the failure is invisible from the inside because the
 * form still says "thank you".
 */

const settingsSchema = z.object({})

const valueSchemas: Record<string, z.ZodType<string>> = {
  email: z.union([z.literal(''), z.string().trim().email('That is not a valid email address.')]),
  tel: z.union([z.literal(''), z.string().trim().max(40)]),
  text: z.string().trim().max(500),
}

export async function saveSettingsAction(formData: FormData): Promise<MutationResult> {
  /*
   * Validated per declared setting, then written.
   *
   * Only keys in `SITE_SETTINGS` are considered, so a hand-crafted POST cannot
   * create rows nothing reads — which would look like a working setting and do
   * nothing at all.
   */
  const errors: Record<string, string> = {}
  const values = new Map<string, string>()

  for (const setting of SITE_SETTINGS) {
    const raw = formData.get(setting.key)
    if (typeof raw !== 'string') continue

    const parsed = valueSchemas[setting.type]?.safeParse(raw)
    if (parsed === undefined) continue

    if (!parsed.success) {
      errors[setting.key] = parsed.error.issues[0]?.message ?? 'That value is not valid.'
      continue
    }

    values.set(setting.key, parsed.data)
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, message: 'Some fields need attention.', fieldErrors: errors }
  }

  return runMutation(formData, {
    entity: 'setting',
    // Owner only. An Editor may write the site's words; the address enquiries
    // are sent to is a different kind of decision.
    roles: ['OWNER'],
    schema: settingsSchema,
    action: 'UPDATE',
    revalidate: ['/contact'],
    run: async () => {
      for (const [key, value] of values) {
        const existing = await db.setting.findUnique({ where: { key }, select: { id: true } })

        if (existing === null) {
          await db.setting.create({ data: { key, value: { value } } })
        } else {
          await db.setting.update({ where: { id: existing.id }, data: { value: { value } } })
        }
      }

      // Tag as well as path: the reader is cached by tag, and revalidating the
      // path alone would leave the contact page showing the old address for up
      // to an hour.
      revalidateTag('site-settings')

      return undefined
    },
  })
}
