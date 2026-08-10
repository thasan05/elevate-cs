import type { MetadataRoute } from 'next'

import { clientEnv } from '@/lib/env'
import { logger } from '@/lib/logger'
import { listPublishedArticleSlugs } from '@/server/repositories/article.repository'
import { listPublishedProjectSlugs } from '@/server/repositories/project.repository'

/**
 * XML sitemap, generated from published content.
 *
 * Two properties matter more than completeness:
 *
 *   1. It must contain ONLY content a public visitor can actually reach.
 *      `listPublishedProjectSlugs` applies the same visibility and permission
 *      filter as the pages themselves — a sitemap is a machine-readable list
 *      of everything you have, and listing an uncleared defence project there
 *      discloses its existence even if the page 404s.
 *
 *   2. `lastModified` must be TRUE. Stamping every entry with today's date to
 *      look fresh trains crawlers to ignore the field, which costs the
 *      genuinely-updated pages their recrawl priority.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §8.4
 */

const SITE_URL = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')

/**
 * Static routes with their editorial priority.
 *
 * Priorities are relative and only meaningful within one sitemap. They are set
 * to reflect the argument the site makes — Work and Career carry the evidence,
 * so they outrank the legal pages — not to inflate everything to 1.0, which
 * conveys nothing.
 */
const STATIC_ROUTES: {
  path: string
  priority: number
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
}[] = [
  { path: '/', priority: 1.0, changeFrequency: 'monthly' },
  { path: '/work', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/career', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/expertise', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/leadership', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/about', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/credentials', priority: 0.6, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.9, changeFrequency: 'yearly' },
  { path: '/sitemap', priority: 0.3, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.2, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.2, changeFrequency: 'yearly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Preview and non-production deployments emit an empty sitemap. Combined
  // with the global `noindex`, that makes an accidentally-public preview a
  // non-event rather than a duplicate-content incident.
  if (!SITE_URL.startsWith('https://') || process.env.VERCEL_ENV === 'preview') {
    return []
  }

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  try {
    const [projects, articles] = await Promise.all([listPublishedProjectSlugs(), listPublishedArticleSlugs()])

    for (const project of projects) {
      entries.push({
        url: `${SITE_URL}/work/${project.slug}`,
        lastModified: project.updatedAt,
        changeFrequency: 'yearly',
        priority: 0.7,
      })
    }

    for (const article of articles) {
      entries.push({
        url: `${SITE_URL}/writing/${article.slug}`,
        lastModified: article.updatedAt,
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  } catch (error) {
    // A database failure must not produce a 500 on this route. Returning the
    // static routes keeps the site's core pages discoverable; returning
    // nothing would tell a crawler the site had emptied.
    logger.error('sitemap: dynamic entries unavailable', error)
  }

  return entries
}
