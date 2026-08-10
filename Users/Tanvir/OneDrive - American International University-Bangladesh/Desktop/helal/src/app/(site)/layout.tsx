import type { ReactNode } from 'react'

import { SiteFooter } from '@/features/site/components/SiteFooter'
import { SiteHeader } from '@/features/site/components/SiteHeader'

import './site.css'

/**
 * Public site shell.
 *
 * Server Component. The header and footer ship ZERO client JavaScript — the
 * only interactive element is the theme toggle, and it is an island.
 *
 * That is not minimalism for its own sake: Phase 2 sets a 120 KB initial-JS
 * budget for public routes, on the reasoning that a slow site directly
 * contradicts the precision the design claims, and this audience is on
 * mid-range Android over 4G.
 *
 * ── NO DYNAMIC APIs HERE, DELIBERATELY ───────────────────────────────────
 * This layout must NOT call `headers()`, `cookies()` or `searchParams`. Any
 * of them opts every public route out of static generation, and static-first
 * rendering is what makes the LCP budget achievable at all.
 *
 * An earlier version read the pathname from a request header for the nav's
 * active state; the build output exposed it, with `/` marked `ƒ (Dynamic)`.
 * The active state now lives in a tiny client component instead.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* First tab stop on every page. */}
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader />

      {/* `tabIndex={-1}` so the skip link actually moves focus here rather
          than merely scrolling. */}
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <SiteFooter lastUpdated={new Date()} />
    </>
  )
}
