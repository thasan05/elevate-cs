import { z } from 'zod'

/**
 * Environment configuration — validated once, at process boot.
 *
 * WHY THIS FILE EXISTS
 * A missing or malformed environment variable must fail loudly at startup,
 * not surface at 2am as `Cannot read property of undefined` three layers deep
 * inside a payment-adjacent code path. Every consumer imports typed values
 * from here; `process.env` is banned everywhere else by lint rule
 * (eslint.config.mjs, `no-restricted-globals`).
 *
 * SERVER / CLIENT SPLIT
 * `serverEnv` is guarded by `server-only` at its import site
 * (@/lib/env.server). Anything in `clientEnv` is compiled into the browser
 * bundle and is therefore public by definition — never place a secret there,
 * regardless of how the variable is named.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §10.6, §10.8
 */

// ---------------------------------------------------------------------------
// Reusable primitives
// ---------------------------------------------------------------------------

/** Rejects the placeholder values that get copied out of `.env.example`. */
const secret = (minLength = 32) =>
  z
    .string()
    .min(minLength, `must be at least ${String(minLength)} characters`)
    .refine((v) => !/^(changeme|placeholder|xxx|todo|your[-_])/i.test(v), {
      message: 'looks like an unreplaced placeholder from .env.example',
    })

/**
 * A SQLite database location.
 *
 * Not `z.string().url()` — `file:../data/site.db` is a valid Prisma datasource
 * but not a URL the WHATWG parser accepts, and validating it as one rejected
 * every legitimate value.
 *
 * The `file:` prefix is required rather than optional. A bare path silently
 * becomes a relative file wherever the process happens to start, which on a
 * scheduled task or a service is rarely where anyone expects — and the failure
 * is an empty database rather than an error.
 */
const databaseUrl = z
  .string()
  .min(1)
  .refine(
    (v) =>
      v.startsWith('file:') ||
      v.startsWith('libsql://') ||
      v.startsWith('https://') ||
      v.startsWith('wss://'),
    {
      message:
        'must be file:../data/site.db for a local database, or a libsql:// URL for hosted Turso',
    },
  )

/**
 * An RFC 5322 "mailbox": either a bare address, or a display name followed by
 * an angle-bracketed address.
 *
 * `z.string().email()` rejects the second form — and the second form is the one
 * that matters, because it is what makes the acknowledgement arrive as
 * "Abu Helal Rashid Reza" rather than as a raw address. That acknowledgement
 * is the first thing a Ministry official receives from him.
 *
 * Caught by running `env:check` against a realistic value; the original schema
 * would have forced the sender into the anonymous form.
 */
const mailbox = z.string().refine(
  (value) => {
    const angled = /^[^<>]*<([^<>@\s]+@[^<>@\s]+\.[^<>@\s]+)>$/.exec(value.trim())
    const address = angled?.[1] ?? value.trim()
    return z.string().email().safeParse(address).success
  },
  { message: 'must be an email address, optionally as "Name <address@example.com>"' },
)

const booleanish = z.enum(['true', 'false', '1', '0']).transform((v) => v === 'true' || v === '1')

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const serverSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  /* Database ------------------------------------------------------------- */
  //
  // Either a local file or hosted libSQL.
  //
  // A `file:` path is relative to the `prisma/` directory, which is where
  // Prisma resolves it from — not from the project root. So
  // `file:../data/site.db` means `data/site.db`.
  //
  // Anything on a serverless platform must be the hosted form: Vercel's
  // filesystem is read-only apart from `/tmp`, and its instances are
  // short-lived, so a file database there loses every write.
  DATABASE_URL: databaseUrl,

  /*
   * Required with a hosted URL, absent with a file.
   *
   * Cross-checked below rather than merely marked optional. A remote URL with
   * no token connects and then fails at the FIRST QUERY — in a serverless
   * deployment that means the build succeeds, the pages render, and every read
   * returns 500, which reads as a code defect rather than a missing variable.
   * Failing at startup with the variable named is worth the extra rule.
   */
  DATABASE_AUTH_TOKEN: z.string().min(1).optional(),

  /* Authentication -------------------------------------------------------- */
  AUTH_SECRET: secret(32),
  AUTH_URL: z.string().url(),
  // Rotating this invalidates every outstanding password-reset and
  // email-verification token. That is the intended emergency behaviour.
  AUTH_TOKEN_PEPPER: secret(32),

  /* Rate limiting (Upstash Redis) ----------------------------------------- */
  // Serverless instances share no memory, so rate-limit counters must be
  // external or the protection is theatre. (§4.8)
  UPSTASH_REDIS_REST_URL: z.string().url(),
  UPSTASH_REDIS_REST_TOKEN: secret(16),

  /* Media (Cloudinary) ---------------------------------------------------- */
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: secret(16),

  /* Email (Resend) -------------------------------------------------------- */
  RESEND_API_KEY: secret(16),
  // Dedicated sending subdomain, so a deliverability incident cannot damage
  // the primary domain's reputation. (§1.9)
  EMAIL_FROM: mailbox,
  EMAIL_ENQUIRY_RECIPIENT: z.string().email(),
  RESEND_WEBHOOK_SECRET: secret(16),

  /* Internal webhooks ----------------------------------------------------- */
  REVALIDATE_SECRET: secret(32),
  // Bearer token for the scheduled-job endpoint. Distinct from
  // REVALIDATE_SECRET so that compromising one does not grant the other —
  // cache purging and running arbitrary maintenance jobs are different
  // privileges.
  CRON_SECRET: secret(32),

  /* Privacy --------------------------------------------------------------- */
  // Enquiry IP addresses are stored salted-and-hashed: sufficient for abuse
  // investigation, insufficient for tracking. (§3.3, §10.10)
  IP_HASH_SALT: secret(32),

  /* Observability --------------------------------------------------------- */
  SENTRY_DSN: z.string().url().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
})
  /*
   * A hosted database needs its token, and a local file must not have one.
   *
   * Checked here rather than left to the connection because the failure is
   * otherwise invisible until the first query — on a serverless deployment
   * that means a green build, rendered pages, and every read returning 500.
   *
   * The reverse is flagged too: a token beside a `file:` URL means somebody
   * changed the URL back and left the token behind, and the next person will
   * reasonably believe they are looking at the hosted database.
   */
  .refine(
    (env) => !env.DATABASE_URL.startsWith('file:') || env.DATABASE_AUTH_TOKEN === undefined,
    {
      path: ['DATABASE_AUTH_TOKEN'],
      message:
        'set alongside a local file: database. Remove it, or point DATABASE_URL at the hosted one.',
    },
  )
  .refine(
    (env) => env.DATABASE_URL.startsWith('file:') || env.DATABASE_AUTH_TOKEN !== undefined,
    {
      path: ['DATABASE_AUTH_TOKEN'],
      message: 'is required with a hosted libsql:// database. Get it from the Turso dashboard.',
    },
  )

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url(),
  NEXT_PUBLIC_ANALYTICS_DOMAIN: z.string().min(1).optional(),
  NEXT_PUBLIC_ENABLE_ANALYTICS: booleanish.default('false'),
})

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

export type ServerEnv = z.infer<typeof serverSchema>
export type ClientEnv = z.infer<typeof clientSchema>

class EnvironmentError extends Error {
  override readonly name = 'EnvironmentError'
}

/**
 * Formats every failure at once. Reporting one missing variable per run is a
 * genuinely hostile developer experience during first-time setup.
 */
function formatIssues(scope: string, error: z.ZodError): string {
  const lines = error.issues.map((issue) => {
    const key = issue.path.join('.') || '(root)'
    return `  • ${key}: ${issue.message}`
  })
  return [
    `Invalid ${scope} environment configuration:`,
    ...lines,
    '',
    'Copy .env.example to .env.local and fill in the values.',
    'Generate secrets with:  openssl rand -base64 48',
  ].join('\n')
}

function parse<T extends z.ZodTypeAny>(schema: T, source: unknown, scope: string): z.infer<T> {
  const result = schema.safeParse(source)
  if (!result.success) {
    throw new EnvironmentError(formatIssues(scope, result.error))
  }
  return result.data as z.infer<T>
}

/**
 * `NEXT_PUBLIC_*` values must be referenced statically so the bundler can
 * inline them. Destructuring `process.env` would produce `undefined` in the
 * browser — a subtle failure that only appears in a production build.
 */
const rawClientEnv = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_ANALYTICS_DOMAIN: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
  NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS,
}

/** Public configuration. Safe to import from client components. */
export const clientEnv: ClientEnv = parse(clientSchema, rawClientEnv, 'client')

/**
 * Parses the server environment.
 *
 * Not exported directly — consumers must import from `@/lib/env.server`,
 * which carries the `server-only` guard. Keeping the parse function here
 * lets `scripts/check-env.ts` validate configuration in CI without pulling
 * in the server-only marker.
 */
export function parseServerEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  return parse(serverSchema, source, 'server')
}
