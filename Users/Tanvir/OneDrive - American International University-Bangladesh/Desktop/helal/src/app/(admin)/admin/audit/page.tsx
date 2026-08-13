import type { Metadata } from 'next'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listAuditEntries, listAuditEntityTypes } from '@/server/repositories/audit.repository'

export const metadata: Metadata = { title: 'Audit log' }
export const dynamic = 'force-dynamic'

/**
 * The audit log.
 *
 * Read-only, because it is read-only in the database too — two triggers refuse
 * any update or delete. There is deliberately no "clear" button and no export
 * button here: the first would defeat the point, and the second is a bulk
 * disclosure of who did what, which belongs behind a deliberate, logged
 * operation rather than a link on a page.
 *
 * It exists for the moment somebody asks "who published that?" — usually about
 * a defence project — and the answer has to be checkable rather than
 * remembered.
 */
export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; entityType?: string }>
}) {
  const session = await requireAdminPage({ returnTo: '/admin/audit' })
  const scope = toViewerScope(session)
  const params = await searchParams

  if (session.role !== 'OWNER') {
    return (
      <>
        <header className="page-header">
          <h1>Audit log</h1>
        </header>
        <p className="empty-state">
          Only the Owner can read the audit log. It records what everyone with an account has done,
          including you.
        </p>
      </>
    )
  }

  const [entries, entityTypes] = await Promise.all([
    listAuditEntries(scope, { action: params.action, entityType: params.entityType }),
    listAuditEntityTypes(scope),
  ])

  return (
    <>
      <header className="page-header">
        <h1>Audit log</h1>
        <p className="page-intro">
          {entries.length === 200 ? 'The 200 most recent entries' : `${String(entries.length)} entries`} ·
          newest first
        </p>
      </header>

      <form method="get" className="filter-bar" role="search">
        <div className="field field-inline">
          <label htmlFor="action">Action</label>
          <select id="action" name="action" defaultValue={params.action ?? ''}>
            <option value="">All</option>
            <option value="CREATE">Created</option>
            <option value="UPDATE">Changed</option>
            <option value="PUBLISH">Published</option>
            <option value="UNPUBLISH">Unpublished</option>
            <option value="DELETE">Removed</option>
            <option value="RESTORE">Restored</option>
            <option value="PERMISSION_CHANGE">Permission changed</option>
            <option value="CONSENT_CHANGE">Consent changed</option>
            <option value="LOGIN">Signed in</option>
            <option value="LOGIN_FAILED">Sign-in refused</option>
            <option value="LOGOUT">Signed out</option>
            <option value="EXPORT">Exported</option>
          </select>
        </div>

        <div className="field field-inline">
          <label htmlFor="entityType">Type</label>
          <select id="entityType" name="entityType" defaultValue={params.entityType ?? ''}>
            <option value="">All</option>
            {entityTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="button-secondary">
          Apply
        </button>
      </form>

      {entries.length === 0 ? (
        <p className="empty-state">Nothing matches these filters.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Audit entries, newest first. Columns: when, who, what, and what changed.
          </caption>
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Who</th>
              <th scope="col">What</th>
              <th scope="col">Changed</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <th scope="row">
                  <time dateTime={entry.occurredAt.toISOString()}>
                    {formatDateTime(entry.occurredAt)}
                  </time>
                </th>
                <td>
                  {entry.actor === null ? (
                    // Null is meaningful, not missing. The owner-bootstrap
                    // script has no user behind it, and a failed sign-in has no
                    // authenticated actor by definition.
                    <span className="muted">system</span>
                  ) : (
                    entry.actor.name
                  )}
                </td>
                <td>
                  {actionLabel(entry.action)} <span className="muted">{entry.entityType}</span>
                </td>
                <td className="audit-diff">{describeDiff(entry.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function formatDateTime(value: Date): string {
  // Explicit UTC. A deployment renders on whichever region served the request,
  // and an audit timestamp that shifts with the reader is not evidence.
  return `${value.toISOString().slice(0, 10)}, ${String(value.getUTCHours()).padStart(2, '0')}:${String(
    value.getUTCMinutes(),
  ).padStart(2, '0')} UTC`
}

function actionLabel(action: string): string {
  const labels: Record<string, string> = {
    CREATE: 'Created',
    UPDATE: 'Changed',
    PUBLISH: 'Published',
    UNPUBLISH: 'Unpublished',
    DELETE: 'Removed',
    RESTORE: 'Restored',
    LOGIN: 'Signed in',
    LOGIN_FAILED: 'Sign-in refused',
    LOGOUT: 'Signed out',
    PERMISSION_CHANGE: 'Permission changed',
    CONSENT_CHANGE: 'Consent changed',
    EXPORT: 'Exported',
  }
  return labels[action] ?? action
}

/**
 * Renders the stored diff as "field: before → after".
 *
 * Deliberately not `JSON.stringify`. The person reading this is answering a
 * question about a decision — "was that published with permission?" — and a
 * wall of braces makes them stop reading, which is the same as having no log.
 */
function describeDiff(diff: unknown): string {
  if (diff === null || typeof diff !== 'object' || Array.isArray(diff)) return '—'

  const parts: string[] = []

  for (const [field, change] of Object.entries(diff)) {
    if (change !== null && typeof change === 'object' && 'before' in change && 'after' in change) {
      const { before, after } = change as { before: unknown; after: unknown }
      parts.push(`${field}: ${format(before)} → ${format(after)}`)
      continue
    }

    parts.push(`${field}: ${format(change)}`)
  }

  return parts.length === 0 ? '—' : parts.join(' · ')
}

function format(value: unknown): string {
  if (value === null) return 'none'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return '…'
}
