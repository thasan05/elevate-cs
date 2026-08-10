'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import type { UserRole } from '@prisma/client'

import { saveProjectAction } from '@/server/actions/project.action'
import type { ActionResult } from '@/server/actions/project.action'

import { PermissionFields } from './PermissionFields'

/**
 * Project edit form.
 *
 * The `expectedUpdatedAt` hidden field is the optimistic lock. It is refreshed
 * from the server response after every successful save, so an editor can make
 * several edits in a row without reloading — but a change made by someone else
 * in between still triggers the conflict message.
 *
 * On conflict the form is NOT reset. The editor's text stays exactly where it
 * is; only a warning appears. Discarding someone's unsaved work in order to
 * show them a warning about losing work is the wrong way round.
 */

export interface ProjectFormProps {
  role: UserRole
  project: {
    id: string
    updatedAt: string
    name: string
    scopeSummary: string | null
    locationDetail: string | null
    roleHeld: string | null
    yearStart: number | null
    yearEnd: number | null
    sheetTier: 'FLAGSHIP' | 'RECORD'
    textPermission: string
    imageryPermission: string
    permissionNote: string | null
    clearanceMediaId: string | null
  }
  client: { name: string; isDefence: boolean; isGovernment: boolean }
}

const initialState: ActionResult = { ok: true, updatedAt: '' }

export function ProjectForm({ role, project, client }: ProjectFormProps) {
  const [state, formAction] = useActionState(
    async (_previous: ActionResult, formData: FormData) => saveProjectAction(formData),
    initialState,
  )

  const errors = state.ok ? {} : state.fieldErrors
  const formError = state.ok ? undefined : state.formError
  const conflict = errors._form

  // Server wins after a successful save; otherwise keep the value the form
  // loaded with, so a failed save does not break the next attempt's lock.
  const lockValue = state.ok && state.updatedAt !== '' ? state.updatedAt : project.updatedAt

  return (
    <form action={formAction} className="project-form" noValidate>
      <input type="hidden" name="id" value={project.id} />
      <input type="hidden" name="expectedUpdatedAt" value={lockValue} />

      {conflict !== undefined && (
        <p role="alert" className="form-error">
          {conflict}
        </p>
      )}

      {formError !== undefined && (
        <p role="alert" className="form-error">
          {formError}
        </p>
      )}

      {state.ok && state.updatedAt !== '' && (
        <p role="status" className="form-notice">
          Saved.
        </p>
      )}

      <fieldset>
        <legend>Project</legend>

        <Field name="name" label="Project name" defaultValue={project.name} error={errors.name} required />

        <Field
          name="locationDetail"
          label="Location"
          defaultValue={project.locationDetail ?? ''}
          error={errors.locationDetail}
          hint="As you would write it on a drawing — “Kolapara, Patuakhali”."
        />

        <Field
          name="roleHeld"
          label="Your role on this project"
          defaultValue={project.roleHeld ?? ''}
          error={errors.roleHeld}
        />

        <Field
          name="scopeSummary"
          label="Scope, in one sentence"
          defaultValue={project.scopeSummary ?? ''}
          error={errors.scopeSummary}
          hint="What was built. “Twelve buildings, a parade ground, a helipad and a mosque.”"
        />

        <div className="field-row">
          <Field
            name="yearStart"
            label="Year started"
            type="number"
            defaultValue={project.yearStart?.toString() ?? ''}
            error={errors.yearStart}
            hint="Leave blank if you are not certain."
          />
          <Field
            name="yearEnd"
            label="Year completed"
            type="number"
            defaultValue={project.yearEnd?.toString() ?? ''}
            error={errors.yearEnd}
            hint="Leave blank if you are not certain."
          />
        </div>

        <div className="field">
          <label htmlFor="sheetTier">Page depth</label>
          <select id="sheetTier" name="sheetTier" defaultValue={project.sheetTier}>
            <option value="RECORD">Record — the facts</option>
            <option value="FLAGSHIP">Flagship — the full story</option>
          </select>
          <p className="field-hint">
            A flagship page needs all three story sections written before it can be published. A record page
            is complete with the facts alone — and a short complete entry reads better than a half-written
            case study.
          </p>
          {errors.sheetTier !== undefined && (
            <p role="alert" className="field-error">
              {errors.sheetTier}
            </p>
          )}
        </div>
      </fieldset>

      <PermissionFields
        role={role}
        values={{
          textPermission: project.textPermission,
          imageryPermission: project.imageryPermission,
          permissionNote: project.permissionNote,
          clearanceMediaId: project.clearanceMediaId,
        }}
        client={client}
        errors={errors}
      />

      <SaveButton />
    </form>
  )
}

function Field({
  name,
  label,
  defaultValue,
  error,
  hint,
  type = 'text',
  required = false,
}: {
  name: string
  label: string
  defaultValue: string
  // `| undefined` is explicit because `exactOptionalPropertyTypes` is on:
  // "may be absent" and "may be present and undefined" are different types,
  // and a value read out of a `Record<string, string>` is the second.
  error?: string | undefined
  hint?: string | undefined
  type?: string | undefined
  required?: boolean | undefined
}) {
  const hintId = `${name}-hint`
  const errorId = `${name}-error`

  const describedBy = [hint === undefined ? null : hintId, error === undefined ? null : errorId]
    .filter((id): id is string => id !== null)
    .join(' ')

  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {/* The word, not an asterisk. An asterisk assumes a legend the user
            never reads, and marking OPTIONAL fields reduces abandonment more
            than marking required ones. */}
        {required ? <span className="field-required"> Required</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        {...(describedBy === '' ? {} : { 'aria-describedby': describedBy })}
        {...(error === undefined ? {} : { 'aria-invalid': true })}
      />
      {hint !== undefined && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error !== undefined && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : 'Save'}
    </button>
  )
}
