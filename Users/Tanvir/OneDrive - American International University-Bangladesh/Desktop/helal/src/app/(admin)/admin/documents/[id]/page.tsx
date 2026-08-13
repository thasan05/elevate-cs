import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { DownloadForm } from '@/features/admin/components/DownloadForm'
import { deleteDownloadAction } from '@/server/actions/download.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getDownloadForAdmin, listDocumentMedia } from '@/server/repositories/download.repository'

export const metadata: Metadata = { title: 'Download' }
export const dynamic = 'force-dynamic'

export default async function EditDownloadPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const [download, documents] = await Promise.all([
    getDownloadForAdmin(scope, id),
    listDocumentMedia(scope),
  ])

  if (download === null) notFound()

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/documents">Documents</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{download.title}</span>
      </nav>

      <header className="page-header">
        <h1>{download.title}</h1>
        <p className="page-intro">
          Version {download.version} · taken {download.downloadCount} time
          {download.downloadCount === 1 ? '' : 's'}
        </p>
      </header>

      <section className="panel">
        <DownloadForm
          documents={documents}
          download={{
            id: download.id,
            title: download.title,
            slug: download.slug,
            mediaId: download.mediaId,
            status: download.status,
            version: download.version,
          }}
        />
      </section>

      <section className="panel" aria-labelledby="remove-heading">
        <h2 id="remove-heading">Remove</h2>
        <p>
          Removing takes the link out of service. Anyone who saved it gets a &ldquo;not found&rdquo; page,
          so prefer replacing the file over removing the download.
        </p>

        <form action={deleteFormAction} className="admin-actions">
          <input type="hidden" name="id" value={download.id} />
          <button type="submit" className="button-secondary">
            Remove this download
          </button>
        </form>
      </section>
    </>
  )
}

async function deleteFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await deleteDownloadAction(formData)
  if (!result.ok) throw new Error(result.message)

  redirect('/admin/documents')
}
