import 'server-only'

import { Prisma } from '@prisma/client'

import { db } from '@/server/db/client'

/**
 * Site search — PostgreSQL full-text, no second datastore.
 *
 * At ~55 documents a dedicated search engine would add a service to run,
 * monitor, secure, back up and keep in sync, in exchange for relevance
 * improvements nobody would notice. Phase 3 §12 asks for TIGHT matching over
 * fuzzy noise, which is exactly what a constrained field set plus a bounded
 * trigram fallback delivers.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * KNOWN LIMITATION, RECORDED SO IT IS NOT DISCOVERED LATER
 * PostgreSQL ships no Bengali text-search configuration. Bangla content uses
 * the `simple` configuration, which does no stemming — so a Bangla search
 * matches word forms literally and relies on trigram similarity for the rest.
 * This is the strongest technical argument for adopting Meilisearch when
 * localisation lands, and it is a decision to revisit AT that point, not now.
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
 * Trigram similarity floor.
 *
 * 0.4 tolerates roughly one transposition or a missing character in a
 * medium-length word. Lower values start returning genuinely unrelated
 * projects, which on a credibility site reads as a broken search rather than a
 * generous one.
 */
const SIMILARITY_THRESHOLD = 0.4

/**
 * Converts user input into a safe `tsquery`.
 *
 * `websearch_to_tsquery` accepts quoted phrases and `-exclusions` without ever
 * throwing on malformed input — unlike `to_tsquery`, which raises a syntax
 * error on a stray operator and would turn a typo into a 500.
 */
export async function search(rawQuery: string, locale = 'en'): Promise<SearchHit[]> {
  const query = rawQuery.trim().slice(0, 100)
  if (query.length < 2) return []

  const [projects, articles] = await Promise.all([
    searchProjects(query, locale),
    searchArticles(query, locale),
  ])

  return [...projects, ...articles].sort((a, b) => b.rank - a.rank)
}

async function searchProjects(query: string, locale: string): Promise<SearchHit[]> {
  /*
   * Every value is a bound parameter. Prisma's tagged template produces a
   * parameterised statement — the interpolations below are placeholders, not
   * string concatenation, so this is not an injection surface.
   *
   * The visibility predicates are repeated inline because raw SQL cannot reuse
   * `visibleProjectWhere`. They MUST stay in sync with it: without
   * `textPermission = 'GRANTED'`, search would surface projects the client has
   * not cleared for publication — a leak through a side door.
   */
  const rows = await db.$queryRaw<
    { id: string; slug: string; name: string; location: string | null; rank: number }[]
  >(Prisma.sql`
    SELECT
      p.id,
      p.slug,
      p.name,
      p."locationDetail" AS location,
      GREATEST(
        ts_rank(p.search_vector, websearch_to_tsquery('simple', ${query})),
        similarity(p.name, ${query}) * 0.5
      ) AS rank
    FROM projects p
    WHERE p."deletedAt" IS NULL
      AND p.status = 'PUBLISHED'
      AND p."publishedAt" <= now()
      AND p."textPermission" = 'GRANTED'
      AND p.locale = ${locale}
      AND (
        p.search_vector @@ websearch_to_tsquery('simple', ${query})
        OR similarity(p.name, ${query}) > ${SIMILARITY_THRESHOLD}
      )
    ORDER BY rank DESC
    LIMIT ${MAX_RESULTS_PER_GROUP}
  `)

  return rows.map((row) => ({
    group: 'projects' as const,
    id: row.id,
    slug: row.slug,
    title: row.name,
    context: row.location,
    rank: row.rank,
  }))
}

async function searchArticles(query: string, locale: string): Promise<SearchHit[]> {
  const rows = await db.$queryRaw<
    { id: string; slug: string; title: string; standfirst: string | null; rank: number }[]
  >(Prisma.sql`
    SELECT
      a.id,
      a.slug,
      a.title,
      a.standfirst,
      ts_rank(a.search_vector, websearch_to_tsquery('english', ${query})) AS rank
    FROM articles a
    WHERE a."deletedAt" IS NULL
      AND a.status = 'PUBLISHED'
      AND a."publishedAt" <= now()
      AND a.locale = ${locale}
      AND a.search_vector @@ websearch_to_tsquery('english', ${query})
    ORDER BY rank DESC
    LIMIT ${MAX_RESULTS_PER_GROUP}
  `)

  return rows.map((row) => ({
    group: 'articles' as const,
    id: row.id,
    slug: row.slug,
    title: row.title,
    context: row.standfirst,
    rank: row.rank,
  }))
}
