import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { MediaTextForm } from '@/features/admin/components/MediaTextForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getMediaForAdmin } from '@/server/repositories/media.repository'

export const metadata: Metadata = { title: 'File' }
export const dynamic = 'force-dynamic'

/**
 * Media detail.
 *
 * Exists mainly so alt text can be written later, by whoever has the context,
 * rather than forced at upload — which produces `IMG_4471` in the alt field,
 * and that is worse than empty because a screen reader reads it aloud.
 */
export default async function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const asset = await getMediaForAdmin(scope, id)
  if (asset === null) notFound()

  const usages = [...asset.projectMedia.map((link) => link.project), ...asset.heroForProjects]

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/media">Media</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{asset.filename}</span>
      </nav>

      <header className="page-header">
        <h1>{asset.filename}</h1>
        <p className="page-intro">
          {asset.category.toLowerCase()} · {formatBytes(asset.filesize)}
          {asset.width !== null && asset.height !== null && (
            <>
              {' · '}
              {asset.width}×{asset.height}
            </>
          )}
          {asset.bucket === 'PRIVATE' && <> · stored privately</>}
        </p>
      </header>

      <MediaTextForm
        mediaId={asset.id}
        altText={asset.altText}
        caption={asset.caption}
        category={asset.category}
      />

      <section aria-labelledby="usage-heading" className="panel">
        <h2 id="usage-heading">Where this is used</h2>
        {usages.length === 0 ? (
          <p>
            Not used anywhere yet. Files that are never used can be deleted safely — that is the only way to
            keep the library manageable.
          </p>
        ) : (
          <ul className="plain-list">
            {usages.map((project) => (
              <li key={project.id}>
                <Link href={`/admin/projects/${project.id}`}>{project.name}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="technical-heading" className="panel">
        <h2 id="technical-heading">File details</h2>
        <dl className="detail-list">
          <dt>Uploaded</dt>
          <dd>
            <time dateTime={asset.createdAt.toISOString()}>{asset.createdAt.toISOString().slice(0, 10)}</time>
            {asset.uploadedBy !== null && <> by {asset.uploadedBy.name}</>}
          </dd>

          <dt>Embedded camera data</dt>
          <dd>
            {/* Stated plainly rather than hidden as a technical flag. It is
                the control the client most needs to trust, and an invisible
                control is one nobody maintains. */}
            {asset.exifStripped
              ? 'Removed when this file was uploaded. The copy on the website carries no location or camera information.'
              : 'Still present. This file cannot be used until it is re-uploaded.'}
          </dd>

          <dt>Storage</dt>
          <dd>{asset.bucket === 'PRIVATE' ? 'Private — reachable only through a signed link' : 'Public'}</dd>
        </dl>
      </section>
    </>
  )
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
