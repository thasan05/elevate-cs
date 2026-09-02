'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import type { MutationResult } from '@/server/actions/mutation'
import {
  saveDistrictAction,
  saveOrganisationAction,
  saveSectorAction,
} from '@/server/actions/taxonomy.action'

const initialState: MutationResult<{ id: string }> = { ok: false, message: '' }

function Feedback({ state }: { state: MutationResult<{ id: string }> }) {
  if (state.ok) {
    return (
      <p role="status" className="form-notice">
        Saved.
      </p>
    )
  }

  if (state.message === '') return null

  return (
    <p role="alert" className="form-error">
      {state.message}
    </p>
  )
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : label}
    </button>
  )
}

/**
 * Organisations.
 *
 * The two flags are the reason this form has a warning on it. `isDefence` and
 * `isGovernment` are read by a database trigger: imagery for a project whose
 * client carries either one cannot be published without an attached clearance
 * document. Getting them wrong does not mislabel a row — it disarms a control
 * that exists to stop a naval base being published without written permission.
 */
export function OrganisationForm({ canEditFlags }: { canEditFlags: boolean }) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) =>
      saveOrganisationAction(formData),
    initialState,
  )

  return (
    <form action={formAction} className="entity-form" noValidate>
      <Feedback state={state} />

      <div className="field">
        <label htmlFor="org-name">Name</label>
        <input id="org-name" name="name" type="text" required />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="org-shortName">Short name</label>
          <input id="org-shortName" name="shortName" type="text" aria-describedby="org-shortName-hint" />
          <p id="org-shortName-hint" className="field-hint">
            Used where space is tight — &ldquo;BGB&rdquo; for Border Guard Bangladesh.
          </p>
        </div>

        <div className="field">
          <label htmlFor="org-slug">Web address</label>
          <input id="org-slug" name="slug" type="text" required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="org-orgType">Relationship</label>
        <select id="org-orgType" name="orgType" defaultValue="CLIENT">
          <option value="CLIENT">Client — they commissioned work</option>
          <option value="EMPLOYER">Employer — he worked for them</option>
          <option value="BOTH">Both</option>
        </select>
      </div>

      {canEditFlags && (
        <fieldset className="field">
          <legend>Clearance</legend>
          <p className="field-hint">
            Tick either of these and the site will refuse to publish imagery for their projects until a
            signed clearance document is attached. That refusal is the point — leave them ticked.
          </p>

          <label htmlFor="org-isDefence" className="checkbox-label">
            <input id="org-isDefence" name="isDefence" type="checkbox" /> Defence organisation
          </label>

          <label htmlFor="org-isGovernment" className="checkbox-label">
            <input id="org-isGovernment" name="isGovernment" type="checkbox" /> Government body
          </label>
        </fieldset>
      )}

      <Submit label="Add organisation" />
    </form>
  )
}

export function SectorForm({ nextSortRank }: { nextSortRank: string }) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) => saveSectorAction(formData),
    initialState,
  )

  return (
    <form action={formAction} className="entity-form" noValidate>
      <Feedback state={state} />

      <div className="field-row">
        <div className="field">
          <label htmlFor="sector-name">Name</label>
          <input id="sector-name" name="name" type="text" required />
        </div>

        <div className="field">
          <label htmlFor="sector-slug">Web address</label>
          <input id="sector-slug" name="slug" type="text" required />
        </div>
      </div>

      <input type="hidden" name="sortRank" value={nextSortRank} />

      <Submit label="Add sector" />
    </form>
  )
}

export function DistrictForm() {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) => saveDistrictAction(formData),
    initialState,
  )

  return (
    <form action={formAction} className="entity-form" noValidate>
      <Feedback state={state} />

      <div className="field-row">
        <div className="field">
          <label htmlFor="district-name">District</label>
          <input id="district-name" name="name" type="text" required />
        </div>

        <div className="field">
          <label htmlFor="district-division">Division</label>
          <input id="district-division" name="division" type="text" required />
        </div>
      </div>

      <div className="field">
        <label htmlFor="district-slug">Web address</label>
        <input id="district-slug" name="slug" type="text" required />
      </div>

      <Submit label="Add district" />
    </form>
  )
}
