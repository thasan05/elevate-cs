'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { saveDownloadAction } from '@/server/actions/download.action'
import type { MutationResult } from '@/server/actions/mutation'

interface DownloadFields {
  id: string
  title: string
  slug: string
  mediaId: string | null
  status: string
  version: number
}

interface DocumentOption {
  id: string
  filename: string
  filesize: number
}

const initialState: MutationResult<{ id: string }> = { ok: false, message: '' }

export function DownloadForm({
  download,
  documents,
}: {
  download?: DownloadFields
  documents: DocumentOption[]
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ id: string }>, formData: FormData) =>
      saveDownloadAction(formData),
    initialState,
  )

  const fieldError = (name: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[name]

  return (
    <form action={formAction} className="entity-form" noValidate>
      {download !== undefined && <input type="hidden" name="id" value={download.id} />}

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
          defaultValue={download?.title ?? ''}
          aria-describedby="title-hint"
          aria-invalid={fieldError('title') !== undefined}
        />
        <p id="title-hint" className="field-hint">
          What this is, from the reader&rsquo;s side — &ldquo;Professional profile&rdquo;, not
          &ldquo;CV_final_v3&rdquo;.
        </p>
        {fieldError('title') !== undefined && <p className="field-error">{fieldError('title')}</p>}
      </div>

      <div className="field">
        <label htmlFor="slug">Web address</label>
        <input
          id="slug"
          name="slug"
          type="text"
          required
          defaultValue={download?.slug ?? ''}
          aria-describedby="slug-hint"
          aria-invalid={fieldError('slug') !== undefined}
        />
        <p id="slug-hint" className="field-hint">
          The link people save and share. Replacing the file below does not change it, which is the point —
          somebody who bookmarked this months ago still gets the current version.
        </p>
        {fieldError('slug') !== undefined && <p className="field-error">{fieldError('slug')}</p>}
      </div>

      <div className="field">
        <label htmlFor="mediaId">File</label>
        <select id="mediaId" name="mediaId" defaultValue={download?.mediaId ?? ''}>
          <option value="">No file yet</option>
          {documents.map((document) => (
            <option key={document.id} value={document.id}>
              {document.filename} · {formatBytes(document.filesize)}
            </option>
          ))}
        </select>
        <p className="field-hint">
          Upload the file in Media first, then choose it here.
          {download !== undefined && <> Currently at version {download.version}.</>} Changing it raises the
          version; renaming or republishing does not.
        </p>
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={download?.status ?? 'DRAFT'}>
          <option value="DRAFT">Draft — not downloadable</option>
          <option value="PUBLISHED">Published — anyone with the link can download it</option>
        </select>
        <p className="field-hint">
          A published download with no file attached returns a &ldquo;not found&rdquo; page rather than a
          broken file.
        </p>
      </div>

      <SaveButton isNew={download === undefined} />
    </form>
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : isNew ? 'Add download' : 'Save changes'}
    </button>
  )
}
