import type { Metadata } from 'next'
import Link from 'next/link'

import { DownloadForm } from '@/features/admin/components/DownloadForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listDocumentMedia } from '@/server/repositories/download.repository'

export const metadata: Metadata = { title: 'Add a download' }
export const dynamic = 'force-dynamic'

export default async function NewDownloadPage() {
  const session = await requireAdminPage({ returnTo: '/admin/documents/new' })
  const scope = toViewerScope(session)

  const documents = await listDocumentMedia(scope)

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/documents">Documents</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">New</span>
      </nav>

      <header className="page-header">
        <h1>Add a download</h1>
        <p className="page-intro">A file visitors can take away, at a link that does not change.</p>
      </header>

      <section className="panel">
        <DownloadForm documents={documents} />
      </section>
    </>
  )
}
