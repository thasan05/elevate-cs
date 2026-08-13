/**
 * Provisions the account the end-to-end suite signs in with.
 *
 * Run by tests/e2e/global-setup.ts through `tsx --conditions=react-server`,
 * NOT imported by a spec. The condition matters: `password.ts` is marked
 * `server-only`, whose default export throws outside a React Server Component
 * build. Spawning a process with the right resolution condition is what lets
 * this use the REAL argon2 parameters rather than a second copy of them — a
 * copy would drift, and the drift would be invisible until sign-in stopped
 * working in production.
 *
 * ── NON-DESTRUCTIVE, DELIBERATELY ────────────────────────────────────────
 * This truncates nothing and touches no account but its own. It runs against
 * whatever database the application server is using, including a development
 * one, because the e2e suite tests the app as deployed and the a11y suite in
 * the same Playwright run needs the real content to be present.
 *
 * In particular it does not create, modify or notice an OWNER. That role is
 * limited to one account and belongs to a real person; competing for it made
 * every test run fail as soon as somebody created theirs. See credentials.ts.
 */
import { PrismaClient } from '@prisma/client'

import { hashPassword } from '../../src/server/auth/password'

import {
  E2E_ENQUIRY_EMAIL,
  E2E_ENQUIRY_ORGANISATION,
  E2E_FIXTURE_PREFIX,
  E2E_USER_EMAIL,
  E2E_USER_PASSWORD,
} from './credentials'

const db = new PrismaClient()

async function main(): Promise<void> {
  const passwordHash = await hashPassword(E2E_USER_PASSWORD)

  /*
   * Created or reset, in one statement, with the second factor cleared.
   *
   * The reset is the point: the journey under test is sign in → enrol → see
   * the recovery codes, and it has to start from the same place every run.
   * An account left enrolled would skip straight past the three defects this
   * suite exists to catch, and pass without exercising any of them.
   */
  const user = await db.user.upsert({
    where: { email: E2E_USER_EMAIL },
    create: {
      name: 'End-to-end Editor',
      email: E2E_USER_EMAIL,
      passwordHash,
      role: 'EDITOR',
      isActive: true,
      emailVerified: new Date(),
    },
    update: {
      passwordHash,
      role: 'EDITOR',
      isActive: true,
      deletedAt: null,
      totpSecret: null,
      totpEnabledAt: null,
      totpLastStep: null,
      recoveryCodeHashes: '[]',
      recoveryCodesAcknowledgedAt: null,
      // A lockout left by a previous run's failed attempts would fail the next
      // run for a reason that has nothing to do with the code under test.
      failedLoginCount: 0,
      lockedUntil: null,
    },
    select: { id: true, email: true },
  })

  // A live session would skip the sign-in step entirely, and the suite would
  // pass without exercising the thing it was written for.
  await db.session.deleteMany({ where: { userId: user.id } })

  /*
   * ── CLEAR WHAT PREVIOUS RUNS LEFT BEHIND ───────────────────────────────
   * Each CRUD test creates a row, asserts on it by name, and removes it at the
   * end. A run that fails partway never reaches the removal, so the row
   * survives — and the NEXT run finds two rows with the same name and fails on
   * a strict-mode violation rather than on anything real.
   *
   * That is the worst kind of test failure: it points at the test that is
   * working, blames it for a mess made by a different test in an earlier run,
   * and gets worse every time somebody re-runs the suite to see if it was
   * flaky.
   *
   * Hard-deleted, not soft-deleted. These are test artefacts, and a soft
   * delete would leave them in the Trash accumulating for ever.
   */
  await db.credential.deleteMany({ where: { title: { startsWith: E2E_FIXTURE_PREFIX } } })
  await db.careerRole.deleteMany({ where: { title: { startsWith: E2E_FIXTURE_PREFIX } } })
  await db.capability.deleteMany({ where: { name: { startsWith: E2E_FIXTURE_PREFIX } } })
  await db.download.deleteMany({ where: { title: { startsWith: E2E_FIXTURE_PREFIX } } })

  /*
   * The suite's own enquiry, identified by its address rather than by "is the
   * table empty".
   *
   * The count check it replaces made the test depend on whatever happened to
   * be newest in the database: run against a seeded development database, the
   * top row was a one-line enquiry, and an assertion about paragraph breaks
   * surviving failed on data rather than on behaviour.
   *
   * Deleted and recreated so it is always the newest row, and so the message
   * body is whatever this file says it is.
   */
  await db.enquiry.deleteMany({ where: { email: E2E_ENQUIRY_EMAIL } })
  await db.enquiry.create({
    data: {
      type: 'DELIVERY',
      name: 'Farhana Kabir',
      organisation: E2E_ENQUIRY_ORGANISATION,
      roleTitle: 'Superintending Engineer',
      email: E2E_ENQUIRY_EMAIL,
      // Blank lines are the point: the detail page must preserve them, and a
      // single-paragraph fixture would let a regression through unnoticed.
      message: [
        'Dear Mr Reza,',
        'We are preparing a shortlist for the structural review of a nine-storey administrative block in Rajshahi.',
        'We would be grateful for a short call before the end of the month.',
        'With regards,\nFarhana Kabir',
      ].join('\n\n'),
      consentPrivacy: true,
      sourcePage: '/contact',
    },
  })

  console.log(`e2e editor ready: ${user.email}`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
