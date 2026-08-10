import Link from 'next/link'

/**
 * 404 — "Sheet not found".
 *
 * This page WILL be seen: stale links from old PDFs, mistyped URLs, changed
 * project slugs. It is treated as a designed page rather than an accident.
 *
 * The headline uses the drawing-set vocabulary — "sheet", not "page" — which
 * is on-brand without being cute. No joke, no illustration, no oversized 404
 * graphic, no apology. Composed, useful, brief.
 */
export default function NotFound() {
  return (
    <main id="main-content" className="band band-chapter field-drawing" data-register="record">
      <div className="container container-text" style={{ textAlign: 'center' }}>
        <p className="eyebrow">Error 404</p>
        <h1 className="display-1" style={{ marginTop: 'var(--space-3)' }}>
          This sheet doesn&rsquo;t exist.
        </h1>
        <p className="body-lead" style={{ marginTop: 'var(--space-4)', color: 'var(--text-secondary)' }}>
          The page may have moved, or the link may be incomplete.
        </p>

        <nav
          aria-label="Recovery"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            justifyContent: 'center',
            marginTop: 'var(--space-8)',
          }}
        >
          <Link href="/work" className="link-forward">Selected work</Link>
          <Link href="/career" className="link-forward">Career</Link>
          <Link href="/expertise" className="link-forward">Expertise</Link>
          <Link href="/contact" className="link-forward">Contact</Link>
        </nav>
      </div>
    </main>
  )
}
