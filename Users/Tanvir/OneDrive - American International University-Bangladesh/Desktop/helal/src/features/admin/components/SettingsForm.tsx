'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import type { SiteSetting } from '@/lib/site-settings'
import type { MutationResult } from '@/server/actions/mutation'
import { saveSettingsAction } from '@/server/actions/setting.action'

const initialState: MutationResult = { ok: false, message: '' }

export function SettingsForm({
  settings,
  stored,
}: {
  settings: SiteSetting[]
  stored: Record<string, string>
}) {
  const [state, formAction] = useActionState(
    async (_previous: MutationResult, formData: FormData) => saveSettingsAction(formData),
    initialState,
  )

  const fieldError = (key: string): string | undefined =>
    state.ok ? undefined : state.fieldErrors?.[key]

  return (
    <form action={formAction} className="entity-form" noValidate>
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

      {settings.map((setting) => {
        const value = stored[setting.key] ?? ''
        const unset = value.trim() === ''

        return (
          <div className="field" key={setting.key}>
            <label htmlFor={setting.key}>
              {setting.label}
              {unset && setting.placeholder === true && (
                <span className="field-flag"> · still a placeholder</span>
              )}
            </label>
            <input
              id={setting.key}
              name={setting.key}
              type={setting.type}
              defaultValue={value}
              aria-describedby={`${setting.key}-hint`}
              aria-invalid={fieldError(setting.key) !== undefined}
            />
            <p id={`${setting.key}-hint`} className="field-hint">
              {setting.help}
              {unset && (
                <>
                  {' '}
                  The site currently shows <code>{setting.fallback === '' ? 'nothing' : setting.fallback}</code>.
                </>
              )}
            </p>
            {fieldError(setting.key) !== undefined && (
              <p className="field-error">{fieldError(setting.key)}</p>
            )}
          </div>
        )
      })}

      <SaveButton />
    </form>
  )
}

function SaveButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending} className="button-primary">
      {pending ? 'Saving…' : 'Save settings'}
    </button>
  )
}
