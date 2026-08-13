'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'

import { findPageDefinition } from '@/lib/page-blocks'
import { db } from '@/server/db/client'

import { runMutation, type MutationResult } from './mutation'

/**
 * Page prose.
 *
 * The blocks are declared in `lib/page-blocks.ts`; this only stores
 * what was typed into them.
 */

const pageContentSchema = z.object({
  key: z.string().trim().min(1).max(64),
  status: z.enum(['DRAFT', 'PUBLISHED']),
})

export async function savePageContentAction(formData: FormData): Promise<MutationResult<{ key: string }>> {
  /*
   * Block values are read from the FormData directly rather than through the
   * schema, because their names are not known at compile time — they come from
   * the page definition, and a Zod object cannot describe a shape that varies
   * per row.
   *
   * They are still validated: only ids the definition declares are accepted,
   * so a hand-crafted POST cannot write arbitrary keys into the JSON column.
   * Whitelisting against the definition is what makes reading them this way
   * safe rather than merely convenient.
   */
  const key = formData.get('key')
  const definition = typeof key === 'string' ? findPageDefinition(key) : undefined

  if (definition === undefined) {
    return { ok: false, message: 'That page does not exist.' }
  }

  const blocks: Record<string, string> = {}
  for (const block of definition.blocks) {
    const value = formData.get(`block.${block.id}`)
    if (typeof value !== 'string') continue

    const trimmed = value.trim()
    // Empty means "not written yet". Storing '' would be indistinguishable
    // from a deliberate blank passage, and the reader restores the placeholder
    // for either — so the row stays smaller and the intent stays legible.
    if (trimmed !== '') blocks[block.id] = trimmed.slice(0, 4000)
  }

  return runMutation(formData, {
    entity: 'page',
    roles: ['OWNER', 'EDITOR'],
    schema: pageContentSchema,
    action: 'UPDATE',
    revalidate: [definition.path],
    entityId: (input) => input.key,
    run: async (input) => {
      /*
       * Not `upsert`.
       *
       * The governance migration replaces plain unique indexes with partial
       * ones so a slug can be reused after a soft delete, and SQLite cannot
       * use a partial index to resolve `ON CONFLICT` — an upsert against one
       * fails outright. `page_content` keeps its plain unique index today, but
       * find-then-write costs one extra read and cannot break if that ever
       * changes.
       */
      const existing = await db.pageContent.findFirst({
        where: { key: input.key, locale: 'en' },
        select: { id: true },
      })

      const data = {
        body: blocks,
        status: input.status,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
      }

      if (existing === null) {
        await db.pageContent.create({ data: { key: input.key, locale: 'en', ...data } })
      } else {
        await db.pageContent.update({ where: { id: existing.id }, data })
      }

      // The public reader is cached by tag, so revalidating the path alone
      // would leave it serving the old copy until the hour was up.
      revalidateTag('page-content')

      return { key: input.key }
    },
  })
}
