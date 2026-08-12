/**
 * Shared test-environment bootstrap. Loaded by BOTH vitest configs.
 *
 * Runs before any test module is imported, which matters because `env.ts`
 * validates at module load — the failure would otherwise happen during import
 * resolution, before a test could arrange anything.
 *
 * These values are deliberately obvious placeholders. Nothing in the unit
 * suite reaches a network or a database; anything that would is an integration
 * test by definition and belongs in the other config.
 */

const TEST_ENV: Record<string, string> = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'error',

  NEXT_PUBLIC_SITE_URL: 'https://test.example.com',
  NEXT_PUBLIC_ENABLE_ANALYTICS: 'false',

  // Never opened by the unit suite — nothing in it reaches a database. The
  // value exists only because `env.ts` validates at module load.
  DATABASE_URL: 'file:../data/unit-test-placeholder.db',

  // Long enough to satisfy the schema's minimum-length checks, and prefixed so
  // they can never be mistaken for a real secret in a log or a screenshot.
  AUTH_SECRET: 'unit-test-auth-secret-value-at-least-32-chars',
  AUTH_URL: 'https://test.example.com',
  AUTH_TOKEN_PEPPER: 'unit-test-token-pepper-at-least-32-characters',
  IP_HASH_SALT: 'unit-test-ip-hash-salt-at-least-32-characters',
  REVALIDATE_SECRET: 'unit-test-revalidate-secret-at-least-32-chars',
  CRON_SECRET: 'unit-test-cron-secret-value-at-least-32-chars',

  UPSTASH_REDIS_REST_URL: 'https://localhost:8079',
  UPSTASH_REDIS_REST_TOKEN: 'unit-test-redis-token',

  CLOUDINARY_CLOUD_NAME: 'test',
  CLOUDINARY_API_KEY: 'test',
  CLOUDINARY_API_SECRET: 'unit-test-cloudinary-secret',

  RESEND_API_KEY: 'unit-test-resend-api-key',
  EMAIL_FROM: 'no-reply@test.example.com',
  EMAIL_ENQUIRY_RECIPIENT: 'enquiries@test.example.com',
  RESEND_WEBHOOK_SECRET: 'unit-test-resend-webhook-secret',
}

for (const [key, value] of Object.entries(TEST_ENV)) {
  // `??=` so a value supplied by CI or by a developer's shell always wins.
  process.env[key] ??= value
}
