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
  return (
    UNAUTHENTICATED_ADMIN_PATHS.has(pathname) ||
    // Prefixed rather than exact: the token is in the path. Somebody setting
    // a password by definition has no session, so requiring one here would
    // redirect them to the sign-in page they cannot yet use.
    pathname.startsWith('/admin/set-password/') ||
    pathname.startsWith('/api/auth/')
  )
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
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THE SCRIPT DIRECTIVE DIFFERS BY SURFACE
 *
 * A nonce is generated per request. A statically prerendered page is generated
 * ONCE, at build time, and served byte-identical to everyone — so there is no
 * request whose nonce could appear in that HTML. Requiring one there does not
 * make the page stricter; it makes the page BROKEN.
 *
 * That is not a theory. Shipped, it blocked every inline bootstrap script on
 * every public page in production: React never hydrated, and the entire site
 * ran with no JavaScript at all. Development never revealed it, because
 * development sends the policy report-only. The pages still rendered and still
 * read correctly, which is exactly why it survived review — they were simply
 * inert.
 *
 * Two ways out, and one of them is wrong:
 *
 *   • Render everything dynamically so every page can carry a nonce. This
 *     surrenders the static-first strategy the whole performance argument
 *     rests on, for an audience largely on mobile connections in Bangladesh.
 *     Rejected.
 *
 *   • Apply the nonce policy only where rendering is already dynamic — the
 *     admin and the API — and give the public pages a policy that a static
 *     document can actually satisfy.
 *
 * So the admin, which holds the sessions and the enquiry data and is dynamic
 * anyway, keeps the strongest policy available. The public pages accept
 * `'unsafe-inline'` for scripts, and that is a real weakening stated plainly
 * rather than hidden: it is defensible here because nothing on the public site
 * renders user-supplied HTML. Every value comes from the database as text
 * through React, which escapes it; there is no comment system, no rich-text
 * field rendered raw, and enquiry content is never shown publicly. Every other
 * directive stays identical on both surfaces.
 * ══════════════════════════════════════════════════════════════════════════
 */
function buildCsp(nonce: string | null, reportOnly: boolean): string {
  const scriptSrc =
    nonce === null
      ? `script-src 'self' 'unsafe-inline'`
      : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`

  const directives = [
    `default-src 'self'`,
    scriptSrc,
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

      const redirectResponse = NextResponse.redirect(signIn)

      /*
       * ── THIS REDIRECT MUST NOT BE CACHED ANYWHERE ────────────────────────
       * The `no-store` block further down runs only on the pass-through
       * response; this branch returns before reaching it, so "redirect an
       * anonymous visitor to sign-in" was a cacheable answer to an admin URL.
       *
       * Observed: the pre-sign-in redirect for `/admin/enquiries` was replayed
       * AFTER a successful sign-in, and the router then refetched the same
       * entry endlessly — the admin was reachable only by force-reloading.
       * The response even carried the stale `callbackUrl` from the first
       * anonymous request, which is what identified it.
       *
       * A cached "you are not signed in" is wrong the instant the user signs
       * in, and on a shared cache it is worse than wrong.
       */
      redirectResponse.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate')
      redirectResponse.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')

      return redirectResponse
    }
  }

  // --- 2. Headers -----------------------------------------------------------
  const isDevelopment = process.env.NODE_ENV !== 'production'

  // Only the surfaces that are already rendered per request can carry a nonce.
  // See the header comment on `buildCsp` for why applying one everywhere broke
  // every public page in production.
  const usesNonce = pathname.startsWith('/admin') || pathname.startsWith('/api')
  const nonce = usesNonce ? crypto.randomUUID().replace(/-/g, '') : null

  const requestHeaders = new Headers(request.headers)
  if (nonce !== null) requestHeaders.set('x-nonce', nonce)

  // Server Components have no access to the current pathname. The admin shell
  // needs it for `aria-current` on the active navigation link, so it is passed
  // down as a request header rather than threaded through every page as a prop.
  requestHeaders.set('x-pathname', pathname)

  const csp = buildCsp(nonce, isDevelopment)

  /*
   * ── THE CSP GOES ON THE REQUEST TOO, AND THAT IS NOT REDUNDANT ─────────
   * Next.js does not read `x-nonce`. It looks for a `Content-Security-Policy`
   * header on the INCOMING request, parses `nonce-…` out of it, and stamps
   * that nonce onto every framework `<script>` tag it emits.
   *
   * Set only on the response, as it was, the nonce in the policy matched
   * nothing in the document and every script carrying it was blocked. Both
   * halves of this were wrong at once, and both had to be fixed to get a
   * working page: the nonce has to reach Next, and it must only be demanded
   * where a per-request nonce can exist at all.
   */
  if (nonce !== null) requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })

  // Report-only in development so a violation surfaces in the console without
  // breaking the overlay and fast refresh, both of which need inline scripts
  // that do not exist in a production build.
  response.headers.set(
    isDevelopment ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    csp,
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
