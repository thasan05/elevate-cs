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

/** Names that must never be truncated. Kept, but no longer the whole defence. */
const FORBIDDEN_MARKERS = ['prod', 'production', 'live', 'main.', 'primary']

/**
 * ── DENY BY DEFAULT, NOT DENY BY BLOCKLIST ───────────────────────────────
 * The blocklist above used to be the entire check. It answers "is this
 * obviously production?", which is the wrong question — the database that
 * actually got truncated was `ahrr_dev`, and it matched nothing on the list.
 * Twenty-eight seeded projects and the Owner account went in one command, with
 * no warning, because the name was merely unremarkable.
 *
 * So the rule is inverted: the database must SAY it is for tests. Everything
 * else is refused, including names nobody thought of when writing this.
 *
 * `ALLOW_ANY_TEST_DATABASE=1` overrides it, for a genuinely disposable branch
 * whose name is not the developer's to choose — a preview branch on a managed
 * provider, say. Opting in stays a deliberate act with a name that says so.
 */
const TEST_DATABASE_MARKERS = ['test', '_ci', 'shadow', 'ephemeral']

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

  const looksLikeTestDatabase = TEST_DATABASE_MARKERS.some((marker) => lower.includes(marker))

  if (!looksLikeTestDatabase && process.env.ALLOW_ANY_TEST_DATABASE !== '1') {
    throw new Error(
      [
        'Refusing to run: DATABASE_URL does not name a test database.',
        '',
        'This suite TRUNCATES EVERY TABLE between tests. Pointed at a development',
        'database it destroys the seed data and any local accounts.',
        '',
        'Create one and point the suite at it:',
        '  createdb ahrr_test',
        '  DATABASE_URL=postgresql://…/ahrr_test pnpm test:integration',
        '',
        'Or set ALLOW_ANY_TEST_DATABASE=1 if the target really is disposable.',
      ].join('\n'),
    )
  }
}

// `process.env.NODE_ENV` is typed readonly by @types/node. The assignment is
// legitimate at runtime — this is a test bootstrap, before anything reads it —
// so the cast is the honest way to express "I know, and I mean it".
;(process.env as Record<string, string>).NODE_ENV = 'test'
