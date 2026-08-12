import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listCredentialsForAdmin } from '@/server/repositories/credential.repository'

export const metadata: Metadata = { title: 'Credentials' }
export const dynamic = 'force-dynamic'

/**
 * Credentials.
 *
 * Grouped by type rather than listed flat, because that is how they are read
 * on the public page and how the client thinks about them — a degree and a
 * membership are not comparable items in a single ranking.
 */
export default async function CredentialsPage() {
  const session = await requireAdminPage({ returnTo: '/admin/credentials' })
  const scope = toViewerScope(session)

  const credentials = await listCredentialsForAdmin(scope)

  const groups = [
    { kind: 'EDUCATION', heading: 'Education' },
    { kind: 'CERTIFICATION', heading: 'Certification' },
    { kind: 'MEMBERSHIP', heading: 'Membership' },
  ]

  const drafts = credentials.filter((credential) => credential.status !== 'PUBLISHED').length

  return (
    <>
      <header className="page-header">
        <h1>Credentials</h1>
        <p className="page-intro">
          {credentials.length} total{drafts > 0 && <> · {drafts} not yet published</>}
        </p>
      </header>

      <p className="admin-actions">
        <Link href="/admin/credentials/new" className="button-primary">
          Add a credential
        </Link>
      </p>

      {credentials.length === 0 ? (
        <p className="empty-state">No credentials yet.</p>
      ) : (
        groups.map((group) => {
          const rows = credentials.filter((credential) => credential.kind === group.kind)
          if (rows.length === 0) return null

          return (
            <section key={group.kind} className="panel" aria-labelledby={`group-${group.kind}`}>
              <h2 id={`group-${group.kind}`}>{group.heading}</h2>

              <table className="data-table">
                <caption className="visually-hidden">
                  {group.heading} credentials. Columns: title, institution, years, status.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Title</th>
                    <th scope="col">Institution</th>
                    <th scope="col">Years</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((credential) => (
                    <tr key={credential.id}>
                      <th scope="row">
                        <Link href={`/admin/credentials/${credential.id}`}>{credential.title}</Link>
                      </th>
                      <td>{credential.institution}</td>
                      <td>{formatYears(credential)}</td>
                      <td>
                        {credential.status === 'PUBLISHED' ? (
                          'Published'
                        ) : (
                          <span className="muted">Draft</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        })
      )}
    </>
  )
}

/**
 * "In progress" is never rendered as a year range.
 *
 * The whole reason `isInProgress` exists is that "2026" beside a certification
 * reads as held. It has to say so in words, here as much as on the public page.
 */
function formatYears(credential: {
  yearStart: number | null
  yearEnd: number | null
  isInProgress: boolean
}): string {
  if (credential.isInProgress) {
    return credential.yearStart === null
      ? 'In progress'
      : `In progress — since ${String(credential.yearStart)}`
  }

  if (credential.yearStart === null && credential.yearEnd === null) return '—'
  if (credential.yearEnd === null) return `${String(credential.yearStart)}–`
  if (credential.yearStart === null) return String(credential.yearEnd)
  if (credential.yearStart === credential.yearEnd) return String(credential.yearEnd)

  return `${String(credential.yearStart)}–${String(credential.yearEnd)}`
}
