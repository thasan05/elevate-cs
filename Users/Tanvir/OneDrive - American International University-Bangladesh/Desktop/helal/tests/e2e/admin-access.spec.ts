import { expect, test, type Page } from '@playwright/test'
import { Secret, TOTP } from 'otpauth'

import {
  E2E_ENQUIRY_ORGANISATION,
  E2E_FIXTURE_PREFIX,
  E2E_USER_EMAIL,
  E2E_USER_PASSWORD,
} from './credentials'

/**
 * Can the client get into his own CMS?
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS SUITE EXISTS
 *
 * The first time anyone signed in, four separate defects were sitting in a
 * row, each of which alone made the admin permanently unreachable: a session
 * callback that threw on every request, an enrolment page that redirected to
 * itself, enrolment actions refused for not being enrolled, and recovery codes
 * that were generated, hashed, stored — and never displayed.
 *
 * Every one of them passed typecheck, lint, 127 unit tests, 39 integration
 * tests and 83 accessibility tests. They had to: none of those ever signed in.
 * The integration suite calls `resolveSession` directly, which skips the
 * Auth.js callback entirely, and the accessibility suite only ever loaded the
 * sign-in FORM.
 *
 * So this is not a UI test. It is the test that asks whether the product is
 * usable at all, and it is the reason a fifth defect of the same shape cannot
 * reach the client silently.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Runs serially and in one browser context: it is a single journey, and each
 * step depends on the state the previous one left behind.
 */

test.describe.configure({ mode: 'serial' })

/**
 * ONE page for the whole journey.
 *
 * Playwright gives each `test` a fresh browser context, which means a fresh
 * cookie jar. That is the right default for independent tests and exactly
 * wrong here: signing in is step one, and every later step depends on it.
 * Without this the second test ran anonymously and failed on an empty table —
 * a confusing way to be told "you are not logged in".
 */
let page: Page

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage()
})

test.afterAll(async () => {
  await page.close()
})

/** Matches the server's parameters — see src/server/auth/totp.ts. */
function currentCode(secretBase32: string): string {
  return new TOTP({
    issuer: 'AHRR Admin',
    label: E2E_USER_EMAIL,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(secretBase32),
  }).generate()
}

test.describe('admin access', () => {
  test('signs in, enrols a second factor, and reaches the CMS', async () => {
    // ── Sign in ────────────────────────────────────────────────────────────
    await page.goto('/admin/enquiries')

    // An unauthenticated request is redirected, and the destination is
    // remembered — losing it would send the client to a dashboard every time.
    await expect(page).toHaveURL(/\/admin\/sign-in\?callbackUrl=/)

    await page.getByLabel('Email address').fill(E2E_USER_EMAIL)
    await page.getByLabel('Password').fill(E2E_USER_PASSWORD)
    await page.getByRole('button', { name: 'Sign in' }).click()

    // ── Forced enrolment ───────────────────────────────────────────────────
    // REGRESSION: the gate is RENDERED where the user already is, never
    // redirected to. Three lockouts came out of redirecting — the last one an
    // exemption keyed on a request header that goes stale during the internal
    // re-render a `redirect()` triggers, so the layout redirected to the
    // enrolment page while rendering it, without end.
    //
    // Asserting the url is UNCHANGED is the regression: the user asked for
    // /admin/enquiries and stays there, seeing the gate.
    await expect(page.getByRole('heading', { name: 'Two-factor authentication' })).toBeVisible({
      timeout: 30_000,
    })
    await expect(page).toHaveURL(/\/admin\/enquiries/)

    // REGRESSION: the navigation must not offer routes the guard will bounce.
    await expect(page.getByRole('link', { name: 'Projects' })).toHaveCount(0)

    // REGRESSION: this button called a Server Action that refused the very
    // user it exists for, and returned 500.
    await page.getByRole('button', { name: 'Start setup' }).click()

    const setupKey = await page.locator('.setup-key').innerText()
    expect(setupKey).toMatch(/^[A-Z2-7]{32}$/)

    await page.getByLabel('Six-digit code').fill(currentCode(setupKey))
    await page.getByRole('button', { name: 'Confirm and finish' }).click()

    // ── Recovery codes ─────────────────────────────────────────────────────
    // REGRESSION, AND THE MOST DANGEROUS OF THE FOUR: the codes were shown for
    // no frames at all, because `alreadyEnrolled` — newly true after this very
    // submission — was checked first. The account ended up enrolled with no
    // recovery path, and the database looked entirely correct.
    await expect(page.getByRole('heading', { name: 'Save your recovery codes' })).toBeVisible()

    const codes = await page.locator('.recovery-codes code').allInnerTexts()
    expect(codes).toHaveLength(10)
    for (const code of codes) expect(code).toMatch(/^[A-Z0-9]{5}-[A-Z0-9]{5}$/)

    // Continuing is gated on an explicit claim, not on a button people click
    // reflexively. Unchecked, it must do nothing.
    const continueButton = page.getByRole('button', { name: 'Continue to the dashboard' })
    await expect(continueButton).toBeDisabled()

    await page.getByLabel('I have saved these codes somewhere safe').check()
    await page.getByRole('button', { name: 'Continue to the dashboard' }).click()

    // ── The CMS is now reachable ───────────────────────────────────────────
    // Enrolment finishes where it started — the url never changed — so the
    // page originally asked for is what appears once the gate lifts.
    await expect(page.getByRole('heading', { name: 'Enquiries', level: 1 })).toBeVisible({
      timeout: 30_000,
    })
    await expect(page.getByRole('link', { name: 'Projects' })).toBeVisible()
  })

  test('opens an enquiry and records a reply', async () => {
    await page.goto('/admin/enquiries')

    // Targeted by name rather than by position: "the first row" is a property
    // of the database, not of the feature under test.
    const enquiry = page.getByRole('link', { name: E2E_ENQUIRY_ORGANISATION }).first()
    await expect(enquiry).toBeVisible()
    await enquiry.click()

    await expect(page.getByRole('heading', { name: 'Message' })).toBeVisible()

    // The paragraph breaks the sender typed survive to the screen. Collapsed,
    // a numbered brief becomes a wall of text.
    const message = await page.locator('.enquiry-message').innerText()
    expect(message).toContain('\n\n')

    // The reply opens the operator's own mail client, with the reference in
    // the subject — and the address must NOT be percent-encoded, which some
    // clients fail to decode.
    const replyHref = await page.getByRole('link', { name: /^Reply to / }).getAttribute('href')
    expect(replyHref).toMatch(/^mailto:[^%]+@/)
    expect(replyHref).toContain('subject=Re')

    await page.getByRole('button', { name: 'Mark responded' }).click()

    await expect(page.locator('.page-intro')).toContainText('Responded')
    // Every state can be left. A mis-click on an enquiry from a Ministry must
    // not be a one-way door.
    await expect(page.getByRole('button', { name: 'Not responded after all' })).toBeVisible()
  })

  /**
   * The CRUD pattern, exercised end to end on one section.
   *
   * Every content section is built from the same three pieces — a Zod schema,
   * `runMutation`, and a form — so proving the pattern once here is worth more
   * than shallow coverage of eight. What it actually asserts is that a person
   * can add something, see it, change it and remove it, which is the whole
   * point of the admin and was untested until now.
   */
  test('adds, edits and removes a credential', async () => {
    await page.goto('/admin/credentials')
    await page.getByRole('link', { name: 'Add a credential' }).click()

    await page.getByLabel('Title').fill(`${E2E_FIXTURE_PREFIX}MSc in Structural Engineering`)
    await page.getByLabel('Institution').fill('Bangladesh University of Engineering and Technology')
    await page.getByLabel('Type').selectOption('EDUCATION')
    await page.getByLabel('Year started').fill('2009')
    await page.getByLabel('Year completed').fill('2011')
    await page.getByRole('button', { name: 'Add credential' }).click()

    await expect(page.locator('.form-notice')).toContainText('Saved')

    // It reaches the list, which is the only proof that matters — a save that
    // reports success and writes nowhere visible is the failure this catches.
    await page.goto('/admin/credentials')
    await expect(page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}MSc in Structural Engineering` })).toBeVisible()

    // ── The in-progress rule, enforced in the form ────────────────────────
    // The database refuses this combination and reports it as a foreign-key
    // error that explains nothing, so the form has to make it impossible to
    // express. Ticking the box must disable the end year, not merely warn.
    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}MSc in Structural Engineering` }).click()
    await page.getByLabel('Still in progress').check()
    await expect(page.getByLabel('Year completed')).toBeDisabled()

    // Saved WHILE in progress, which is the case that matters: the end-year
    // field is disabled, so it posts nothing at all rather than an empty
    // string. Unchecking the box before saving — as this test originally did —
    // walked straight past the bug.
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.getByLabel('Still in progress').uncheck()
    await page.getByLabel('Title').fill(`${E2E_FIXTURE_PREFIX}MSc in Structural Engineering (revised)`)
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/admin/credentials')
    await expect(page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}MSc in Structural Engineering (revised)` })).toBeVisible()

    // ── Removal is a soft delete ──────────────────────────────────────────
    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}MSc in Structural Engineering (revised)` }).click()
    await page.getByRole('button', { name: 'Remove this credential' }).click()

    // Removal returns to the list, so waiting for that navigation is also what
    // makes this assertion honest. Navigating manually instead raced the write
    // and read the list back before the delete had committed.
    await page.waitForURL('**/admin/credentials', { timeout: 30_000 })
    await expect(
      page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}MSc in Structural Engineering (revised)` }),
    ).toHaveCount(0)
  })

  /**
   * Career, where the round trip is the risk.
   *
   * Achievements are typed as lines in a textarea, stored as separate rows,
   * and reassembled into a textarea to edit again. Every one of those steps is
   * a place for a line to be dropped, reordered or duplicated, and none of it
   * is visible to a typecheck.
   */
  test('adds a career role and round-trips its achievements', async () => {
    await page.goto('/admin/career')
    await page.getByRole('link', { name: 'Add a role' }).click()

    await page.getByLabel('Job title').fill(`${E2E_FIXTURE_PREFIX}Head of Delivery`)
    await page.getByLabel('Organisation').selectOption({ index: 1 })
    await page.getByLabel('Started').fill('2015-03-01')

    // Ticking "current" must take the end date away, not just refuse it later.
    await page.getByLabel('This is a current role').check()
    await expect(page.getByLabel('Ended')).toBeDisabled()

    await page.getByLabel('Achievements').fill(
      ['Delivered 12 buildings across three districts.', '', 'Cut rework by a third.'].join(String.fromCharCode(10)),
    )

    await page.getByRole('button', { name: 'Add role' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/admin/career')
    const row = page.getByRole('row', { name: new RegExp(`${E2E_FIXTURE_PREFIX}Head of Delivery`) })
    await expect(row).toBeVisible()
    // The blank line between the two points must not become a third, empty
    // bullet on the public page.
    await expect(row).toContainText('2')
    // A current role has no end date and is measured to today.
    await expect(row).toContainText('present')

    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Head of Delivery` }).click()

    const achievements = await page.getByLabel('Achievements').inputValue()
    expect(achievements.split(String.fromCharCode(10))).toEqual([
      'Delivered 12 buildings across three districts.',
      'Cut rework by a third.',
    ])

    await page.getByRole('button', { name: 'Remove this role' }).click()
    await page.waitForURL('**/admin/career', { timeout: 30_000 })
    await expect(page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Head of Delivery` })).toHaveCount(0)
  })

  /**
   * Expertise, where the risk is the multi-select.
   *
   * `Object.fromEntries(formData)` keeps only the LAST value for a repeated
   * key, so reading the evidence checkboxes the ordinary way would link
   * exactly one project no matter how many were ticked — and a form that saves
   * successfully while quietly dropping most of the input is the kind of
   * defect nobody reports, because it looks like it worked.
   *
   * Ticking two and counting two is the whole test.
   */
  test('adds a capability and links more than one project as evidence', async () => {
    await page.goto('/admin/expertise')
    await page.getByRole('link', { name: 'Add a capability' }).click()

    await page.getByLabel('Name').fill(`${E2E_FIXTURE_PREFIX}Marine and waterfront works`)
    await page.getByLabel('Web address').fill('marine-and-waterfront-works')
    await page.getByLabel('How this is done').fill('Tidal survey first, then sequencing around it.')

    const evidence = page.getByRole('group', { name: 'Evidence' }).getByRole('checkbox')
    await evidence.nth(0).check()
    await evidence.nth(1).check()

    await page.getByRole('button', { name: 'Add capability' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/admin/expertise')
    const row = page.getByRole('row', { name: new RegExp(`${E2E_FIXTURE_PREFIX}Marine and waterfront works`) })
    await expect(row).toContainText('2 projects')

    // And they survive a reload as the same two, rather than being replaced by
    // whichever one happened to be last.
    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Marine and waterfront works` }).click()
    const checked = page.getByRole('group', { name: 'Evidence' }).getByRole('checkbox', { checked: true })
    await expect(checked).toHaveCount(2)

    await page.getByRole('button', { name: 'Remove this capability' }).click()
    await page.waitForURL('**/admin/expertise', { timeout: 30_000 })
    await expect(page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Marine and waterfront works` })).toHaveCount(0)
  })

  /**
   * Pages, where the only assertion that matters is on the PUBLIC page.
   *
   * The whole point of this section is that the client can change the words on
   * his own site without a developer. A test that edits a field and checks the
   * field still holds it proves nothing — it has to follow the text out to
   * /about and find it there, through the cache, the fallback merge and the
   * revalidation.
   */
  test('edits page prose and it reaches the public page', async () => {
    const headline = `Built to outlast the people who built it. ${String(Date.now())}`

    await page.goto('/admin/pages')
    await page.getByRole('link', { name: 'About' }).click()

    await page.getByLabel('Opening line').fill(headline)
    await page.getByLabel('Status').selectOption('PUBLISHED')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    // THE assertion. Everything before it is setup.
    await page.goto('/about')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(headline)

    // Cleared again, and the declared fallback comes back rather than a gap.
    // A blank passage on a live page is worse than an out-of-date one.
    await page.goto('/admin/pages/about')
    await page.getByLabel('Opening line').fill('')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/about')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('I build things that have to last.')
  })

  /**
   * The Owner-only screens, seen by an Editor.
   *
   * The account this suite runs as is an EDITOR, which makes it the right one
   * to check these with: the refusal has to be RENDERED, in words, before any
   * work is done. A form that accepts input and then rejects the submission
   * wastes the person's time and reads as a fault; hiding the navigation link
   * would be worse still, because they would have no idea the screen exists.
   */
  test('explains, rather than breaks, on the Owner-only screens', async () => {
    await page.goto('/admin/settings')
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible()
    await expect(page.getByText(/Only the Owner can change these/)).toBeVisible()
    // No form to fill in and have refused later.
    await expect(page.getByRole('button', { name: 'Save settings' })).toHaveCount(0)

    await page.goto('/admin/audit')
    await expect(page.getByRole('heading', { name: 'Audit log', level: 1 })).toBeVisible()
    await expect(page.getByText(/Only the Owner can read the audit log/)).toBeVisible()
  })

  /**
   * Documents. The version rule is the part worth testing.
   *
   * A download is a named pointer at a file rather than a link to one, so that
   * replacing the file leaves every saved link working. The version must track
   * the FILE and not the record — renaming or republishing is not a new
   * version, and if it were, the number would stop meaning anything.
   */
  test('adds a download and versions only when the file changes', async () => {
    await page.goto('/admin/documents')
    await page.getByRole('link', { name: 'Add a download' }).click()

    await page.getByLabel('Title').fill(`${E2E_FIXTURE_PREFIX}Professional profile`)
    await page.getByLabel('Web address').fill('professional-profile')
    await page.getByRole('button', { name: 'Add download' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/admin/documents')
    const row = page.getByRole('row', { name: new RegExp(`${E2E_FIXTURE_PREFIX}Professional profile`) })
    await expect(row).toBeVisible()
    // Flagged, because a published download with no file is a broken promise.
    await expect(row).toContainText('no file')

    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Professional profile` }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText(`${E2E_FIXTURE_PREFIX}Professional profile`)

    // A rename is not a new version.
    await page.getByLabel('Title').fill(`${E2E_FIXTURE_PREFIX}Professional profile 2026`)
    await page.getByRole('button', { name: 'Save changes' }).click()
    await expect(page.locator('.form-notice')).toContainText('Saved')

    await page.goto('/admin/documents')
    await expect(page.getByRole('row', { name: new RegExp(`${E2E_FIXTURE_PREFIX}Professional profile 2026`) })).toContainText('1')

    await page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Professional profile 2026` }).click()
    await page.getByRole('button', { name: 'Remove this download' }).click()
    await page.waitForURL('**/admin/documents', { timeout: 30_000 })
    await expect(page.getByRole('link', { name: `${E2E_FIXTURE_PREFIX}Professional profile 2026` })).toHaveCount(0)
  })

  test('People is Owner-only, and says so', async () => {
    await page.goto('/admin/people')
    await expect(page.getByRole('heading', { name: 'People', level: 1 })).toBeVisible()
    await expect(page.getByText(/Only the Owner can manage accounts/)).toBeVisible()
  })

  test('signing out closes the session', async () => {
    await page.goto('/admin')
    await page.getByRole('button', { name: 'Sign out' }).click()

    await page.goto('/admin/enquiries')
    await expect(page).toHaveURL(/\/admin\/sign-in/)
  })
})

/**
 * The set-password page, WITHOUT a session.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * This is the fourth route in this codebase that must work for somebody who
 * cannot sign in, and the previous three each shipped as a lockout: the
 * sign-in page redirecting to itself, the enrolment page redirecting to
 * itself, and the enrolment actions refusing the user they existed for.
 *
 * An invitation link that bounces to the sign-in page is the same bug again,
 * and it would be found by the new colleague rather than by us.
 *
 * Runs in its own context so no cookie from the journey above can mask it —
 * which is exactly how this class of defect hides.
 * ══════════════════════════════════════════════════════════════════════════
 */
test('the set-password page renders for someone with no session', async ({ browser }) => {
  const context = await browser.newContext()
  const anonymous = await context.newPage()

  try {
    await anonymous.goto('/admin/set-password/not-a-real-token-but-long-enough')

    await expect(anonymous.getByRole('heading', { name: 'Choose a password' })).toBeVisible()
    await expect(anonymous).not.toHaveURL(/sign-in/)

    // The form renders for ANY token. Rendering only for valid ones would make
    // this page an oracle: an attacker could test tokens by watching which
    // produce a form. It is checked on submission, where every failure returns
    // the same message.
    await anonymous.getByLabel('New password').fill('thicket-halyard-cobalt-mango-71')
    await anonymous.getByLabel('Repeat it').fill('thicket-halyard-cobalt-mango-71')
    await anonymous.getByRole('button', { name: 'Set password' }).click()

    // Located by class, not by role: Next renders its own empty
    // `role="alert"` route announcer on every page, so the role alone matches
    // two elements and fails strict mode.
    await expect(anonymous.locator('.form-error')).toContainText(/not valid/i)
  } finally {
    await context.close()
  }
})

/**
 * Forgotten password.
 *
 * The sign-in page has linked here since it was written, and until now the
 * link went nowhere — which meant a forgotten password was an unrecoverable
 * account. Two properties are worth asserting:
 *
 *   1. It renders with NO session. Fifth route in this codebase that has to,
 *      and the first three shipped as lockouts.
 *
 *   2. It says the same thing for a real address and an invented one. A form
 *      that answers "no account with that address" is an account enumerator,
 *      and the editors of this site are named on its public pages — a short
 *      list to guess and a useful one to confirm.
 */
test('forgotten password works without a session and does not confirm addresses', async ({ browser }) => {
  const context = await browser.newContext()
  const anonymous = await context.newPage()

  try {
    await anonymous.goto('/admin/sign-in')
    await anonymous.getByRole('link', { name: 'Forgotten your password?' }).click()

    await expect(anonymous.getByRole('heading', { name: 'Forgotten password' })).toBeVisible()
    await expect(anonymous).not.toHaveURL(/sign-in/)

    // An address that certainly has no account.
    await anonymous.getByLabel('Email address').fill('nobody-at-all@example.invalid')
    await anonymous.getByRole('button', { name: 'Send a reset link' }).click()
    const forUnknown = await anonymous.locator('.form-notice').innerText()

    // And the real one.
    await anonymous.goto('/admin/forgot-password')
    await anonymous.getByLabel('Email address').fill(E2E_USER_EMAIL)
    await anonymous.getByRole('button', { name: 'Send a reset link' }).click()
    const forKnown = await anonymous.locator('.form-notice').innerText()

    expect(forKnown).toBe(forUnknown)
  } finally {
    await context.close()
  }
})
