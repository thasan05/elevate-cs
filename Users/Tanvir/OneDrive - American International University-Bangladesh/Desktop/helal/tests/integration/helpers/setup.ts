/**
 * Integration-suite setup.
 *
 * REFACTORED: this file previously refused to run the whole suite unless a
 * database was configured and `ALLOW_DESTRUCTIVE_TESTS` was set. That was the
 * wrong factoring — it guarded the *suite* rather than the *dangerous
 * operation*, so a test needing only `sharp` (the media pipeline suite, which
 * touches no database at all) could not run without provisioning Postgres.
 *
 * The destructive guard now lives in `resetDatabase`, which is the function
 * that actually truncates. Tests that never call it never need to opt in.
 *
 * What remains here is the check that must run before ANY test touches a
 * connection string: refuse outright if it points somewhere that looks live.
 */

const url = process.env.DATABASE_URL

const FORBIDDEN_MARKERS = ['prod', 'production', 'live', 'main.', 'primary']

if (url !== undefined && url !== '') {
  const lower = url.toLowerCase()

  for (const marker of FORBIDDEN_MARKERS) {
    if (lower.includes(marker)) {
      throw new Error(
        `Refusing to run: DATABASE_URL contains "${marker}".\n` +
          'The integration suite can truncate every table. Point it at a disposable branch.',
      )
    }
  }
}

// `process.env.NODE_ENV` is typed readonly by @types/node. The assignment is
// legitimate at runtime — this is a test bootstrap, before anything reads it —
// so the cast is the honest way to express "I know, and I mean it".
;(process.env as Record<string, string>).NODE_ENV = 'test'
