import type { MetadataRoute } from 'next'

import { clientEnv } from '@/lib/env'

/**
 * robots.txt
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §8.4
 */

const SITE_URL = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
const IS_PRODUCTION = SITE_URL.startsWith('https://') && process.env.VERCEL_ENV !== 'preview'

export default function robots(): MetadataRoute.Robots {
  // A preview deployment disallows everything. This is belt-and-braces
  // alongside the `noindex` header — robots.txt is advisory and does not
  // prevent indexing of a page that is linked from elsewhere, which is exactly
  // why the meta directive exists too.
  if (!IS_PRODUCTION) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/api/',
          // Search result pages are thin, infinitely variable, and would
          // dilute the index with near-duplicate content.
          '/search',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
