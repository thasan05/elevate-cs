/**
 * Provisions the account the end-to-end suite signs in with.
 *
 * Run by tests/e2e/global-setup.ts through `tsx --conditions=react-server`,
 * NOT imported by a spec. The condition matters: `owner.service.ts` and
 * everything it reaches are marked `server-only`, whose default export throws
 * outside a React Server Component build. Spawning a process with the right
 * resolution condition is what lets the tests use the REAL creation path
 * rather than a second copy of the argon2 parameters — a copy would drift, and
 * the drift would be invisible until sign-in stopped working in production.
 *
 * ── NON-DESTRUCTIVE, DELIBERATELY ────────────────────────────────────────
 * This truncates nothing. It runs against whatever database the application
 * server is using, including a development one, because the e2e suite tests
 * the app as deployed and the a11y suite in the same Playwright run needs the
 * real content to be present.
 *
 * What it does is idempotent: create the Owner if absent, clear its
 * second-factor state so the enrolment journey can run again, and make sure
 * one enquiry exists to open.
 */
import { PrismaClient } from '@prisma/client'

import { createOwnerAccount } from '../../src/server/services/owner.service'

import {
  E2E_ENQUIRY_EMAIL,
  E2E_ENQUIRY_ORGANISATION,
  E2E_OWNER_EMAIL,
  E2E_OWNER_PASSWORD,
} from './credentials'

const db = new PrismaClient()

async function main(): Promise<void> {
  const existing = await db.user.findUnique({
    where: { email: E2E_OWNER_EMAIL },
    select: { id: true },
  })

  if (existing === null) {
    // Any OTHER Owner blocks this one — the single-Owner rule is real. In a
    // development database that is usually an account created by hand, and
    // taking it over silently would be rude and confusing. Say so instead.
    const otherOwner = await db.user.findFirst({
      where: { role: 'OWNER', deletedAt: null },
      select: { email: true },
    })

    if (otherOwner !== null) {
      throw new Error(
        `Cannot provision the e2e Owner: ${otherOwner.email} already holds the role.\n` +
          'Point the suite at a database without one, or delete that account.',
      )
    }

    const result = await createOwnerAccount(db, {
      name: 'End-to-end Owner',
      email: E2E_OWNER_EMAIL,
      password: E2E_OWNER_PASSWORD,
    })

    if (!result.ok) throw new Error(`Could not provision the e2e Owner: ${result.reason}`)
  }

  // Enrolment is reset every run, so the journey under test — sign in, enrol,
  // see the recovery codes — starts from the same place each time. Sessions go
  // with it: a live session would skip the sign-in step entirely and the test
  // would pass without exercising the thing it exists to exercise.
  await db.user.update({
    where: { email: E2E_OWNER_EMAIL },
    data: {
      totpSecret: null,
      totpEnabledAt: null,
      totpLastStep: null,
      recoveryCodeHashes: [],
      failedLoginCount: 0,
      lockedUntil: null,
    },
  })

  await db.session.deleteMany({ where: { user: { email: E2E_OWNER_EMAIL } } })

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

  console.log(`e2e owner ready: ${E2E_OWNER_EMAIL}`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
