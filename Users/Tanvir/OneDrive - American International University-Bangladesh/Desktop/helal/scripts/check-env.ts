/**
 * Validates environment configuration without booting the application.
 *
 * Runs as a CI gate before build and as the first step of local setup. Catching
 * a malformed connection string here costs seconds; catching it after a
 * successful build and a deploy costs an incident.
 *
 * Usage:  pnpm env:check
 */
import { parseServerEnv } from '../src/lib/env'

function main(): void {
  try {
    const env = parseServerEnv()

    console.log('✓ Environment configuration is valid')
    console.log(`  NODE_ENV  ${env.NODE_ENV}`)
    console.log(`  LOG_LEVEL ${env.LOG_LEVEL}`)

    // Report configuration that is valid but operationally wrong. These are
    // warnings rather than failures: they are correct in some environments.
    const warnings: string[] = []

    if (env.NODE_ENV === 'production') {
      if (!env.AUTH_URL.startsWith('https://')) {
        warnings.push('AUTH_URL is not HTTPS — session cookies will not be marked Secure.')
      }
      if (env.SENTRY_DSN === undefined) {
        warnings.push('SENTRY_DSN is unset — production errors will not be reported.')
      }
      if (env.LOG_LEVEL === 'debug') {
        warnings.push('LOG_LEVEL is "debug" in production — this is high-volume and costly.')
      }
    }

    // The pooled-vs-direct connection warning that stood here is gone with
    // Postgres. What replaces it is the mistake SQLite actually invites:
    // a database file living somewhere that does not survive a deployment.
    if (env.DATABASE_URL.includes('/tmp/') || env.DATABASE_URL.includes(':memory:')) {
      warnings.push(
        'DATABASE_URL points at temporary storage. Every enquiry and every content edit ' +
          'will be lost when the process restarts.',
      )
    }

    for (const warning of warnings) console.warn(`⚠ ${warning}`)

    process.exit(0)
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}

main()
