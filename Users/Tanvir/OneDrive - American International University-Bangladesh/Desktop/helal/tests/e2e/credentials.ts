/**
 * The end-to-end account's credentials.
 *
 * A module of its own with NO imports, because both sides need it and they run
 * in incompatible environments: `provision.ts` reaches the `server-only`
 * modules that hash a password, while the specs run in Playwright's plain Node
 * runner where importing `server-only` throws outright.
 *
 * Putting the constants beside the provisioning code meant every spec pulled
 * the whole server graph in behind them, and the suite failed to collect a
 * single test.
 *
 * ── AN EDITOR, NOT THE OWNER ─────────────────────────────────────────────
 * The suite used to mint an Owner, and the schema permits exactly one. So the
 * moment a real person created their own Owner account — the first thing
 * anybody does after deploying — every subsequent test run failed with "An
 * Owner already exists", and the only ways out were to delete the human's
 * account or to stop running the tests.
 *
 * Taking the existing Owner over instead was the other tempting option, and it
 * is worse: it means a test suite silently resetting a real person's password.
 *
 * EDITOR sidesteps the conflict entirely and loses nothing this suite tests.
 * `requiresTwoFactor` covers EDITOR as well as OWNER, so the mandatory
 * enrolment journey — the reason this suite exists — runs identically, and
 * enquiry triage is open to EDITOR. The Owner-specific rules are covered where
 * they belong, in tests/integration/owner.test.ts.
 *
 * Not a secret: this account exists only in a local or CI database, and the
 * suite resets it on every run.
 */
export const E2E_USER_EMAIL = 'e2e-editor@ahrr.test'
export const E2E_USER_PASSWORD = 'thicket-halyard-cobalt-mango-71'

/**
 * The enquiry the suite opens.
 *
 * Recreated on every run so it is the newest row and its body is known —
 * assertions about rendering must not depend on whatever a seeded database
 * happens to hold.
 */
export const E2E_ENQUIRY_EMAIL = 'e2e-enquirer@ahrr.test'
export const E2E_ENQUIRY_ORGANISATION = 'Ministry of Housing and Public Works'

/**
 * Prefix on every row the CRUD tests create.
 *
 * Provisioning deletes anything carrying it before each run, so a suite that
 * failed halfway does not poison the next one with duplicate names — which
 * surfaces as a strict-mode violation blaming whichever test runs first.
 *
 * It is also a readable marker in a development database: anything starting
 * with this was made by the tests and can be removed without thought.
 */
export const E2E_FIXTURE_PREFIX = 'E2E '
