import { NextResponse, type NextRequest } from 'next/server'

/**
 * Edge middleware — the first and cheapest line of defence.
 *
 * Three responsibilities:
 *   1. Content-Security-Policy with a per-request nonce.
 *   2. Fail-closed gating of every `/admin` route.
 *   3. Serving stored 301s so a renamed project never 404s.
 *
 * DELIBERATE LIMITATION: this runs on the Edge runtime, which has no database
 * access. It therefore performs a *presence* check on the session cookie only.
 * Full validation — revoked, expired, role changed, account deactivated —
 * happens in `resolveSession` on the server. Middleware narrows the attack
 * surface; it is not the authorisation boundary, and must never be treated as
 * one. Anyone adding an admin route must still call `requireSession`.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §10.5, §4.3
 */

const SESSION_COOKIE = 'authjs.session-token'
const SECURE_SESSION_COOKIE = '__Secure-authjs.session-token'

/**
 * Admin paths reachable without a session.
 *
 * Exact matches and a prefix for the Auth.js callback routes. Kept as a
 * closed list rather than a broad pattern: a loose rule here would silently
 * expose a real admin route, and the failure would be invisible until someone
 * looked.
 */
const UNAUTHENTICATED_ADMIN_PATHS = new Set([
  '/admin/sign-in',
  '/admin/forgot-password',
  '/admin/reset-password',
])

function isUnauthenticatedAdminPath(pathname: string): boolean {
  return UNAUTHENTICATED_ADMIN_PATHS.has(pathname) || pathname.startsWith('/api/auth/')
}

/**
 * CSP.
 *
 * `strict-dynamic` with a nonce, rather than a host allowlist — allowlists are
 * routinely bypassable via JSONP endpoints and open redirects on allowed
 * origins. This policy is genuinely strict rather than nominally strict
 * *because* the architecture declined every third-party script: no tag
 * manager, no analytics vendor script, no map SDK, no font CDN. Most CSPs are
 * diluted to uselessness by exactly those.
 *
 * `frame-ancestors 'none'` supersedes X-Frame-Options and blocks clickjacking.
 * `object-src 'none'` removes the plugin surface entirely.
 */
function buildCsp(nonce: string, reportOnly: boolean): string {
  const directives = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    // `unsafe-inline` for styles is a deliberate, bounded concession: the
    // framework emits inline style attributes for image sizing and view
    // transitions. Style injection cannot exfiltrate data here because
    // `connect-src` and `img-src` are already constrained.
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https://res.cloudinary.com`,
    `media-src 'self' https://res.cloudinary.com`,
    `font-src 'self'`,
    `connect-src 'self'`,
    `frame-ancestors 'none'`,
    `frame-src 'none'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `manifest-src 'self'`,
    `upgrade-insecure-requests`,
  ]

  if (!reportOnly) directives.push(`require-trusted-types-for 'script'`)

  return directives.join('; ')
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl

  // Stored 301s are NOT resolved here. The Edge runtime cannot reach Postgres,
  // and shipping the redirect table into the edge bundle would couple deploys
  // to content edits. They are served from `not-found.tsx`, which performs the
  // lookup and issues the redirect — one extra hop on a path that should be
  // rare, in exchange for redirects that update the moment a slug changes.

  // --- 1. Admin gate --------------------------------------------------------
  //
  // The unauthenticated paths MUST be exempt. Without this, `/admin/sign-in`
  // matches `startsWith('/admin')`, has no session cookie, and is redirected to
  // itself — an infinite loop that locks everyone out of the CMS permanently.
  // These routes also live outside the guarded layout, for the same reason.
  if (pathname.startsWith('/admin') && !isUnauthenticatedAdminPath(pathname)) {
    const hasSession = request.cookies.has(SECURE_SESSION_COOKIE) || request.cookies.has(SESSION_COOKIE)

    if (!hasSession) {
      const signIn = new URL('/admin/sign-in', request.url)
      // `callbackUrl` is a path only — never a full URL from user input, which
      // would make this an open redirect.
      signIn.searchParams.set('callbackUrl', `${pathname}${search}`)
      return NextResponse.redirect(signIn)
    }
  }

  // --- 2. Headers -----------------------------------------------------------
  const nonce = crypto.randomUUID().replace(/-/g, '')
  const isDevelopment = process.env.NODE_ENV !== 'production'

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)

  // Server Components have no access to the current pathname. The admin shell
  // needs it for `aria-current` on the active navigation link, so it is passed
  // down as a request header rather than threaded through every page as a prop.
  requestHeaders.set('x-pathname', pathname)

  const response = NextResponse.next({ request: { headers: requestHeaders } })

  // Report-only first. Shipping a strict CSP straight to enforcement reliably
  // breaks something, and the failure mode is a blank page on a Friday.
  // Flip to the enforcing header only after the violation report is clean.
  response.headers.set(
    isDevelopment ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    buildCsp(nonce, isDevelopment),
  )

  // Admin responses must never be cached or indexed, at any layer, regardless
  // of what a route forgets to set.
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    response.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  }

  return response
}

export const config = {
  /**
   * Excludes static assets and image optimisation, which need neither a nonce
   * nor an auth check — running middleware on them would add latency to every
   * image on the site for no benefit.
   */
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|woff2)$).*)',
  ],
}
