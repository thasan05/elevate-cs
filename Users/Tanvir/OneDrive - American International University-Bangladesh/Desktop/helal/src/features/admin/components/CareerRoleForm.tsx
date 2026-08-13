'use client'

import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { saveCareerRoleAction } from '@/server/actions/career.action'
import type { MutationResult } from '@/server/actions/mutation'

interface CareerRoleFields {
  id: string
  organisationId: string
  title: string
  secondaryTitle: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
  summary: string | null
  achievements: string
  status: string
  sortRank: string
}

interface OrganisationOption {
  id: string
  name: string
  orgType: string
}

const initialState: MutationResult<{ id: string }> = { ok: false, message: '' }

export function CareerRoleForm({
  role,
  organisations,
  nextSortRank,
}: {
  role?: CareerRoleFields
  organisations: OrganisationOption[]
  nextSortRank?: string
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) =>
      saveCareerRoleAction(formData),
    initialState,
  )

  // Same reasoning as the credential form: the end date must become
  // unavailable the moment "current" is ticked, not merely be rejected on save.
  const [isCurrent, setIsCurrent] = useState(role?.isCurrent ?? false)

  const fieldError = (name: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[name]

  return (
    <form action={formAction} className="entity-form" noValidate>
      {role !== undefined && <input type="hidden" name="id" value={role.id} />}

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
        <label htmlFor="title">Job title</label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={role?.title ?? ''}
          aria-invalid={fieldError('title') !== undefined}
        />
        {fieldError('title') !== undefined && <p className="field-error">{fieldError('title')}</p>}
      </div>

      <div className="field">
        <label htmlFor="secondaryTitle">Second title</label>
        <input
          id="secondaryTitle"
          name="secondaryTitle"
          type="text"
          defaultValue={role?.secondaryTitle ?? ''}
          aria-describedby="secondaryTitle-hint"
        />
        <p id="secondaryTitle-hint" className="field-hint">
          For two titles held at once — General Manager (Construction) and Project Director. Leave blank
          otherwise.
        </p>
      </div>

      <div className="field">
        <label htmlFor="organisationId">Organisation</label>
        <select
          id="organisationId"
          name="organisationId"
          required
          defaultValue={role?.organisationId ?? ''}
          aria-invalid={fieldError('organisationId') !== undefined}
        >
          <option value="" disabled>
            Choose one
          </option>
          {organisations.map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
            </option>
          ))}
        </select>
        {fieldError('organisationId') !== undefined && (
          <p className="field-error">{fieldError('organisationId')}</p>
        )}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="startDate">Started</label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            required
            defaultValue={role?.startDate ?? ''}
            aria-invalid={fieldError('startDate') !== undefined}
          />
          {fieldError('startDate') !== undefined && (
            <p className="field-error">{fieldError('startDate')}</p>
          )}
        </div>

        <div className="field">
          <label htmlFor="endDate">Ended</label>
          <input
            id="endDate"
            name="endDate"
            type="date"
            defaultValue={role?.endDate ?? ''}
            disabled={isCurrent}
            aria-describedby="endDate-hint"
            aria-invalid={fieldError('endDate') !== undefined}
          />
          <p id="endDate-hint" className="field-hint">
            {isCurrent ? 'Unavailable while this is marked current.' : 'Leave blank if ongoing.'}
          </p>
          {fieldError('endDate') !== undefined && <p className="field-error">{fieldError('endDate')}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="isCurrent" className="checkbox-label">
          <input
            id="isCurrent"
            name="isCurrent"
            type="checkbox"
            checked={isCurrent}
            onChange={(event) => {
              setIsCurrent(event.target.checked)
            }}
          />{' '}
          This is a current role
        </label>
        <p className="field-hint">
          The timeline measures a current role up to today, so its length stays correct without anyone
          editing it.
        </p>
      </div>

      {/* A disabled input posts nothing, so this carries the value the editor
          actually set. Same defect the project permission fields hit once. */}
      {isCurrent && <input type="hidden" name="isCurrent" value="on" />}

      <div className="field">
        <label htmlFor="summary">Summary</label>
        <textarea
          id="summary"
          name="summary"
          rows={4}
          defaultValue={role?.summary ?? ''}
          aria-describedby="summary-hint"
        />
        <p id="summary-hint" className="field-hint">
          Two or three sentences on the remit — the scale of what you were responsible for, not a list of
          duties.
        </p>
      </div>

      <div className="field">
        <label htmlFor="achievements">Achievements</label>
        <textarea
          id="achievements"
          name="achievements"
          rows={7}
          defaultValue={role?.achievements ?? ''}
          aria-describedby="achievements-hint"
        />
        <p id="achievements-hint" className="field-hint">
          One per line. Blank lines are ignored, and the order here is the order on the page — to move one,
          move the line. Up to 20.
        </p>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={role?.status ?? 'DRAFT'}>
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
            defaultValue={role?.sortRank ?? nextSortRank ?? 'a0'}
            aria-describedby="sortRank-hint"
          />
          <p id="sortRank-hint" className="field-hint">
            Only breaks ties — the timeline orders by start date.
          </p>
        </div>
      </div>

      <SaveButton isNew={role === undefined} />
    </form>
  )
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : isNew ? 'Add role' : 'Save changes'}
    </button>
  )
}
