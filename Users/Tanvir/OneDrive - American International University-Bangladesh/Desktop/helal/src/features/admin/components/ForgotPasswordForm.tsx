'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import {
  requestPasswordResetAction,
  type ForgotPasswordState,
} from '@/server/actions/forgot-password.action'

const initialState: ForgotPasswordState = { step: 'idle' }

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordResetAction, initialState)

  if (state.step === 'sent') {
    return (
      <div>
        <p role="status" className="form-notice">
          If that address has an account, a reset link is on its way.
        </p>
        <p className="field-hint">
          The wording is deliberate. Confirming whether an address has an account here would let anyone
          discover who can edit this site, so the answer is the same either way.
        </p>
        <p className="field-hint">The link works once and expires in 30 minutes.</p>
      </div>
    )
  }

  return (
    <form action={formAction} className="sign-in-form" noValidate>
      {state.step === 'error' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </div>

      <SubmitButton />
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Sending…' : 'Send a reset link'}
    </button>
  )
}
