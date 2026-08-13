import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PageContentForm } from '@/features/admin/components/PageContentForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getPageContentForAdmin } from '@/server/repositories/page-content.repository'

export const metadata: Metadata = { title: 'Page' }
export const dynamic = 'force-dynamic'

export default async function EditPagePage({ params }: { params: Promise<{ key: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { key } = await params

  const content = await getPageContentForAdmin(scope, key)
  if (content === null) notFound()

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/pages">Pages</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{content.definition.title}</span>
      </nav>

      <header className="page-header">
        <h1>{content.definition.title}</h1>
        <p className="page-intro">{content.definition.description}</p>
      </header>

      <p className="admin-actions">
        {/* Opens the live page so the words can be read where they land, not
            only in a form field. */}
        <a href={content.definition.path} className="button-secondary" target="_blank" rel="noreferrer">
          View this page
        </a>
      </p>

      <section className="panel">
        <PageContentForm
          pageKey={content.definition.key}
          blocks={content.definition.blocks}
          stored={content.stored}
          status={content.status}
        />
      </section>
    </>
  )
}
