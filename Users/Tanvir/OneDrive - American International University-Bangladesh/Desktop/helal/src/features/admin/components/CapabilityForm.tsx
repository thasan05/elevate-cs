'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { saveCapabilityAction } from '@/server/actions/capability.action'
import type { MutationResult } from '@/server/actions/mutation'

interface CapabilityFields {
  id: string
  name: string
  slug: string
  method: string
  status: string
  sortRank: string
  projectIds: string[]
}

interface ProjectOption {
  id: string
  name: string
  status: string
}

const initialState: MutationResult<{ id: string }> = { ok: false, message: '' }

export function CapabilityForm({
  capability,
  projects,
  nextSortRank,
}: {
  capability?: CapabilityFields
  projects: ProjectOption[]
  nextSortRank?: string
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) =>
      saveCapabilityAction(formData),
    initialState,
  )

  const fieldError = (name: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[name]

  const linked = new Set(capability?.projectIds ?? [])

  return (
    <form action={formAction} className="entity-form" noValidate>
      {capability !== undefined && <input type="hidden" name="id" value={capability.id} />}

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
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={capability?.name ?? ''}
          aria-invalid={fieldError('name') !== undefined}
        />
        {fieldError('name') !== undefined && <p className="field-error">{fieldError('name')}</p>}
      </div>

      <div className="field">
        <label htmlFor="slug">Web address</label>
        <input
          id="slug"
          name="slug"
          type="text"
          required
          defaultValue={capability?.slug ?? ''}
          aria-describedby="slug-hint"
          aria-invalid={fieldError('slug') !== undefined}
        />
        <p id="slug-hint" className="field-hint">
          Lowercase words joined by hyphens. Once this is published, changing it breaks every link anyone
          has saved — so it is typed deliberately rather than generated from the name.
        </p>
        {fieldError('slug') !== undefined && <p className="field-error">{fieldError('slug')}</p>}
      </div>

      <div className="field">
        <label htmlFor="method">How this is done</label>
        <textarea
          id="method"
          name="method"
          rows={5}
          defaultValue={capability?.method ?? ''}
          aria-describedby="method-hint"
        />
        <p id="method-hint" className="field-hint">
          The approach, in a few sentences. What someone hiring for this would want to know about how you go
          about it.
        </p>
      </div>

      <fieldset className="field">
        <legend>Evidence</legend>
        <p className="field-hint">
          The projects that prove this capability. A claim with nothing behind it is a CV bullet — these
          links are what make it checkable. Unpublished projects can be ticked now; they appear on the
          public page only once the sheet itself is live.
        </p>

        {projects.length === 0 ? (
          <p className="empty-state">There are no projects to link yet.</p>
        ) : (
          <ul className="checkbox-list">
            {projects.map((project) => (
              <li key={project.id}>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="projectIds"
                    value={project.id}
                    defaultChecked={linked.has(project.id)}
                  />{' '}
                  {project.name}
                  {project.status !== 'PUBLISHED' && <span className="muted"> · draft</span>}
                </label>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <div className="field-row">
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={capability?.status ?? 'DRAFT'}>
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
            defaultValue={capability?.sortRank ?? nextSortRank ?? 'a0'}
            aria-describedby="sortRank-hint"
          />
          <p id="sortRank-hint" className="field-hint">
            Sorted alphabetically: a0, a1, b0.
          </p>
        </div>
      </div>

      <SaveButton isNew={capability === undefined} />
    </form>
  )
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : isNew ? 'Add capability' : 'Save changes'}
    </button>
  )
}
