import type { Metadata } from 'next'
import Link from 'next/link'

import { AttentionQueue } from '@/features/admin/components/AttentionQueue'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getAttentionQueue } from '@/server/repositories/attention.repository'
import { getDashboardSummary } from '@/server/repositories/dashboard.repository'

export const metadata: Metadata = { title: 'Dashboard' }

/**
 * Dashboard.
 *
 * Purpose-built for one person, not a generic collection list. It answers
 * three questions in the order he actually asks them:
 *
 *   1. Is anything waiting on me?     → the attention queue
 *   2. Has anyone been in touch?      → unread enquiries
 *   3. Where was I?                   → recently edited
 *
 * The guard is repeated here even though the layout already ran it. Layout
 * guarding is the default; a page that also asserts its own requirements does
 * not silently become public if the layout is ever restructured.
 */
export default async function AdminDashboard() {
  const session = await requireAdminPage({ returnTo: '/admin' })
  const scope = toViewerScope(session)

  const [attention, summary] = await Promise.all([getAttentionQueue(scope), getDashboardSummary(scope)])

  return (
    <>
      <header className="page-header">
        <h1>Dashboard</h1>
        <p className="page-intro">{firstName(session.name)}, here is where things stand.</p>
      </header>

      <AttentionQueue summary={attention} />

      <section aria-labelledby="enquiries-heading" className="panel">
        <h2 id="enquiries-heading">Enquiries</h2>
        {summary.unreadEnquiries === 0 ? (
          <p>No unread enquiries.</p>
        ) : (
          <p>
            <Link href="/admin/enquiries?status=NEW">
              {summary.unreadEnquiries} unread {summary.unreadEnquiries === 1 ? 'enquiry' : 'enquiries'}
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="recent-heading" className="panel">
        <h2 id="recent-heading">Recently edited</h2>
        {summary.recentlyEdited.length === 0 ? (
          <p>Nothing edited yet.</p>
        ) : (
          <ul className="plain-list">
            {summary.recentlyEdited.map((item) => (
              <li key={item.id}>
                <Link href={`/admin/projects/${item.id}`}>{item.name}</Link>{' '}
                <span className="muted">
                  {/* An absolute date, not "3 days ago". Relative timestamps
                      read as vague in a record that may be referenced when a
                      client asks when something changed. */}
                  · {item.updatedAt.toISOString().slice(0, 10)} · {statusLabel(item.status)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="published-heading" className="panel">
        <h2 id="published-heading">Published</h2>
        <p>
          {summary.publishedProjects} of {summary.totalProjects} projects are live.
        </p>
        {summary.awaitingPermission > 0 && (
          <p>
            {summary.awaitingPermission} are waiting on written permission from a client. That is expected —
            permission has to be asked for before a project can be published.
          </p>
        )}
      </section>
    </>
  )
}

function firstName(fullName: string): string {
  return fullName.split(' ')[0] ?? fullName
}

function statusLabel(status: string): string {
  switch (status) {
    case 'DRAFT':
      return 'Draft'
    case 'IN_REVIEW':
      return 'In review'
    case 'SCHEDULED':
      return 'Scheduled'
    case 'PUBLISHED':
      return 'Published'
    case 'ARCHIVED':
      return 'Archived'
    default:
      return status
  }
}
