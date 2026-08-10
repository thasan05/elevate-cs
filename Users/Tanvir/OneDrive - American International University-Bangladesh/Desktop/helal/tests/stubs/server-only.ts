/**
 * `server-only` stub for the test runner.
 *
 * The real package throws on import unless the bundler resolves it through the
 * `react-server` export condition. That guard is exactly what we want in a
 * build — a tripwire that fails loudly if a server module is ever pulled into
 * a client bundle — but under Vitest it makes every server module untestable.
 *
 * Aliasing it here is narrower than enabling the `react-server` condition
 * globally, which would also change how React itself resolves and is a much
 * larger behavioural change than this problem warrants.
 *
 * The production guarantee is unaffected: this alias exists only in
 * vitest.config.ts and vitest.integration.config.ts.
 */
export {}
