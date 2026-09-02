'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { createProjectAction, type CreateProjectResult } from '@/server/actions/project.action'

interface Option {
  id: string
  name: string
}

const initialState: CreateProjectResult = { ok: false, message: '' }

/**
 * Starting a project sheet.
 *
 * Only what a project cannot exist without. Everything else — the narrative,
 * the statistics, the media, and above all the publication permissions — is on
 * the edit screen this redirects to.
 *
 * There is no publish control here on purpose. Publication needs written
 * client clearance, and a form that could create and publish in one action
 * invites doing both without pausing between them.
 */
export function NewProjectForm({
  sectors,
  organisations,
  districts,
}: {
  sectors: Option[]
  organisations: Option[]
  districts: Option[]
}) {
  const [state, formAction] = useActionState(
    async (_previous: CreateProjectResult, formData: FormData) => createProjectAction(formData),
    initialState,
  )

  const error = (name: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[name]

  return (
    <form action={formAction} className="entity-form" noValidate>
      {!state.ok && state.message !== '' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      <div className="field">
        <label htmlFor="name">Project name</label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue=""
          aria-invalid={error('name') !== undefined}
        />
        {error('name') !== undefined && <p className="field-error">{error('name')}</p>}
      </div>

      <div className="field">
        <label htmlFor="slug">Web address</label>
        <input
          id="slug"
          name="slug"
          type="text"
          required
          aria-describedby="slug-hint"
          aria-invalid={error('slug') !== undefined}
        />
        <p id="slug-hint" className="field-hint">
          Lowercase words joined by hyphens — <code>bns-sher-e-bangla</code>. Choose it now; changing it
          after publication breaks every saved link.
        </p>
        {error('slug') !== undefined && <p className="field-error">{error('slug')}</p>}
      </div>

      <div className="field">
        <label htmlFor="clientOrgId">Client</label>
        <select id="clientOrgId" name="clientOrgId" required defaultValue="">
          <option value="" disabled>
            Choose one
          </option>
          {organisations.map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
            </option>
          ))}
        </select>
        <p className="field-hint">
          Missing? Add it under Reference data first — whether a client is a defence or government body is
          set there, and it decides whether imagery needs a clearance document.
        </p>
        {error('clientOrgId') !== undefined && <p className="field-error">{error('clientOrgId')}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="sectorId">Sector</label>
          <select id="sectorId" name="sectorId" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {sectors.map((sector) => (
              <option key={sector.id} value={sector.id}>
                {sector.name}
              </option>
            ))}
          </select>
          {error('sectorId') !== undefined && <p className="field-error">{error('sectorId')}</p>}
        </div>

        <div className="field">
          <label htmlFor="districtId">District</label>
          <select id="districtId" name="districtId" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {districts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </select>
          {error('districtId') !== undefined && <p className="field-error">{error('districtId')}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="sheetTier">Sheet type</label>
          <select id="sheetTier" name="sheetTier" defaultValue="RECORD">
            <option value="RECORD">Record — the facts, briefly</option>
            <option value="FLAGSHIP">Flagship — full narrative</option>
          </select>
          <p className="field-hint">
            A flagship sheet cannot be published until its brief, constraint and delivery sections are
            written. Record is the honest default.
          </p>
        </div>

        <div className="field">
          <label htmlFor="yearStart">Year started</label>
          <input id="yearStart" name="yearStart" type="number" inputMode="numeric" />
        </div>
      </div>

      <p className="form-notice">
        It starts as a draft, with permission set to pending. Nothing appears publicly until you record
        written clearance on the next screen.
      </p>

      <SubmitButton />
    </form>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Creating…' : 'Create project'}
    </button>
  )
}
