import 'server-only'

import { unstable_cache } from 'next/cache'

import { SITE_SETTINGS } from '@/lib/site-settings'
import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Site settings.
 *
 * See `lib/site-settings.ts` for why the list of settings is declared in code
 * rather than being open-ended.
 */

export type Settings = Record<string, string>

function readValue(value: unknown): string | null {
  if (typeof value === 'string') return value

  // Stored as `{ value }` by the admin, but a bare string is accepted too — a
  // Json column invites both shapes and refusing one would turn a hand-fixed
  // row into a blank contact address.
  if (value !== null && typeof value === 'object' && 'value' in value) {
    // `'value' in value` has already narrowed the property to `unknown`; the
    // compiler knows more here than an assertion would claim.
    const { value: inner } = value
    if (typeof inner === 'string') return inner
  }

  return null
}

/**
 * Every declared setting, stored values over fallbacks.
 *
 * Never returns a missing key: callers index it directly, and the point of the
 * fallbacks is that a missing row shows the old address rather than an empty
 * `mailto:`.
 */
export const getSettings = unstable_cache(
  async (): Promise<Settings> => {
    const rows = await db.setting.findMany({ select: { key: true, value: true } })
    const stored = new Map(rows.map((row) => [row.key, readValue(row.value)]))

    const settings: Settings = {}
    for (const setting of SITE_SETTINGS) {
      const value = stored.get(setting.key)
      // `??` covers both absent and stored-null in one step.
      settings[setting.key] = value ?? setting.fallback
    }

    return settings
  },
  ['site-settings'],
  { tags: ['site-settings'], revalidate: 3600 },
)

/** The admin view: stored values only, so blanks read as blanks. */
export async function getSettingsForAdmin(scope: ViewerScope): Promise<Settings> {
  if (!isAdminScope(scope)) throw new Error('getSettingsForAdmin requires an admin scope')

  const rows = await db.setting.findMany({ select: { key: true, value: true } })

  const settings: Settings = {}
  for (const row of rows) {
    const value = readValue(row.value)
    if (value !== null) settings[row.key] = value
  }

  return settings
}
