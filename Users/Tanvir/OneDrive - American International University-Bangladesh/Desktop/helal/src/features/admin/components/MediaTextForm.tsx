'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { updateMediaTextAction, type UploadResult } from '@/server/actions/media.action'

const initialState: UploadResult = { ok: false, message: '' }

/**
 * Alt text and caption.
 *
 * The two fields are adjacent and are explained in terms of who reads each.
 * Duplicating one into the other is the most common accessibility failure in
 * a media library, and it happens because the difference is never explained —
 * not because anyone disagrees with it.
 */
export function MediaTextForm({
  mediaId,
  altText,
  caption,
  category,
}: {
  mediaId: string
  altText: string | null
  caption: string | null
  category: string
}) {
  const [state, formAction] = useActionState(
    async (_previous: UploadResult, formData: FormData) => updateMediaTextAction(formData),
    initialState,
  )

  const isDocument = category === 'DOCUMENT' || category === 'DRAWING'

  return (
    <section aria-labelledby="text-heading" className="panel">
      <h2 id="text-heading">Description and caption</h2>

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

      {altText === null && !isDocument && (
        <p className="form-notice">This image cannot be published until it has a description.</p>
      )}

      <form action={formAction}>
        <input type="hidden" name="id" value={mediaId} />

        <div className="field">
          <label htmlFor="altText">
            Description
            {!isDocument && <span className="field-required"> Required before publishing</span>}
          </label>
          <input
            id="altText"
            name="altText"
            type="text"
            defaultValue={altText ?? ''}
            maxLength={300}
            aria-describedby="altText-hint"
          />
          <p id="altText-hint" className="field-hint">
            <strong>Read aloud to people using a screen reader.</strong> Describe what the image shows, as you
            would over the phone — “The completed parade ground at BNS Sher-E-Bangla, viewed from the north.”
            Not the filename, and not a title.
          </p>
        </div>

        <div className="field">
          <label htmlFor="caption">Caption</label>
          <input
            id="caption"
            name="caption"
            type="text"
            defaultValue={caption ?? ''}
            maxLength={300}
            aria-describedby="caption-hint"
          />
          <p id="caption-hint" className="field-hint">
            <strong>Printed under the image on the site, for everyone.</strong> Project, phase and year —
            “Parade ground, structural phase, 2022.” Different from the description above: one says what the
            picture <em>is</em>, the other says what it <em>shows</em>.
          </p>
        </div>

        <SaveButton />
      </form>
    </section>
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
