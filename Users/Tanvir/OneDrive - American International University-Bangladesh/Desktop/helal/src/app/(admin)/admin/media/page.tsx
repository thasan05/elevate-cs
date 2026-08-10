import type { Metadata } from 'next'
import Link from 'next/link'

import { MediaUploader } from '@/features/admin/components/MediaUploader'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listMediaForAdmin } from '@/server/repositories/media.repository'

export const metadata: Metadata = { title: 'Media' }
export const dynamic = 'force-dynamic'

/**
 * Media library.
 *
 * Two things are surfaced here that a generic asset manager would not bother
 * with, because both block publication and both are invisible otherwise:
 *
 *   • Whether an image has a description. Missing alt text is the single most
 *     common reason a media item cannot be published, and it is silent — the
 *     picture looks fine.
 *   • Whether an asset is used anywhere. Without it, storage grows without
 *     bound and nobody dares delete anything.
 */
export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; missing?: string }>
}) {
  const session = await requireAdminPage({ returnTo: '/admin/media' })
  const scope = toViewerScope(session)
  const params = await searchParams

  const assets = await listMediaForAdmin(scope, {
    category: params.category,
    missingAltTextOnly: params.missing === 'alt',
  })

  const missingAltText = assets.filter((asset) => asset.altText === null).length

  return (
    <>
      <header className="page-header">
        <h1>Media</h1>
        <p className="page-intro">
          {assets.length} file{assets.length === 1 ? '' : 's'}
          {missingAltText > 0 && (
            <>
              {' · '}
              <Link href="/admin/media?missing=alt">{missingAltText} without a description</Link>
            </>
          )}
        </p>
      </header>

      <MediaUploader />

      {assets.length === 0 ? (
        <p className="empty-state">Nothing here yet. Upload photographs, drawings or documents above.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Media library. Columns: file, category, description status, usage, uploaded.
          </caption>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col">Category</th>
              <th scope="col">Description</th>
              <th scope="col">Used</th>
              <th scope="col">Uploaded</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <th scope="row">
                  <Link href={`/admin/media/${asset.id}`}>{asset.filename}</Link>
                </th>
                <td>{categoryLabel(asset.category)}</td>
                <td>
                  {/* Words, never a coloured dot. */}
                  {asset.altText === null ? 'Needed' : 'Written'}
                </td>
                <td>
                  {asset.usageCount === 0 ? (
                    <span className="muted">Not used</span>
                  ) : (
                    <>
                      {asset.usageCount} place{asset.usageCount === 1 ? '' : 's'}
                    </>
                  )}
                </td>
                <td>
                  <time dateTime={asset.createdAt.toISOString()}>
                    {asset.createdAt.toISOString().slice(0, 10)}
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

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    ARCHITECTURE: 'Architecture',
    CONSTRUCTION: 'Construction',
    AERIAL: 'Aerial',
    DETAIL: 'Detail',
    PROCESS: 'Process',
    PORTRAIT: 'Portrait',
    DRAWING: 'Drawing',
    DOCUMENT: 'Document',
  }
  return labels[category] ?? category
}
