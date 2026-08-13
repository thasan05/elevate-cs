'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { inviteUserAction, type InviteResult } from '@/server/actions/people.action'
import type { MutationResult } from '@/server/actions/mutation'

const initialState: MutationResult<InviteResult> = { ok: false, message: '' }

/**
 * Invites somebody, and shows the setup link exactly once.
 *
 * ── THE LINK IS NOT EMAILED, DELIBERATELY ────────────────────────────────
 * It is displayed for the Owner to pass on however he already talks to that
 * person. Emailing it would mean the invitation arriving from a transactional
 * domain, in a message an assistant has no reason to trust — the classic shape
 * of a phishing attempt, which is a poor way to begin.
 *
 * It cannot be shown again. Only a hash is stored, which is the same reason
 * the recovery codes are shown once: a link recoverable from the database is a
 * link recoverable by anyone who reaches the database.
 */
export function InviteForm() {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<InviteResult>, formData: FormData) => inviteUserAction(formData),
    initialState,
  )

  // `data` is guaranteed by the union when `ok` is true, and returning here
  // narrows `state` to the failure variant for everything below — so none of
  // the fields need to re-check it.
  if (state.ok) {
    return (
      <div>
        <p role="status" className="form-notice">
          Account created. Send them this link.
        </p>

        <p className="setup-link">
          <code>{state.data.setupPath}</code>
        </p>

        <p className="field-hint">
          It works once, expires {formatExpiry(state.data.expiresAt)}, and cannot be shown again — only a
          hash of it is stored. If it is lost or expires, invite them again.
        </p>
        <p className="field-hint">
          They choose their own password. Nobody, including you, sets it for them: a credential two people
          know is indistinguishable afterwards from one that leaked.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} className="entity-form" noValidate>
      {state.message !== '' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          aria-describedby="name-hint"
          aria-invalid={state.fieldErrors?.name !== undefined}
        />
        <p id="name-hint" className="field-hint">
          This signs every entry they make in the audit log.
        </p>
        {state.fieldErrors?.name !== undefined && (
          <p className="field-error">{state.fieldErrors.name}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          aria-invalid={state.fieldErrors?.email !== undefined}
        />
        {state.fieldErrors?.email !== undefined && (
          <p className="field-error">{state.fieldErrors.email}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="role">Role</label>
        <select id="role" name="role" defaultValue="VIEWER">
          <option value="VIEWER">Viewer — can look, cannot change anything</option>
          <option value="CONTRIBUTOR">Contributor — can draft, cannot publish</option>
          <option value="EDITOR">Editor — can write and publish</option>
        </select>
        <p className="field-hint">
          Start lower than you think. Raising it later is one click; discovering someone could publish is
          not.
        </p>
      </div>

      <SubmitButton />
    </form>
  )
}

function formatExpiry(expiresAt: Date): string {
  const minutes = Math.max(1, Math.round((expiresAt.getTime() - Date.now()) / 60000))
  return `in about ${String(minutes)} minutes`
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Creating…' : 'Create account'}
    </button>
  )
}
