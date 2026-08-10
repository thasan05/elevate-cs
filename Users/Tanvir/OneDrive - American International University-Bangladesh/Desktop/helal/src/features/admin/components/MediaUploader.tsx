'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { uploadMediaAction, type UploadResult } from '@/server/actions/media.action'

/**
 * Upload form.
 *
 * The interesting decision is what happens AFTER a successful upload: when
 * embedded metadata was removed, the result says so.
 *
 * That is not a technical detail dressed up as a feature. The person using
 * this uploads aerial photographs of cantonments and a naval base. Telling him
 * plainly that GPS data was found and removed does two things: it makes an
 * invisible control visible, and it teaches him that the original files on his
 * own laptop still carry it — which is the part no software can fix for him.
 */

const initialState: UploadResult = { ok: false, message: '' }

export function MediaUploader() {
  const [state, formAction] = useActionState(
    async (_previous: UploadResult, formData: FormData) => uploadMediaAction(formData),
    initialState,
  )

  return (
    <section aria-labelledby="upload-heading" className="panel">
      <h2 id="upload-heading">Upload</h2>

      {!state.ok && state.message !== '' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      {state.ok && (
        <div role="status" className="form-notice">
          <p>Uploaded.</p>
          {state.strippedMetadata.length > 0 && (
            <p>
              This file contained embedded camera data
              {state.strippedMetadata.includes('exif') && <> — which can include GPS coordinates</>}. It has
              been removed from the copy on the website.{' '}
              <strong>The original file on your computer still contains it</strong>, so take care when sending
              it by email or sharing it directly.
            </p>
          )}
        </div>
      )}

      <form action={formAction} className="upload-form">
        <div className="field">
          <label htmlFor="file">File</label>
          <input
            id="file"
            name="file"
            type="file"
            required
            // A hint, not a control. The server identifies the real type from
            // the file's magic bytes — an `accept` attribute is trivially
            // bypassed and is only here so the picker opens sensibly.
            accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
            aria-describedby="file-hint"
          />
          <p id="file-hint" className="field-hint">
            Photographs up to 25 MB, PDFs up to 50 MB.
          </p>
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue="CONSTRUCTION" required>
            <option value="ARCHITECTURE">Architecture — completed buildings</option>
            <option value="CONSTRUCTION">Construction — work in progress</option>
            <option value="AERIAL">Aerial — drone photography</option>
            <option value="DETAIL">Detail — materials, textures, fittings</option>
            <option value="PROCESS">Process — site meetings, coordination</option>
            <option value="PORTRAIT">Portrait — people</option>
            <option value="DRAWING">Drawing — plans and technical documents</option>
            <option value="DOCUMENT">Document — letters, clearances, PDFs</option>
          </select>
          <p className="field-hint">
            Drawings and documents are stored privately and are never publicly listed.
          </p>
        </div>

        <div className="field">
          <label htmlFor="altText">Description</label>
          <input id="altText" name="altText" type="text" maxLength={300} aria-describedby="altText-hint" />
          <p id="altText-hint" className="field-hint">
            One sentence describing what the image shows, as you would say it over the phone. Read aloud to
            people using a screen reader. You can add it later, but it is needed before the image can be
            published.
          </p>
        </div>

        <div className="field">
          <label htmlFor="caption">Caption</label>
          <input id="caption" name="caption" type="text" maxLength={300} aria-describedby="caption-hint" />
          <p id="caption-hint" className="field-hint">
            Shown under the image on the site — project, phase and year. Different from the description above,
            which is for accessibility.
          </p>
        </div>

        <UploadButton />
      </form>
    </section>
  )
}

function UploadButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="button-primary">
      {/* Processing a large image takes a few seconds — re-encoding, stripping
          and verifying are real work. The label says what is happening rather
          than leaving a silent disabled button. */}
      {pending ? 'Processing…' : 'Upload'}
    </button>
  )
}
