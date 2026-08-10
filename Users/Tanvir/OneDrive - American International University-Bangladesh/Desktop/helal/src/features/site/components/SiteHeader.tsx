import Link from 'next/link'

import { NavLink } from './NavLink'
import { ThemeToggle } from './ThemeToggle'

/**
 * Primary navigation.
 *
 * Six items maximum, matching the Phase 1 information architecture. A
 * mega-menu was rejected: it signals corporate bloat, not executive clarity.
 *
 * THE NAV NEVER HIDES ON SCROLL. Hiding it to "gain screen space" trades
 * utility for a trick — executives navigate by nav, and this audience is
 * time-poor and goal-directed rather than exploratory. (P2 §5.2)
 *
 * A navigation item does not exist until its page has content. Media and
 * Gallery are absent by design, not by oversight: an empty section behind a
 * nav link destroys the credibility the whole site exists to build.
 */

const NAV_ITEMS = [
  { label: 'Work', href: '/work' },
  { label: 'Career', href: '/career' },
  { label: 'Leadership', href: '/leadership' },
  { label: 'Expertise', href: '/expertise' },
  { label: 'About', href: '/about' },
] as const

export function SiteHeader() {
  return (
    <header className="site-header" data-register="record">
      <div className="site-header-inner container container-wide">
        <Link href="/" className="site-monogram" aria-label="Abu Helal Rashid Reza — home">
          <span aria-hidden="true">AHRR</span>
        </Link>

        <nav aria-label="Primary">
          <ul className="site-nav">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} label={item.label} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header-actions">
          <ThemeToggle />
          <Link href="/contact" className="button button-secondary button-compact">
            Contact
          </Link>
        </div>
      </div>
    </header>
  )
}
