'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { saveCredentialAction } from '@/server/actions/credential.action'
import type { MutationResult } from '@/server/actions/mutation'

/**
 * Create and edit a credential.
 *
 * One component for both, because the fields are identical and two would drift.
 * The presence of `credential` is what decides which it is.
 */

interface CredentialFields {
  id: string
  kind: string
  title: string
  institution: string
  yearStart: number | null
  yearEnd: number | null
  isInProgress: boolean
  status: string
  sortRank: string
}

const initialState: MutationResult<{ id: string }> = { ok: false, message: '' }

export function CredentialForm({
  credential,
  nextSortRank,
}: {
  credential?: CredentialFields
  /** Places a new row at the end without the editor having to think about it. */
  nextSortRank?: string
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) =>
      saveCredentialAction(formData),
    initialState,
  )

  /*
   * Mirrored into React state so the end-year field can disable itself the
   * moment "in progress" is ticked.
   *
   * The rule is enforced in three places, which is not duplication for its own
   * sake — each catches a different reader. The database refuses the row; the
   * schema refuses the submission with a sentence; this makes it impossible to
   * type in the first place, which is the only one of the three that prevents
   * the mistake rather than reporting it.
   */
  const [inProgress, setInProgress] = useState(credential?.isInProgress ?? false)

  const fieldError = (name: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[name]

  return (
    <form action={formAction} className="entity-form" noValidate>
      {credential !== undefined && <input type="hidden" name="id" value={credential.id} />}

      {!state.ok && state.message !== '' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      {state.ok && (
        <p role="status" className="form-notice">
          Saved.
        </p>
      )}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={credential?.title ?? ''}
          aria-describedby="title-hint"
          aria-invalid={fieldError('title') !== undefined}
        />
        <p id="title-hint" className="field-hint">
          As it appears on the certificate — &ldquo;BSc in Civil Engineering&rdquo;, not
          &ldquo;Engineering degree&rdquo;.
        </p>
        {fieldError('title') !== undefined && <p className="field-error">{fieldError('title')}</p>}
      </div>

      <div className="field">
        <label htmlFor="institution">Institution</label>
        <input
          id="institution"
          name="institution"
          type="text"
          required
          defaultValue={credential?.institution ?? ''}
          aria-describedby="institution-hint"
          aria-invalid={fieldError('institution') !== undefined}
        />
        <p id="institution-hint" className="field-hint">
          The awarding body. This does more work than the title: a name is a weak signal, a name attached to
          BUET or PMI is a strong one.
        </p>
        {fieldError('institution') !== undefined && (
          <p className="field-error">{fieldError('institution')}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="kind">Type</label>
        <select id="kind" name="kind" defaultValue={credential?.kind ?? 'EDUCATION'}>
          <option value="EDUCATION">Education</option>
          <option value="CERTIFICATION">Certification</option>
          <option value="MEMBERSHIP">Membership</option>
        </select>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="yearStart">Year started</label>
          <input
            id="yearStart"
            name="yearStart"
            type="number"
            inputMode="numeric"
            defaultValue={credential?.yearStart ?? ''}
          />
        </div>

        <div className="field">
          <label htmlFor="yearEnd">Year completed</label>
          <input
            id="yearEnd"
            name="yearEnd"
            type="number"
            inputMode="numeric"
            defaultValue={credential?.yearEnd ?? ''}
            disabled={inProgress}
            aria-describedby="yearEnd-hint"
            aria-invalid={fieldError('yearEnd') !== undefined}
          />
          <p id="yearEnd-hint" className="field-hint">
            {inProgress
              ? 'Unavailable while this is marked in progress.'
              : 'Leave blank if this is ongoing.'}
          </p>
          {fieldError('yearEnd') !== undefined && <p className="field-error">{fieldError('yearEnd')}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="isInProgress" className="checkbox-label">
          <input
            id="isInProgress"
            name="isInProgress"
            type="checkbox"
            checked={inProgress}
            onChange={(event) => {
              setInProgress(event.target.checked)
            }}
          />{' '}
          Still in progress
        </label>
        <p className="field-hint">
          Shown as &ldquo;In progress&rdquo;, never as held. A credential overstated and then checked during
          procurement due diligence puts every other claim on the site in doubt.
        </p>
      </div>

      {/*
        A disabled input posts nothing, so the value would silently revert to
        false on save. The hidden mirror carries the state the user actually
        set — the same defect this codebase already hit once on the project
        permission fields.
      */}
      {inProgress && <input type="hidden" name="isInProgress" value="on" />}

      <div className="field-row">
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={credential?.status ?? 'DRAFT'}>
            <option value="DRAFT">Draft — not on the site</option>
            <option value="PUBLISHED">Published — visible to everyone</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="sortRank">Order</label>
          <input
            id="sortRank"
            name="sortRank"
            type="text"
            required
            defaultValue={credential?.sortRank ?? nextSortRank ?? 'a0'}
            aria-describedby="sortRank-hint"
          />
          <p id="sortRank-hint" className="field-hint">
            Sorted alphabetically: a0, a1, b0. Leave it alone unless you are reordering.
          </p>
        </div>
      </div>

      <SaveButton isNew={credential === undefined} />
    </form>
  )
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : isNew ? 'Add credential' : 'Save changes'}
    </button>
  )
}
