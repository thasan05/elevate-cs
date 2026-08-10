import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from 'next/font/google'
import type { ReactNode } from 'react'

import { buildRootMetadata } from '@/features/seo/metadata'

import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/layout.css'

/**
 * Root layout.
 *
 * ── FONTS ────────────────────────────────────────────────────────────────
 * `next/font/google` downloads these at BUILD time and serves them from our
 * own origin. There is no runtime request to Google, which is what satisfies
 * the privacy requirement (P2 §9.10) — a site read by defence-adjacent
 * officials must not leak referrer data to a third party, and it also removes
 * an origin from the Content-Security-Policy.
 *
 * Three voices, each with a job (P2 §3.1):
 *   Newsreader     — display serif. Institutional memory: statutes, deeds,
 *                    drawing-set title blocks. Signals "this predates the
 *                    internet and will outlast it".
 *   IBM Plex Sans  — text. Designed as the typeface of an engineering
 *                    institution; its provenance genuinely reinforces the
 *                    brand, and it is not the default of every startup.
 *   IBM Plex Mono  — measurement. Same skeleton as the text face, tabular by
 *                    design. Makes numbers read as MEASURED, not marketed.
 *
 * `display: swap` with the framework's automatic metric-matched fallback
 * keeps the swap near-zero-shift. Target CLS < 0.02 (P2 §9.11).
 */

const displaySerif = Newsreader({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  style: ['normal', 'italic'],
  // Variable weight, NOT a static list. `axes` and an explicit `weight` array
  // are mutually exclusive — an array pins the font to static instances, which
  // would discard the `opsz` axis entirely.
  //
  // Optical sizing is the reason this face was chosen over a static serif: it
  // tightens at 104px and opens at 17px, which is what lets one family carry
  // both the hero and the pull quotes.
  axes: ['opsz'],
})

const textSans = IBM_Plex_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-text',
  weight: ['400', '500', '600'],
})

const technicalMono = IBM_Plex_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400', '500'],
})

export const metadata: Metadata = buildRootMetadata()

export const viewport: Viewport = {
  // No `maximumScale`, no `userScalable: false`. Both break pinch zoom, which
  // is a WCAG 1.4.4 failure and a genuine barrier for an audience skewing 45+.
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displaySerif.variable} ${textSans.variable} ${technicalMono.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  )
}
