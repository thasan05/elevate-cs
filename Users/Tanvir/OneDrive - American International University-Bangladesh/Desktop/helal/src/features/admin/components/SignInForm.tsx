'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { signInAction, type SignInState } from '@/server/actions/sign-in.action'

/**
 * Sign-in form.
 *
 * One of very few client components in this codebase. It exists because the
 * two-step second-factor flow needs to swap fields in place without losing the
 * email the user already typed.
 *
 * Accessibility is doing real work here, not decoration: this is the screen a
 * user meets when something has already gone wrong, and error handling is
 * where most forms quietly exclude people.
 */

const initialState: SignInState = { step: 'idle' }

export function SignInForm({ callbackUrl }: { callbackUrl?: string | undefined }) {
  const [state, formAction] = useActionState(signInAction, initialState)

  // Narrowed explicitly rather than reaching for `state.awaitingCode` — that
  // property exists only on the error variant, and the compiler is right to
  // refuse it on the union. The flag survives a failed code submission so the
  // form does not collapse back to the password step.
  const awaitingCode =
    state.step === 'awaiting_code' || (state.step === 'error' && state.awaitingCode === true)
  const knownEmail = 'email' in state ? state.email : undefined

  return (
    <form action={formAction} className="sign-in-form" noValidate>
      {/*
        `role="alert"` announces the error the moment it appears, without the
        user having to go looking for it. Rendered before the fields so a
        screen reader reaches it on the way down rather than after.
      */}
      {state.step === 'error' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      {state.step === 'awaiting_code' && (
        <p role="status" className="form-notice">
          Enter the six-digit code from your authenticator app, or one of your recovery codes.
        </p>
      )}

      <div className="field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={knownEmail}
          // Locked once the password has been accepted: changing it mid-flow
          // would silently invalidate the second-factor challenge.
          readOnly={awaitingCode}
          // Persistent visible label above the field. Never placeholder-as-
          // label — it fails memory, zoom and every screen reader.
        />
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>

      {awaitingCode && (
        <div className="field">
          <label htmlFor="secondFactor">Authentication code</label>
          <input
            id="secondFactor"
            name="secondFactor"
            type="text"
            // `one-time-code` lets iOS and Android offer the code from the
            // authenticator or an SMS without the user leaving the page.
            autoComplete="one-time-code"
            inputMode="numeric"
            // Deliberately NOT `pattern="[0-9]{6}"`: a recovery code is
            // alphanumeric and hyphenated, and this field accepts either.
            // A stricter pattern would lock out the person who has lost their
            // phone — precisely the case recovery codes exist for.
            maxLength={32}
            autoFocus
            required
          />
          <p className="field-hint" id="secondFactor-hint">
            Six digits, or a recovery code in the form ABCDE-FGHIJ.
          </p>
        </div>
      )}

      <input type="hidden" name="callbackUrl" value={callbackUrl ?? '/admin'} />

      <SubmitButton awaitingCode={awaitingCode} />
    </form>
  )
}

/**
 * Separate component because `useFormStatus` must be called from inside the
 * form it reports on.
 */
function SubmitButton({ awaitingCode }: { awaitingCode: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {/*
        The label changes, but the button's width is held by CSS so the layout
        does not jump. `aria-live` is deliberately absent — the change is
        announced by the disabled state, and a live region here would talk over
        the error message that matters more.
      */}
      {pending ? 'Checking…' : awaitingCode ? 'Verify code' : 'Sign in'}
    </button>
  )
}
