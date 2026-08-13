import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listDownloadsForAdmin } from '@/server/repositories/download.repository'

export const metadata: Metadata = { title: 'Documents' }
export const dynamic = 'force-dynamic'

/**
 * Downloads.
 *
 * The blueprint's secondary conversion path: the profile PDF a procurement
 * officer circulates to a committee. Somebody who is not ready to write an
 * enquiry may still need something to hand to the person who is.
 */
export default async function DocumentsPage() {
  const session = await requireAdminPage({ returnTo: '/admin/documents' })
  const scope = toViewerScope(session)

  const downloads = await listDownloadsForAdmin(scope)
  const unattached = downloads.filter((download) => download.mediaId === null).length

  return (
    <>
      <header className="page-header">
        <h1>Documents</h1>
        <p className="page-intro">
          {downloads.length} download{downloads.length === 1 ? '' : 's'}
          {unattached > 0 && <> · {unattached} with no file attached</>}
        </p>
      </header>

      <p className="admin-actions">
        <Link href="/admin/documents/new" className="button-primary">
          Add a download
        </Link>
      </p>

      {downloads.length === 0 ? (
        <p className="empty-state">
          No downloads yet. The profile PDF belongs here — it is the artefact a procurement officer passes
          on to a committee.
        </p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Downloads. Columns: title, link, version, times taken, status.
          </caption>
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Link</th>
              <th scope="col">Version</th>
              <th scope="col">Taken</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {downloads.map((download) => (
              <tr key={download.id}>
                <th scope="row">
                  <Link href={`/admin/documents/${download.id}`}>{download.title}</Link>
                  {download.mediaId === null && <span className="field-flag"> · no file</span>}
                </th>
                <td className="muted">/downloads/{download.slug}</td>
                <td>{download.version}</td>
                <td>{download.downloadCount}</td>
                <td>
                  {download.status === 'PUBLISHED' ? 'Published' : <span className="muted">Draft</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
