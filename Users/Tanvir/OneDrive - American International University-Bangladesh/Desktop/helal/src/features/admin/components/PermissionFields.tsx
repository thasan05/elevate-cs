import type { UserRole } from '@prisma/client'

/**
 * Publication permission fields.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE ONLY PART OF THIS CMS WITH CONSEQUENCES OUTSIDE THE WEBSITE.
 *
 * These four fields record a real agreement with a real client. Getting one
 * wrong means publishing a defence or government project without written
 * clearance — which is a client-relationship failure and potentially a legal
 * one, not a content mistake.
 *
 * The interface therefore does three things a normal form field does not:
 *
 *   • It explains what each state MEANS in the client's own terms, not in the
 *     enum's terms. "Pending" reads as though someone is working on it;
 *     "Not yet requested" says what is actually true.
 *   • It shows non-owners the values as read-only rather than hiding them.
 *     An Editor needs to know why a project cannot be published; hiding the
 *     reason makes the system feel arbitrary.
 *   • It states the defence/government clearance rule inline, at the moment
 *     it applies, rather than in documentation nobody opens.
 *
 * Presentation only. Enforcement is `assertMayWriteFields` in the action and
 * a trigger in the database. Disabling an input is a courtesy, not a control.
 * ══════════════════════════════════════════════════════════════════════════
 */

export interface PermissionFieldsProps {
  role: UserRole
  values: {
    textPermission: string
    imageryPermission: string
    permissionNote: string | null
    clearanceMediaId: string | null
  }
  client: { name: string; isDefence: boolean; isGovernment: boolean }
  errors: Record<string, string>
}

const PERMISSION_OPTIONS = [
  {
    value: 'PENDING',
    // Not "Pending" — that implies someone else is progressing it.
    label: 'Not yet requested',
    help: 'You have not asked this client yet. The project cannot be published in this state.',
  },
  {
    value: 'GRANTED',
    label: 'Granted in writing',
    help: 'The client has confirmed, in writing, that this may be published.',
  },
  {
    value: 'RESTRICTED',
    label: 'Restricted by the client',
    help: 'The client has asked you not to publish this. Add a short public note explaining the restriction.',
  },
] as const

export function PermissionFields({ role, values, client, errors }: PermissionFieldsProps) {
  const canEdit = role === 'OWNER'
  const needsClearanceDocument = client.isDefence || client.isGovernment

  return (
    <fieldset className="permission-fieldset">
      <legend>Publication permission</legend>

      {!canEdit && (
        <p className="form-notice" role="note">
          Only the site owner can change these. They record an agreement with {client.name}, not a content
          decision.
        </p>
      )}

      {needsClearanceDocument && (
        <p className="form-notice">
          <strong>{client.name}</strong> is a defence or government client. If you mark imagery as granted,
          you must also attach the letter or email confirming it. If anyone later questions whether permission
          existed, that attachment is the only evidence — a tick-box on its own proves nothing.
        </p>
      )}

      <PermissionSelect
        name="textPermission"
        label="Permission to describe this project"
        value={values.textPermission}
        disabled={!canEdit}
        error={errors.textPermission}
      />

      <PermissionSelect
        name="imageryPermission"
        label="Permission to show photographs"
        value={values.imageryPermission}
        disabled={!canEdit}
        error={errors.imageryPermission}
        hint="A client may be happy for you to name a project but not to show pictures of it. When imagery is restricted, the project still appears in full as text."
      />

      <div className="field">
        <label htmlFor="permissionNote">Public note about the restriction</label>
        <input
          id="permissionNote"
          name="permissionNote"
          type="text"
          defaultValue={values.permissionNote ?? ''}
          disabled={!canEdit}
          maxLength={400}
          aria-describedby="permissionNote-hint"
          {...(errors.permissionNote === undefined
            ? {}
            : { 'aria-invalid': true, 'aria-errormessage': 'permissionNote-error' })}
        />
        <p id="permissionNote-hint" className="field-hint">
          Shown to visitors in place of the gallery. Something like “Imagery restricted by client agreement.”
          It reads as respect for confidentiality, which is exactly what a defence client wants to see.
        </p>
        {errors.permissionNote !== undefined && (
          <p id="permissionNote-error" role="alert" className="field-error">
            {errors.permissionNote}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="clearanceMediaId">Written clearance document</label>
        <input
          id="clearanceMediaId"
          name="clearanceMediaId"
          type="text"
          defaultValue={values.clearanceMediaId ?? ''}
          disabled={!canEdit}
          aria-describedby="clearanceMediaId-hint"
        />
        <p id="clearanceMediaId-hint" className="field-hint">
          {needsClearanceDocument
            ? 'Required before imagery can be granted for this client. Upload the letter or email to Documents first, then paste its reference here.'
            : 'Optional for this client. Useful to keep on record regardless.'}
        </p>
        {errors.clearanceMediaId !== undefined && (
          <p role="alert" className="field-error">
            {errors.clearanceMediaId}
          </p>
        )}
      </div>
    </fieldset>
  )
}

function PermissionSelect({
  name,
  label,
  value,
  disabled,
  error,
  hint,
}: {
  name: string
  label: string
  value: string
  disabled: boolean
  error?: string | undefined
  hint?: string | undefined
}) {
  const hintId = `${name}-hint`
  const errorId = `${name}-error`
  const selected = PERMISSION_OPTIONS.find((option) => option.value === value)

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <select
        id={name}
        name={name}
        defaultValue={value}
        disabled={disabled}
        aria-describedby={hintId}
        {...(error === undefined ? {} : { 'aria-invalid': true, 'aria-errormessage': errorId })}
      >
        {PERMISSION_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <p id={hintId} className="field-hint">
        {/* The meaning of the CURRENT value, always visible. A select whose
            options each need explanation is unusable if the explanation only
            appears while the dropdown is open. */}
        {selected?.help}
        {hint !== undefined && <> {hint}</>}
      </p>

      {error !== undefined && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}

      {/*
        A disabled input posts nothing. Without this the field would arrive
        absent, the schema would reject it, and an Editor could not save the
        form at all — the permission value must round-trip unchanged so the
        server-side diff correctly sees "no change".
      */}
      {disabled && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
