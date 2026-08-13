import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listCareerRolesForAdmin } from '@/server/repositories/career.repository'

export const metadata: Metadata = { title: 'Career' }
export const dynamic = 'force-dynamic'

/**
 * Career roles.
 *
 * The duration column is the one worth having. The public timeline encodes
 * tenure as physical block height, so a role whose dates are wrong is not
 * merely inaccurate — it is visibly the wrong size on the page that carries
 * this site's central claim. Showing the computed figure here is how a mistyped
 * year gets noticed before anyone else sees it.
 */
export default async function CareerPage() {
  const session = await requireAdminPage({ returnTo: '/admin/career' })
  const scope = toViewerScope(session)

  const roles = await listCareerRolesForAdmin(scope)
  const drafts = roles.filter((role) => role.status !== 'PUBLISHED').length

  return (
    <>
      <header className="page-header">
        <h1>Career</h1>
        <p className="page-intro">
          {roles.length} role{roles.length === 1 ? '' : 's'}
          {drafts > 0 && <> · {drafts} not yet published</>}
        </p>
      </header>

      <p className="admin-actions">
        <Link href="/admin/career/new" className="button-primary">
          Add a role
        </Link>
      </p>

      {roles.length === 0 ? (
        <p className="empty-state">No roles yet.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Career roles, most recent first. Columns: title, organisation, dates, length, achievements,
            status.
          </caption>
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Organisation</th>
              <th scope="col">Dates</th>
              <th scope="col">Length</th>
              <th scope="col">Points</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <th scope="row">
                  <Link href={`/admin/career/${role.id}`}>{role.title}</Link>
                  {role.secondaryTitle !== null && (
                    <span className="muted"> · {role.secondaryTitle}</span>
                  )}
                </th>
                <td>{role.organisation.shortName ?? role.organisation.name}</td>
                <td>
                  {formatYear(role.startDate)} –{' '}
                  {role.endDate === null ? (
                    <span className="muted">present</span>
                  ) : (
                    formatYear(role.endDate)
                  )}
                </td>
                <td>{describeMonths(role.durationMonths)}</td>
                <td>
                  {role._count.achievements === 0 ? (
                    <span className="muted">none</span>
                  ) : (
                    role._count.achievements
                  )}
                </td>
                <td>
                  {role.status === 'PUBLISHED' ? 'Published' : <span className="muted">Draft</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function formatYear(date: Date): string {
  return String(date.getUTCFullYear())
}

/** Years and months, not a raw month count — "97" means nothing at a glance. */
function describeMonths(months: number): string {
  const years = Math.floor(months / 12)
  const remainder = months % 12

  if (years === 0) return `${String(remainder)} mo`
  if (remainder === 0) return `${String(years)} yr`

  return `${String(years)} yr ${String(remainder)} mo`
}
