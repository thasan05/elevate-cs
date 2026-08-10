import Link from 'next/link'

import { IDENTITY } from '@/lib/identity'

/**
 * Footer.
 *
 * Stays on the ink ground in BOTH colour schemes — it anchors the page like a
 * foundation, and it is the one element that never inverts. (P2 §5.12)
 *
 * The `Last updated` stamp is load-bearing rather than decorative: it signals
 * an actively maintained presence, and an abandoned-looking site suggests an
 * inactive career.
 *
 * NO RESIDENTIAL ADDRESS. The résumé's address is a private home; publishing
 * it is a personal-security matter, not a branding decision. City only, until
 * a professional address exists. (P2 §13.6)
 */

const NAVIGATE = [
  { label: 'Selected work', href: '/work' },
  { label: 'Career', href: '/career' },
  { label: 'Leadership', href: '/leadership' },
  { label: 'Expertise', href: '/expertise' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const

const MORE = [
  { label: 'Credentials', href: '/credentials' },
  { label: 'Sitemap', href: '/sitemap' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
] as const

export function SiteFooter({ lastUpdated }: { lastUpdated: Date }) {
  return (
    <footer className="site-footer" data-register="record">
      <div className="container container-wide">
        <div className="site-footer-grid">
          <div className="site-footer-identity">
            <p className="eyebrow">{IDENTITY.name}</p>
            <p className="body-small site-footer-position">
              {IDENTITY.discipline}. {IDENTITY.locality}, {IDENTITY.country}.
            </p>
          </div>

          <nav aria-labelledby="footer-navigate">
            <h2 id="footer-navigate" className="eyebrow">
              Navigate
            </h2>
            <ul className="site-footer-list">
              {NAVIGATE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-more">
            <h2 id="footer-more" className="eyebrow">
              More
            </h2>
            <ul className="site-footer-list">
              {MORE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="eyebrow">Professional</h2>
            <ul className="site-footer-list">
              <li>
                <a
                  href={IDENTITY.sameAs[0]}
                  rel="noopener noreferrer me"
                  target="_blank"
                >
                  LinkedIn
                  {/* The warning is in the accessible name, not only in an
                      icon. A new tab that opens unannounced disorients screen
                      reader and magnifier users. */}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
              {IDENTITY.memberOf.map((organisation) => (
                <li key={organisation.name} className="site-footer-static">
                  {organisation.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer-base">
          <p className="caption">
            © {String(lastUpdated.getUTCFullYear())} {IDENTITY.name}
          </p>
          <p className="caption">
            <span className="eyebrow">Last updated </span>
            <time dateTime={lastUpdated.toISOString()}>
              {lastUpdated.toISOString().slice(0, 10)}
            </time>
          </p>
        </div>
      </div>
    </footer>
  )
}
