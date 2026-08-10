'use client'

/**
 * Root error boundary — replaces the entire document when the root layout
 * itself fails.
 *
 * Constraints that make this file unusual, and deliberately so:
 *
 *  • It must render its own `<html>` and `<body>`; the failing layout is gone.
 *  • It must not depend on the design system, fonts, providers, or any module
 *    that could plausibly be the cause of the failure. A root error boundary
 *    that imports the thing that crashed will crash too, and the user gets a
 *    blank page.
 *  • Styling is therefore inline and minimal. This is the one place in the
 *    codebase where that is correct.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §12.5 (graceful degradation)
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          padding: '2rem',
          // System stack only: a webfont may be exactly what failed to load.
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif',
          color: '#0E1215',
          background: '#F8F6F3',
        }}
      >
        <main style={{ maxWidth: '34rem' }}>
          <h1 style={{ fontSize: '1.5rem', lineHeight: 1.3, margin: '0 0 1rem' }}>
            This page could not be loaded.
          </h1>
          <p style={{ margin: '0 0 1rem', lineHeight: 1.6 }}>
            The problem has been recorded. Please try again shortly.
          </p>
          {error.digest !== undefined && (
            <p style={{ margin: '0 0 1.5rem', fontSize: '0.875rem' }}>
              Reference: <code>{error.digest}</code>
            </p>
          )}
          {/* The root layout has failed; the router cannot be trusted. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" style={{ color: '#6E5330' }}>
            Return to the home page
          </a>
        </main>
      </body>
    </html>
  )
}
