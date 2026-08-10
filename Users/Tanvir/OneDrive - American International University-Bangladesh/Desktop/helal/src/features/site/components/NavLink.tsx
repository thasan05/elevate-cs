'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Route } from 'next'

/**
 * Navigation link with an active state.
 *
 * ── WHY THIS IS A CLIENT COMPONENT ───────────────────────────────────────
 * The obvious implementation reads the pathname from a request header in the
 * layout. That works, and it silently opts EVERY public route out of static
 * generation — `headers()` is a dynamic API, so the whole route group becomes
 * server-rendered on demand.
 *
 * The build output made it visible: `/` was marked `ƒ (Dynamic)` rather than
 * `○ (Static)`. Static-first rendering is the entire reason the LCP budget is
 * achievable (P2 §9.2) — a pre-rendered page served from the edge is an
 * order of magnitude faster than one that hits a function on every request,
 * and it is what lets the site survive a press-coverage spike at no cost.
 *
 * Trading a few kilobytes of client JavaScript for static generation across
 * every public page is not a close call.
 *
 * `usePathname` does not suspend and needs no data, so this is one of the
 * cheapest possible client components.
 */
export function NavLink({ href, label }: { href: Route; label: string }) {
  const pathname = usePathname()
  const isCurrent = pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      className="site-nav-link"
      // Carries the meaning for assistive technology. The brass rule is a
      // visual echo of this, never the only signal. (WCAG 1.4.1)
      aria-current={isCurrent ? 'page' : undefined}
    >
      {label}
    </Link>
  )
}
