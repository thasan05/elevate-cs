import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listEnquiries } from '@/server/repositories/enquiry.repository'

export const metadata: Metadata = { title: 'Enquiries' }
export const dynamic = 'force-dynamic'

/**
 * Enquiries.
 *
 * The site's only conversion path, so this list carries one piece of
 * information a generic inbox would not: WHICH PAGE the enquiry came from.
 *
 * Over time that is the most strategically useful data the system produces —
 * it tells the client which projects and which capabilities actually generate
 * work, which is something he currently has no way to know.
 */
export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string }>
}) {
  const session = await requireAdminPage({ returnTo: '/admin/enquiries' })
  const scope = toViewerScope(session)
  const params = await searchParams

  const enquiries = await listEnquiries(scope, {
    status: params.status,
    type: params.type,
  })

  const unread = enquiries.filter((enquiry) => enquiry.status === 'NEW').length

  return (
    <>
      <header className="page-header">
        <h1>Enquiries</h1>
        <p className="page-intro">
          {enquiries.length} total{unread > 0 && <> · {unread} unread</>}
        </p>
      </header>

      <form method="get" className="filter-bar" role="search">
        <div className="field field-inline">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={params.status ?? ''}>
            <option value="">All</option>
            <option value="NEW">Unread</option>
            <option value="READ">Read</option>
            <option value="RESPONDED">Responded</option>
            <option value="ARCHIVED">Archived</option>
            <option value="SPAM">Suspected spam</option>
          </select>
        </div>

        <div className="field field-inline">
          <label htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={params.type ?? ''}>
            <option value="">All</option>
            <option value="CONSULTING">Consulting</option>
            <option value="DELIVERY">Project delivery</option>
            <option value="SPEAKING">Speaking</option>
            <option value="MEDIA">Media</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <button type="submit" className="button-secondary">
          Apply
        </button>
      </form>

      {enquiries.length === 0 ? (
        <p className="empty-state">No enquiries match these filters.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Enquiries, newest first. Columns: organisation, type, source page, status, received.
          </caption>
          <thead>
            <tr>
              <th scope="col">From</th>
              <th scope="col">Type</th>
              <th scope="col">Came from</th>
              <th scope="col">Status</th>
              <th scope="col">Received</th>
            </tr>
          </thead>
          <tbody>
            {enquiries.map((enquiry) => (
              <tr key={enquiry.id}>
                <th scope="row">
                  <Link href={`/admin/enquiries/${enquiry.id}`}>{enquiry.organisation}</Link>
                  {/* The person's name is secondary to the organisation, which
                      is how this audience is actually evaluated and recalled. */}
                  <span className="muted"> · {enquiry.name}</span>
                </th>
                <td>{typeLabel(enquiry.type)}</td>
                <td>
                  {enquiry.sourceProject !== null ? (
                    <Link href={`/admin/projects/${enquiry.sourceProject.id}`}>
                      {enquiry.sourceProject.name}
                    </Link>
                  ) : (
                    <span className="muted">{enquiry.sourcePage ?? 'Contact page'}</span>
                  )}
                </td>
                <td>{statusLabel(enquiry.status)}</td>
                <td>
                  <time dateTime={enquiry.createdAt.toISOString()}>
                    {enquiry.createdAt.toISOString().slice(0, 10)}
                  </time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function typeLabel(type: string): string {
  const labels: Record<string, string> = {
    CONSULTING: 'Consulting',
    DELIVERY: 'Project delivery',
    SPEAKING: 'Speaking',
    MEDIA: 'Media',
    OTHER: 'Other',
  }
  return labels[type] ?? type
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    NEW: 'Unread',
    READ: 'Read',
    RESPONDED: 'Responded',
    ARCHIVED: 'Archived',
    // Never "Spam" flatly — a false positive here is a lost Ministry enquiry,
    // and the wording should invite a second look rather than close it off.
    SPAM: 'Suspected spam',
  }
  return labels[status] ?? status
}
