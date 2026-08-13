import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listCapabilitiesForAdmin } from '@/server/repositories/capability.repository'

export const metadata: Metadata = { title: 'Expertise' }
export const dynamic = 'force-dynamic'

/**
 * Capabilities.
 *
 * The evidence count is the column that matters. A capability with no linked
 * projects is the exact failure Phase 2 rejected — a claim with nothing behind
 * it — so it is called out here rather than left to be noticed on the public
 * page.
 */
export default async function ExpertisePage() {
  const session = await requireAdminPage({ returnTo: '/admin/expertise' })
  const scope = toViewerScope(session)

  const capabilities = await listCapabilitiesForAdmin(scope)
  const unevidenced = capabilities.filter((capability) => capability._count.projects === 0).length

  return (
    <>
      <header className="page-header">
        <h1>Expertise</h1>
        <p className="page-intro">
          {capabilities.length} capabilit{capabilities.length === 1 ? 'y' : 'ies'}
          {unevidenced > 0 && <> · {unevidenced} with no evidence</>}
        </p>
      </header>

      <p className="admin-actions">
        <Link href="/admin/expertise/new" className="button-primary">
          Add a capability
        </Link>
      </p>

      {capabilities.length === 0 ? (
        <p className="empty-state">No capabilities yet.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Capabilities. Columns: name, web address, evidence, status.
          </caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Web address</th>
              <th scope="col">Evidence</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {capabilities.map((capability) => (
              <tr key={capability.id}>
                <th scope="row">
                  <Link href={`/admin/expertise/${capability.id}`}>{capability.name}</Link>
                </th>
                <td className="muted">/{capability.slug}</td>
                <td>
                  {capability._count.projects === 0 ? (
                    // Named rather than shown as "0". A zero in a column is a
                    // number; "no projects" is a job to do.
                    <span className="muted">no projects</span>
                  ) : (
                    `${String(capability._count.projects)} project${capability._count.projects === 1 ? '' : 's'}`
                  )}
                </td>
                <td>
                  {capability.status === 'PUBLISHED' ? 'Published' : <span className="muted">Draft</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
