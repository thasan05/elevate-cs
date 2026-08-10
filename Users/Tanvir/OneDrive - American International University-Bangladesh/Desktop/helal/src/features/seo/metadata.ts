import type { Metadata } from 'next'

import { clientEnv } from '@/lib/env'

import { DEFAULT_TITLE, IDENTITY, TITLE_TEMPLATE } from '@/lib/identity'

/**
 * Metadata factory.
 *
 * Every route builds its metadata here rather than hand-authoring an object.
 * Hand-maintained metadata drifts from the visible content within months, and
 * on 55 routes the drift is guaranteed.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §8.2
 */

const SITE_URL = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')

/**
 * Only a production HTTPS origin is indexable.
 *
 * Preview deployments emit `noindex` GLOBALLY. A leaked, indexed preview is a
 * real and common SEO incident: duplicate content competing with production,
 * and draft copy visible in search results. Failing closed here means a new
 * environment is non-indexable until someone deliberately makes it otherwise.
 */
const IS_INDEXABLE = SITE_URL.startsWith('https://') && process.env.VERCEL_ENV !== 'preview'

export interface PageMetadataInput {
  /** Without the site-name suffix — the template appends it. */
  title: string
  /** 140–160 characters, authored. Never a truncated first paragraph. */
  description: string
  /** Path only, e.g. `/work/bns-sher-e-bangla`. */
  path: string
  image?: { url: string; alt: string; width?: number; height?: number }
  type?: 'website' | 'article' | 'profile'
  publishedTime?: Date
  modifiedTime?: Date
  /** Set for search, admin and anything that must not be indexed. */
  noindex?: boolean
  locale?: 'en' | 'bn'
}

export function buildMetadata(input: PageMetadataInput): Metadata {
  const canonical = `${SITE_URL}${normalisePath(input.path)}`
  const indexable = IS_INDEXABLE && input.noindex !== true

  const image = input.image ?? {
    url: `${SITE_URL}/opengraph-image`,
    alt: `${IDENTITY.name} — ${IDENTITY.discipline}`,
    width: 1200,
    height: 630,
  }

  return {
    title: input.title,
    description: input.description,

    // Self-referential canonical on every page. Filtered index URLs override
    // this to point at the unfiltered index — shareable for humans,
    // non-duplicating for crawlers. (§8.2)
    alternates: { canonical },

    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } }
      : { index: false, follow: false, nocache: true },

    openGraph: {
      type: input.type ?? 'website',
      url: canonical,
      // Social cards carry name AND discipline AND role. Never the bare name —
      // a card reading only "Abu Helal Rashid Reza" is the ambiguous form.
      siteName: `${IDENTITY.name} — ${IDENTITY.discipline}`,
      title: input.title,
      description: input.description,
      locale: input.locale === 'bn' ? 'bn_BD' : 'en_GB',
      images: [image],
      ...(input.publishedTime === undefined ? {} : { publishedTime: input.publishedTime.toISOString() }),
      ...(input.modifiedTime === undefined ? {} : { modifiedTime: input.modifiedTime.toISOString() }),
    },

    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image.url],
    },

    // No `keywords`: ignored by every major engine since roughly 2009, and its
    // presence signals an SEO approach that has not been updated since then.
  }
}

/** Root layout metadata. Exported separately because it carries the template. */
export function buildRootMetadata(): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: DEFAULT_TITLE, template: TITLE_TEMPLATE },
    description: `${IDENTITY.name} is a ${IDENTITY.discipline.toLowerCase()} based in ${IDENTITY.locality}, ${IDENTITY.country}, delivering defence, government, commercial and residential projects.`,
    applicationName: IDENTITY.name,
    authors: [{ name: IDENTITY.name }],
    creator: IDENTITY.name,
    formatDetection: {
      // Prevents Safari from auto-linking numbers in project text — a "160
      // katha" or a year would otherwise render as a tappable phone number.
      telephone: false,
      address: false,
      date: false,
    },
    robots: IS_INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
  }
}

function normalisePath(path: string): string {
  if (path === '/' || path === '') return '/'
  const withLeading = path.startsWith('/') ? path : `/${path}`
  // Trailing slashes are stripped consistently. Serving both `/work` and
  // `/work/` as distinct indexable URLs is duplicate content.
  return withLeading.replace(/\/+$/, '')
}

/**
 * Truncates a description to the useful display length WITHOUT cutting a word.
 *
 * A fallback only. Authored descriptions are always better, and the CMS
 * surfaces a character count for that reason. This exists so an un-authored
 * page still has something coherent rather than a mid-word cut.
 */
export function summarise(text: string, maxLength = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean

  const cut = clean.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, '')}…`
}
