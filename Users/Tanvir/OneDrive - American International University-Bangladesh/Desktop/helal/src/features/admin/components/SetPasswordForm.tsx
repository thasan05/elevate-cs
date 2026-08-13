'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { setPasswordAction, type SetPasswordState } from '@/server/actions/set-password.action'

const initialState: SetPasswordState = { step: 'idle' }

export function SetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(setPasswordAction, initialState)

  return (
    <form action={formAction} className="sign-in-form" noValidate>
      <input type="hidden" name="token" value={token} />

      {state.step === 'error' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="password">New password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          autoFocus
          aria-describedby="password-hint"
        />
        <p id="password-hint" className="field-hint">
          Checked against known breach corpora. Only the first five characters of a local hash ever leave
          this machine — the password itself never does.
        </p>
      </div>

      <div className="field">
        <label htmlFor="confirmation">Repeat it</label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
        />
      </div>

      <SubmitButton />
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : 'Set password'}
    </button>
  )
}
