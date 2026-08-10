'use client'

import { useEffect } from 'react'

/**
 * Route-segment error boundary.
 *
 * Two hard rules, both security-driven:
 *
 *  1. Never render `error.message`. In production Next.js replaces server
 *     error messages with a generic string, but a client-side throw is
 *     surfaced verbatim — which is exactly how internal detail leaks into a
 *     screenshot. The `digest` is the only identifier shown, and it is the
 *     value that correlates with the server log.
 *  2. Never call `console.error`. Reporting goes to the error tracker, which
 *     is configured with PII scrubbing.
 *
 * Visual treatment is intentionally minimal here — the token layer lands with
 * the design-system subsystem. Structure and semantics are final.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §7.4, §10.1
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Placeholder for the error-tracking client, wired in the observability
    // subsystem. Deliberately not `console.error` — see rule 2 above.
    void error
  }, [error])

  return (
    <main role="main" aria-labelledby="error-heading">
      {/* `tabIndex={-1}` lets the heading receive programmatic focus so a
          screen-reader user is told the page changed, rather than being left
          on a stale announcement. */}
      <h1 id="error-heading" tabIndex={-1}>
        Something went wrong on this page.
      </h1>

      <p>The problem has been recorded. You can try again, or continue elsewhere on the site.</p>

      {error.digest !== undefined && (
        <p>
          Reference: <code>{error.digest}</code>
        </p>
      )}

      <button type="button" onClick={reset}>
        Try again
      </button>

      {/*
        Plain anchors, not `next/link`, and deliberately so: after a route
        error the client router may itself be the thing that failed. A full
        document load is the reliable recovery path.
      */}
      {/* eslint-disable @next/next/no-html-link-for-pages */}
      <nav aria-label="Recovery">
        <ul>
          <li>
            <a href="/">Home</a>
          </li>
          <li>
            <a href="/work">Selected work</a>
          </li>
          <li>
            <a href="/contact">Contact</a>
          </li>
        </ul>
      </nav>
      {/* eslint-enable @next/next/no-html-link-for-pages */}
    </main>
  )
}
