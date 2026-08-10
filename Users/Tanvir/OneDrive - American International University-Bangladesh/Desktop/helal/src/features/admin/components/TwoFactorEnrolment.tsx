'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'

import {
  acknowledgeRecoveryCodesAction,
  beginEnrolmentAction,
  confirmEnrolmentAction,
  regenerateRecoveryCodesAction,
  type EnrolmentState,
} from '@/server/actions/two-factor.action'

/**
 * Two-factor enrolment.
 *
 * The recovery-code screen is the part that needs care. Only hashes are
 * stored, so the codes can never be shown again — and a user who clicks past
 * them without saving is one lost phone away from a manual, out-of-band
 * recovery that the runbook deliberately makes slow.
 *
 * So the confirmation is an explicit checkbox, not a button. "Continue" is
 * something people click reflexively; "I have saved these" is a claim they
 * have to make.
 */

const initialState: EnrolmentState = { step: 'idle' }

export function TwoFactorEnrolment({
  alreadyEnrolled,
  codesOutstanding = false,
}: {
  alreadyEnrolled: boolean
  /**
   * Enrolled, but the recovery codes from that enrolment were never
   * acknowledged — the tab was closed or reloaded while they were on screen.
   */
  codesOutstanding?: boolean
}) {
  const [state, formAction] = useActionState(confirmEnrolmentAction, initialState)
  const [regenerateState, regenerateAction] = useActionState(regenerateRecoveryCodesAction, initialState)
  const [enrolment, setEnrolment] = useState<EnrolmentState | null>(null)
  const [saved, setSaved] = useState(false)

  // Either path can produce codes: a first enrolment, or a regeneration after
  // the first set was lost. Both render through the same branch below.
  const completed =
    state.step === 'complete' ? state : regenerateState.step === 'complete' ? regenerateState : null

  // --- Step 3: recovery codes ------------------------------------------------
  //
  // ── ORDER IS LOAD-BEARING: THIS MUST PRECEDE `alreadyEnrolled` ──────────
  // Confirming enrolment writes `totpEnabledAt`, so the server re-renders this
  // component with `alreadyEnrolled` newly true. Checked first, that branch
  // returned the "already set up" panel and this one never ran — and the ten
  // recovery codes, which exist only in this state object and are stored as
  // hashes that cannot be reversed, were discarded before being painted once.
  //
  // The account ended up enrolled with no recovery path at all: lose the
  // phone, lose the CMS. Nothing in the database looked wrong, which is why it
  // took signing in through a browser to find.
  //
  // A completed enrolment in THIS render always wins over the server's view.
  if (completed !== null) {
    return (
      <section className="panel" aria-labelledby="recovery-heading">
        <h2 id="recovery-heading">Save your recovery codes</h2>

        <p role="alert">
          <strong>These are shown once and cannot be shown again.</strong> Print them, or save them in your
          password manager. Each one works a single time, and they are the only way back in if you lose your
          phone.
        </p>

        <ul className="recovery-codes">
          {completed.recoveryCodes.map((code) => (
            // Rendered as text, never as an image or canvas — they have to be
            // selectable, copyable and readable by a screen reader.
            <li key={code}>
              <code>{code}</code>
            </li>
          ))}
        </ul>

        <div className="field">
          <label htmlFor="saved-confirm" className="checkbox-label">
            <input
              id="saved-confirm"
              type="checkbox"
              checked={saved}
              onChange={(event) => {
                setSaved(event.target.checked)
              }}
            />{' '}
            I have saved these codes somewhere safe
          </label>
        </div>

        {/*
          A form, not a link. Continuing has to WRITE the acknowledgement —
          that write is what lifts the enrolment gate, and doing it in the same
          response that rendered these codes is what made them disappear before
          anyone could read them.
        */}
        <form action={acknowledgeRecoveryCodesAction}>
          <button type="submit" className="button-primary" disabled={!saved}>
            Continue to the dashboard
          </button>
        </form>
      </section>
    )
  }

  // --- Enrolled, but the codes were never seen -------------------------------
  if (codesOutstanding && state.step !== 'complete') {
    return (
      <section className="panel" aria-labelledby="lost-heading">
        <h2 id="lost-heading">Your recovery codes were not saved</h2>
        <p role="alert">
          Your authenticator app is set up, but the recovery codes from that step were never confirmed as
          saved. They cannot be shown again — only a one-way hash of each is stored.
        </p>
        <p>
          Generate a fresh set below. Doing so cancels the previous codes, which is what you want: a code you
          never saw is a code only somebody looking at that screen could have.
        </p>
        <form action={regenerateAction}>
          <button type="submit" className="button-primary">
            Generate new recovery codes
          </button>
        </form>
      </section>
    )
  }

  if (alreadyEnrolled) {
    return (
      <section className="panel">
        <h2>Set up</h2>
        <p>
          Your account already uses an authenticator app. To change devices, ask your developer to reset it —
          a self-service reset would defeat the point of having a second factor.
        </p>
      </section>
    )
  }

  // --- Step 2: scan and verify ----------------------------------------------
  const scanning =
    enrolment?.step === 'scanning'
      ? enrolment
      : state.step === 'error' && state.secretBase32 !== undefined
        ? { secretBase32: state.secretBase32, otpauthUri: state.otpauthUri ?? '' }
        : null

  if (scanning !== null) {
    return (
      <section className="panel" aria-labelledby="scan-heading">
        <h2 id="scan-heading">Add this account to your authenticator app</h2>

        {state.step === 'error' && (
          <p role="alert" className="form-error">
            {state.message}
          </p>
        )}

        <ol className="steps">
          <li>Open your authenticator app and choose to add an account.</li>
          <li>
            Enter this setup key:{' '}
            {/* Text, not only a QR code. A QR image is unusable to a screen-
                reader user and to anyone setting up on the same device as the
                browser — both are real cases, and a code is the fallback that
                always works. */}
            <code className="setup-key">{scanning.secretBase32}</code>
          </li>
          <li>Type the six-digit code it shows below.</li>
        </ol>

        <form action={formAction}>
          <input type="hidden" name="secretBase32" value={scanning.secretBase32} />
          <input type="hidden" name="otpauthUri" value={scanning.otpauthUri} />

          <div className="field">
            <label htmlFor="code">Six-digit code</label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              autoFocus
              aria-describedby="code-hint"
            />
            <p id="code-hint" className="field-hint">
              The code changes every thirty seconds. If it is rejected, wait for the next one.
            </p>
          </div>

          <ConfirmButton />
        </form>
      </section>
    )
  }

  // --- Step 1: begin ---------------------------------------------------------
  return (
    <section className="panel">
      <h2>Set up</h2>
      <form
        action={async () => {
          setEnrolment(await beginEnrolmentAction())
        }}
      >
        <button type="submit" className="button-primary">
          Start setup
        </button>
      </form>
    </section>
  )
}

function ConfirmButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Checking…' : 'Confirm and finish'}
    </button>
  )
}
