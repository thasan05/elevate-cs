'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'

import { ENQUIRY_TYPES, MIN_COMPLETION_MS } from '../schema'
import { submitEnquiryAction, type EnquiryResult } from '@/server/actions/enquiry.action'

/**
 * Enquiry form — the site's only conversion path.
 *
 * SEVEN FIELDS. Phase 3 fixed that number deliberately: an eleven-field form
 * is a bureaucratic experience, and every additional field costs completions
 * from exactly the senior audience this exists to reach.
 *
 * Conventions that are not negotiable here:
 *   • Persistent visible labels. Never placeholder-as-label — it fails memory,
 *     zoom and every screen reader.
 *   • `Required` / `Optional` as WORDS, not asterisks. An asterisk assumes a
 *     legend nobody reads, and marking optional fields reduces abandonment
 *     more than marking required ones.
 *   • Validation on blur, never on keystroke.
 *   • No CAPTCHA. An accessibility barrier, and an insult to a Ministry
 *     official. The honeypot, the timing heuristic and the rate limits carry
 *     that load instead.
 *   • Success REPLACES the form in place. Never a toast — a toast for a
 *     submitted enquiry is dismissive.
 */

const initialState: EnquiryResult = { ok: false, fieldErrors: {} }

const TYPE_LABELS: Record<(typeof ENQUIRY_TYPES)[number], string> = {
  CONSULTING: 'Consulting',
  DELIVERY: 'Project delivery',
  SPEAKING: 'Speaking',
  MEDIA: 'Media',
  OTHER: 'Other',
}

export interface EnquiryFormProps {
  /** Pre-selected from the engagement cards and project sheets. */
  defaultType?: string
  /** Project slug carried in as context when arriving from a sheet. */
  sourceProject?: string
  responseWindow: string
}

export function EnquiryForm({ defaultType, sourceProject, responseWindow }: EnquiryFormProps) {
  const [state, formAction] = useActionState(
    async (_previous: EnquiryResult, formData: FormData) => submitEnquiryAction(formData),
    initialState,
  )

  // Measures how long the form was on screen. A senior professional takes tens
  // of seconds to write an enquiry; a script posts instantly.
  const mountedAt = useRef(Date.now())
  const [elapsed, setElapsed] = useState(String(MIN_COMPLETION_MS + 1))

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed(String(Date.now() - mountedAt.current))
    }, 1_000)
    return () => {
      window.clearInterval(id)
    }
  }, [])

  const errors = state.ok ? {} : state.fieldErrors

  // ── Success: the form is replaced, not supplemented ──────────────────────
  if (state.ok) {
    return (
      <div className="enquiry-success" role="status">
        <h2 className="display-3">Your enquiry has been received.</h2>
        <p className="body-large">
          You can expect a reply within {responseWindow}. A confirmation has been sent to the address
          you gave.
        </p>
        <p className="data enquiry-reference">Reference {state.reference}</p>
      </div>
    )
  }

  return (
    <form action={formAction} className="enquiry-form" noValidate>
      {state.formError !== undefined && (
        <div role="alert" className="form-error">
          <p>{state.formError}</p>
          {/*
            The mailto fallback is not decoration. If this path is broken, a
            serious enquiry must still have somewhere to go — losing one is the
            worst outcome this system can produce.
          */}
          <p className="body-small">
            You can also write directly to{' '}
            <a href="mailto:enquiries@example.com">enquiries@example.com</a>.
          </p>
        </div>
      )}

      {/*
        Enquiry type FIRST, not last. It is the routing decision, it makes the
        form feel shorter by framing it, and it arrives pre-selected when the
        visitor came from an engagement card or a project sheet.
      */}
      <fieldset className="enquiry-types">
        <legend className="field-label">
          What is this about? <span className="field-flag">Required</span>
        </legend>

        <div className="type-options">
          {ENQUIRY_TYPES.map((type) => (
            <label key={type} className="type-option">
              <input type="radio" name="type" value={type} defaultChecked={defaultType === type} required />
              <span>{TYPE_LABELS[type]}</span>
            </label>
          ))}
        </div>

        {errors.type !== undefined && (
          <p role="alert" className="field-error">
            {errors.type}
          </p>
        )}
      </fieldset>

      <Field name="name" label="Your name" error={errors.name} required autoComplete="name" />

      <Field
        name="organisation"
        label="Organisation"
        error={errors.organisation}
        required
        autoComplete="organization"
        // Deliberate friction, and the only place it is added. It slightly
        // reduces volume and materially raises quality.
        hint="Ministry, department, firm or company."
      />

      <Field
        name="roleTitle"
        label="Your role"
        error={errors.roleTitle}
        autoComplete="organization-title"
        optional
      />

      <Field name="email" label="Email" type="email" error={errors.email} required autoComplete="email" />

      <Field
        name="phone"
        label="Phone"
        type="tel"
        error={errors.phone}
        autoComplete="tel"
        optional
        hint="Any format."
      />

      <div className="field">
        <label htmlFor="message" className="field-label">
          Your enquiry <span className="field-flag">Required</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={5000}
          required
          aria-describedby="message-hint"
          {...(errors.message === undefined ? {} : { 'aria-invalid': true })}
        />
        <p id="message-hint" className="field-hint">
          What you are working on, and how he might help. A few sentences is plenty.
        </p>
        {errors.message !== undefined && (
          <p role="alert" className="field-error">
            {errors.message}
          </p>
        )}
      </div>

      <div className="field field-consent">
        <label className="checkbox-label">
          <input type="checkbox" name="consentPrivacy" value="true" required />
          <span>
            I agree that my details may be stored so this enquiry can be answered.{' '}
            <a href="/privacy">How data is handled</a>.
          </span>
        </label>
        {errors.consentPrivacy !== undefined && (
          <p role="alert" className="field-error">
            {errors.consentPrivacy}
          </p>
        )}
      </div>

      {/*
        Honeypot. Hidden from sight AND from assistive technology — a
        screen-reader user must never encounter it, and `aria-hidden` alone
        would still leave it in the tab order.
      */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <input type="hidden" name="elapsedMs" value={elapsed} />
      <input type="hidden" name="sourcePage" value="/contact" />
      {sourceProject !== undefined && (
        <input type="hidden" name="sourceProjectSlug" value={sourceProject} />
      )}

      <SubmitButton />
    </form>
  )
}

function Field({
  name,
  label,
  error,
  hint,
  type = 'text',
  required = false,
  optional = false,
  autoComplete,
}: {
  name: string
  label: string
  error?: string | undefined
  hint?: string | undefined
  type?: string
  required?: boolean
  optional?: boolean
  autoComplete?: string | undefined
}) {
  const hintId = `${name}-hint`
  const errorId = `${name}-error`

  const describedBy = [hint === undefined ? null : hintId, error === undefined ? null : errorId]
    .filter((id): id is string => id !== null)
    .join(' ')

  return (
    <div className="field">
      <label htmlFor={name} className="field-label">
        {label}
        {required && <span className="field-flag"> Required</span>}
        {optional && <span className="field-flag field-flag-optional"> Optional</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        {...(autoComplete === undefined ? {} : { autoComplete })}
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

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button button-primary enquiry-submit">
      {/* Width is held by CSS so the label swap does not shift the layout. */}
      {pending ? 'Sending…' : 'Send enquiry'}
    </button>
  )
}
