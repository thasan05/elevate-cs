'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import type { PageBlock } from '@/lib/page-blocks'
import type { MutationResult } from '@/server/actions/mutation'
import { savePageContentAction } from '@/server/actions/page-content.action'

const initialState: MutationResult<{ key: string }> = { ok: false, message: '' }

/**
 * One labelled field per block.
 *
 * Fields are left EMPTY where nothing has been written, rather than pre-filled
 * with the fallback. Pre-filling would hide which passages are still
 * outstanding, and worse, a save would store the placeholder as though he had
 * read and approved it.
 */
export function PageContentForm({
  pageKey,
  blocks,
  stored,
  status,
}: {
  pageKey: string
  blocks: PageBlock[]
  stored: Record<string, string>
  status: string
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult<{ key: string }>, formData: FormData) =>
      savePageContentAction(formData),
    initialState,
  )

  return (
    <form action={formAction} className="entity-form" noValidate>
      <input type="hidden" name="key" value={pageKey} />

      {!state.ok && state.message !== '' && (
        <p role="alert" className="form-error">
          {state.message}
        </p>
      )}

      {state.ok && (
        <p role="status" className="form-notice">
          Saved. The page updates immediately.
        </p>
      )}

      {blocks.map((block) => {
        const value = stored[block.id] ?? ''
        const written = value.trim() !== ''

        return (
          <div className="field" key={block.id}>
            <label htmlFor={`block.${block.id}`}>
              {block.label}
              {!written && <span className="field-flag"> · not written yet</span>}
            </label>

            {block.multiline === true ? (
              <textarea
                id={`block.${block.id}`}
                name={`block.${block.id}`}
                rows={5}
                defaultValue={value}
                aria-describedby={`${block.id}-hint`}
              />
            ) : (
              <input
                id={`block.${block.id}`}
                name={`block.${block.id}`}
                type="text"
                defaultValue={value}
                aria-describedby={`${block.id}-hint`}
              />
            )}

            <p id={`${block.id}-hint`} className="field-hint">
              {block.help}
              {!written && (
                <>
                  {' '}
                  Until this is written, the page shows a marked placeholder — visible to anyone who visits.
                </>
              )}
            </p>
          </div>
        )
      })}

      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status}>
          <option value="DRAFT">Draft — the page keeps its current text</option>
          <option value="PUBLISHED">Published — these words go live</option>
        </select>
        <p className="field-hint">
          Saving as a draft keeps your edits without changing the site, so you can write a passage over
          several sittings.
        </p>
      </div>

      <SaveButton />
    </form>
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
