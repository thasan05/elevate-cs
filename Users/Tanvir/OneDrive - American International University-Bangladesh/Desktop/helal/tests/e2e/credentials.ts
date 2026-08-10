/**
 * The e2e account's credentials.
 *
 * A module of its own with NO imports, because both sides need it and they run
 * in incompatible environments: `provision.ts` reaches the `server-only`
 * modules that create the account, while the specs run in Playwright's plain
 * Node runner where importing `server-only` throws outright.
 *
 * Putting the constants beside the provisioning code meant every spec pulled
 * the whole server graph in behind them, and the suite failed to collect a
 * single test.
 *
 * Not a secret: this account exists only in a local or CI database that is
 * created and reset by the suite itself.
 */
export const E2E_OWNER_EMAIL = 'e2e-owner@ahrr.test'
export const E2E_OWNER_PASSWORD = 'thicket-halyard-cobalt-mango-71'

/**
 * The enquiry the suite opens.
 *
 * Recreated on every run so it is the newest row and its body is known —
 * assertions about rendering must not depend on whatever a seeded database
 * happens to hold.
 */
export const E2E_ENQUIRY_EMAIL = 'e2e-enquirer@ahrr.test'
export const E2E_ENQUIRY_ORGANISATION = 'Ministry of Housing and Public Works'
