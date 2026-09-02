import type { NextConfig } from 'next'

/**
 * Security headers.
 *
 * CSP is deliberately absent from this static list — it requires a per-request
 * nonce and is therefore emitted from middleware. Shipping a strict CSP
 * straight to enforcement reliably breaks something; it runs in report-only
 * mode first. (04-TECHNICAL-ARCHITECTURE.md §10.5)
 */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Privacy control, not merely hygiene: prevents full-URL leakage to any
  // external destination. The audience includes defence-adjacent officials.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-site' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  /*
   * Left for Node to require at runtime instead of being bundled.
   *
   * `@libsql/client` reaches the hosted database over HTTP, but its Node entry
   * also pulls in the native `libsql` package for local-file support. That
   * package requires its platform binary dynamically, so webpack tries to
   * resolve the whole directory and fails on the LICENSE and README inside it:
   *
   *   Module parse failed: Unexpected token (1:4)
   *   > MIT License
   *
   * Which reads as a syntax error in a text file and says nothing about the
   * cause. Marking these external is the documented answer for a package with
   * native or dynamic requires, and costs nothing: they are server-only and
   * never belonged in a client bundle.
   */
  serverExternalPackages: ['@prisma/adapter-libsql', '@libsql/client', 'libsql'],

  // A build must never ship with type or lint errors suppressed. These two
  // flags exist only to be explicitly set to `false`, because the defaults
  // are easy to loosen under deadline pressure and hard to notice afterwards.
  typescript: { ignoreBuildErrors: false },
  eslint: { ignoreDuringBuilds: false },

  images: {
    // Six widths, matching the responsive image specification in the design
    // system. (02-DESIGN-SYSTEM.md §6.5)
    deviceSizes: [480, 768, 1024, 1440, 1920, 2560],
    imageSizes: [64, 96, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' }],
    // One year. Media is content-addressed by Cloudinary version, so a changed
    // asset produces a changed URL — there is nothing to invalidate.
    minimumCacheTTL: 31_536_000,
    dangerouslyAllowSVG: false,
  },

  // Graduated out of `experimental` in Next 15. Typed hrefs catch a broken
  // internal link at compile time rather than as a 404 someone reports later.
  typedRoutes: true,

  // A stray lockfile in the user's home directory makes Next infer the wrong
  // workspace root, which silently changes file tracing for the deployment
  // bundle. Pinning it is cheap insurance.
  outputFileTracingRoot: import.meta.dirname,

  // Next's config contract requires a Promise-returning `headers()`; there is
  // nothing to await inside it.
  // eslint-disable-next-line @typescript-eslint/require-await
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // The admin surface must never be cached at any layer, and must never
      // be indexed even if a robots.txt is misconfigured.
      {
        source: '/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0, must-revalidate' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },
}

export default nextConfig
