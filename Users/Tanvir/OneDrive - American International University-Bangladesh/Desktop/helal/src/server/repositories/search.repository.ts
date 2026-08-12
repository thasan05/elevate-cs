import 'server-only'

import { db } from '@/server/db/client'

import { PUBLIC_SCOPE, visibleProjectWhere, visibleWhere } from './scope'

/**
 * Site search.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS IS NO LONGER FULL-TEXT SEARCH
 *
 * It was PostgreSQL `tsvector` with a `pg_trgm` similarity fallback: generated
 * search columns, weighted fields, `ts_rank` ordering. None of that exists in
 * SQLite, and the database is now a single file with no server.
 *
 * The replacement is substring matching with relevance scored in TypeScript.
 * That sounds like a downgrade and at a different scale it would be — but the
 * corpus is about 55 documents, of which ten are currently published. Every
 * candidate row fits comfortably in memory, so the ranking can be computed
 * exactly rather than approximated by a stemmer.
 *
 * What is genuinely lost is stemming: searching "engineered" no longer matches
 * "engineering". At this size that costs a handful of hits and is visible to
 * nobody. If the corpus reaches a few hundred documents, SQLite's FTS5 is the
 * upgrade path and this module is the only thing that changes.
 *
 * What is genuinely GAINED is worth more than the stemming. The old
 * implementation was raw SQL, and it could not call `visibleProjectWhere` — so
 * the publication rules were copied into the query by hand, with a comment
 * warning that the two MUST be kept in sync. That is a leak waiting to happen:
 * anyone adding a visibility condition to the shared helper would have had no
 * reason to look in here, and search would have started surfacing projects the
 * client never cleared. Going through the query builder makes the shared
 * filter the only definition there is.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.7, §7.3
 */

export type SearchGroup = 'projects' | 'articles' | 'pages'

export interface SearchHit {
  group: SearchGroup
  id: string
  slug: string
  title: string
  context: string | null
  rank: number
}

const MAX_RESULTS_PER_GROUP = 8

/**
 * How many rows to score before trimming.
 *
 * The database narrows by substring; this bounds what that can return so a
 * single-letter query cannot pull the whole table into memory. Generous
 * relative to the corpus, so ranking still sees every real candidate.
 */
const CANDIDATE_LIMIT = 100

/**
 * Relevance, in descending order of how much a reader cares:
 *
 *   1.0  the title IS the query
 *   0.8  the title starts with it — "Baridhara" finding "Baridhara Diplomatic…"
 *   0.6  a whole word inside the title
 *   0.4  anywhere in the title
 *   0.2  only in the supporting text
 *
 * Ties break on how much of the title the match accounts for, so a short exact
 * title outranks a long one that merely contains the phrase.
 */
function score(query: string, title: string, context: string | null): number {
  const q = query.toLowerCase()
  const t = title.toLowerCase()

  const base =
    t === q
      ? 1
      : t.startsWith(q)
        ? 0.8
        : new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u').test(t)
          ? 0.6
          : t.includes(q)
            ? 0.4
            : (context ?? '').toLowerCase().includes(q)
              ? 0.2
              : 0

  if (base === 0) return 0

  // Proportion of the title the query accounts for, worth at most 0.1 so it
  // orders within a tier and never promotes across one.
  return base + Math.min(q.length / Math.max(t.length, 1), 1) * 0.1
}

export async function search(rawQuery: string, locale = 'en'): Promise<SearchHit[]> {
  const query = rawQuery.trim().slice(0, 100)
  if (query.length < 2) return []

  const [projects, articles] = await Promise.all([
    searchProjects(query, locale),
    searchArticles(query, locale),
  ])

  return [...projects, ...articles]
    .filter((hit) => hit.rank > 0)
    .sort((a, b) => b.rank - a.rank)
}

async function searchProjects(query: string, locale: string): Promise<SearchHit[]> {
  const rows = await db.project.findMany({
    where: {
      // The shared filter, not a copy of it. This is the whole reason the
      // module stopped using raw SQL: `visibleProjectWhere` already excludes
      // drafts, soft-deleted rows, future publication dates and — critically —
      // anything without granted text permission.
      ...visibleProjectWhere(PUBLIC_SCOPE),
      locale,
      OR: [
        { name: { contains: query } },
        { locationDetail: { contains: query } },
        { scopeSummary: { contains: query } },
      ],
    },
    select: { id: true, slug: true, name: true, locationDetail: true, scopeSummary: true },
    take: CANDIDATE_LIMIT,
  })

  return rows
    .map((row) => ({
      group: 'projects' as const,
      id: row.id,
      slug: row.slug,
      title: row.name,
      context: row.locationDetail,
      rank: score(query, row.name, `${row.locationDetail ?? ''} ${row.scopeSummary ?? ''}`),
    }))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, MAX_RESULTS_PER_GROUP)
}

async function searchArticles(query: string, locale: string): Promise<SearchHit[]> {
  const rows = await db.article.findMany({
    where: {
      ...visibleWhere(PUBLIC_SCOPE),
      locale,
      OR: [{ title: { contains: query } }, { standfirst: { contains: query } }],
    },
    select: { id: true, slug: true, title: true, standfirst: true },
    take: CANDIDATE_LIMIT,
  })

  return rows
    .map((row) => ({
      group: 'articles' as const,
      id: row.id,
      slug: row.slug,
      title: row.title,
      context: row.standfirst,
      rank: score(query, row.title, row.standfirst),
    }))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, MAX_RESULTS_PER_GROUP)
}
