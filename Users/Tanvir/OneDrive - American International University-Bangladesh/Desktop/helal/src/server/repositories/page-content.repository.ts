import 'server-only'

import { unstable_cache } from 'next/cache'

import { db } from '@/server/db/client'
import { findPageDefinition, type PageDefinition } from '@/lib/page-blocks'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Editable page prose.
 *
 * One row per page, holding a map of block id to text. See
 * `lib/page-blocks.ts` for why the structure lives in code and only
 * the words live here.
 */

export type PageBlocks = Record<string, string>

function readBlocks(body: unknown): PageBlocks {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) return {}

  const blocks: PageBlocks = {}
  for (const [id, value] of Object.entries(body)) {
    if (typeof value === 'string') blocks[id] = value
  }

  return blocks
}

/**
 * Every block for a page, stored text over declared fallbacks.
 *
 * ── NEVER RETURNS AN EMPTY PAGE ──────────────────────────────────────────
 * Merged over the fallbacks rather than returned raw, so a missing row, a
 * renamed block or a restore from before a block existed shows slightly old
 * copy instead of a blank public page. That trade is not close: nobody
 * notices out-of-date prose, everybody notices a hole.
 */
export const getPageBlocks = unstable_cache(
  async (key: string): Promise<PageBlocks> => {
    const definition = findPageDefinition(key)
    if (definition === undefined) return {}

    const row = await db.pageContent.findFirst({
      where: { key, locale: 'en', status: 'PUBLISHED' },
      select: { body: true },
    })

    const stored = readBlocks(row?.body)
    const merged: PageBlocks = {}

    for (const block of definition.blocks) {
      const value = stored[block.id]
      // An empty string counts as unset. Clearing a field is how somebody
      // deletes a passage they have not written yet, and it should restore the
      // placeholder rather than leave a gap in the page.
      merged[block.id] = value === undefined || value.trim() === '' ? block.fallback : value
    }

    return merged
  },
  ['page-content'],
  { tags: ['page-content'], revalidate: 3600 },
)

/**
 * The admin view: stored text WITHOUT fallbacks merged in.
 *
 * The distinction matters. The public reader wants something to render; the
 * editor needs to see which passages are genuinely unwritten, and a form
 * pre-filled with fallbacks would hide that — and would silently save the
 * placeholder as though he had approved it.
 */
export async function getPageContentForAdmin(
  scope: ViewerScope,
  key: string,
): Promise<{ definition: PageDefinition; stored: PageBlocks; status: string } | null> {
  if (!isAdminScope(scope)) throw new Error('getPageContentForAdmin requires an admin scope')

  const definition = findPageDefinition(key)
  if (definition === undefined) return null

  const row = await db.pageContent.findFirst({
    where: { key, locale: 'en' },
    select: { body: true, status: true },
  })

  return {
    definition,
    stored: readBlocks(row?.body),
    status: row?.status ?? 'DRAFT',
  }
}
