import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

/**
 * Unit test configuration.
 *
 * Scope is `src/**` only — pure logic with no I/O. Anything requiring a real
 * database belongs to the integration suite, which runs against a throwaway
 * branch database and has its own config. Keeping them separate is what keeps
 * this suite fast enough to run on save.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'],
    exclude: ['node_modules', '.next', 'tests/e2e/**', 'tests/integration/**'],
    // Runs before any test module is imported. `env.ts` validates at module
    // load, so arranging the environment inside a test would already be too
    // late — the throw happens during import resolution.
    setupFiles: ['tests/env-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/lib/**', 'src/server/**'],
      // Coverage percentage is not the goal — the seven governance tests
      // matter more than any ratio. These floors exist only to catch a suite
      // that has silently stopped running.
      thresholds: { lines: 70, functions: 70, branches: 65, statements: 70 },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // See tests/stubs/server-only.ts for why this is aliased rather than
      // resolving through the `react-server` condition.
      'server-only': fileURLToPath(new URL('./tests/stubs/server-only.ts', import.meta.url)),
    },
  },
})
