import { execSync } from 'node:child_process'

/**
 * Playwright global setup.
 *
 * Runs `tests/e2e/provision.ts` in its own Node process with
 * `--conditions=react-server`, because the modules that create an account are
 * marked `server-only` and that package's default entry throws when it is
 * loaded outside a React Server Component build.
 *
 * A subprocess rather than an import: the condition has to be set before Node
 * resolves anything, and Playwright's runner has already started by the time
 * this file executes.
 */
export default function globalSetup(): void {
  // A fixed command string via `execSync` rather than `execFileSync` with
  // `shell: true`. The latter concatenates arguments without escaping them,
  // which Node deprecated for exactly the reason it sounds like. Nothing here
  // is interpolated, so a literal string is both safe and warning-free.
  execSync(
    'pnpm exec tsx --conditions=react-server --env-file-if-exists=.env.local tests/e2e/provision.ts',
    { stdio: 'inherit' },
  )
}
