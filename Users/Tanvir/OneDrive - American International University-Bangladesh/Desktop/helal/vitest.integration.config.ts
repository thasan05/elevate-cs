import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

/**
 * Integration test configuration.
 *
 * Runs against a REAL Postgres branch database. The governance constraints
 * cannot be unit-tested: mocking the database would mock the thing under test.
 *
 * Requires DATABASE_URL to point at a throwaway branch. `resetDatabase`
 * truncates every table between tests, so pointing this at production would be
 * catastrophic — hence the guard in `setup.ts`.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    // Order matters: the environment must exist before the guard file — and
    // before any test module — is imported. `env.ts` validates at module load.
    setupFiles: ['tests/env-setup.ts', 'tests/integration/helpers/setup.ts'],
    // Truncation between tests makes parallel files unsafe against one
    // database. Serial execution is the correct trade at this suite size.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // See tests/stubs/server-only.ts for why this is aliased rather than
      // resolving through the `react-server` condition.
      'server-only': fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url)),
      // `unstable_cache` needs Next's per-request context, which a bare Vitest
      // process does not provide. See tests/stubs/next-cache.ts.
      'next/cache': fileURLToPath(new URL('./tests/stubs/next-cache.ts', import.meta.url)),
    },
  },
})
