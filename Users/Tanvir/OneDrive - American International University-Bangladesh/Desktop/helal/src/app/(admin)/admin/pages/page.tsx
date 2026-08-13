import type { Metadata } from 'next'
import Link from 'next/link'

import { PAGE_DEFINITIONS } from '@/lib/page-blocks'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getPageContentForAdmin } from '@/server/repositories/page-content.repository'

export const metadata: Metadata = { title: 'Pages' }
export const dynamic = 'force-dynamic'

/**
 * Page prose.
 *
 * The count of unwritten passages is the point of this screen. Those
 * placeholders are on the live site right now, visible to anyone who visits,
 * and the one thing this list has to do is make that impossible to forget.
 */
export default async function PagesPage() {
  const session = await requireAdminPage({ returnTo: '/admin/pages' })
  const scope = toViewerScope(session)

  const pages = await Promise.all(
    PAGE_DEFINITIONS.map(async (definition) => {
      const content = await getPageContentForAdmin(scope, definition.key)
      const written = definition.blocks.filter(
        (block) => (content?.stored[block.id] ?? '').trim() !== '',
      ).length

      return { definition, written, total: definition.blocks.length, status: content?.status ?? 'DRAFT' }
    }),
  )

  const outstanding = pages.reduce((sum, page) => sum + (page.total - page.written), 0)

  return (
    <>
      <header className="page-header">
        <h1>Pages</h1>
        <p className="page-intro">
          The written passages on the site.
          {outstanding > 0 && <> {outstanding} still to write.</>}
        </p>
      </header>

      {outstanding > 0 && (
        <p className="form-notice">
          Passages that have not been written show a marked placeholder on the live site. They are visible
          to anyone who visits.
        </p>
      )}

      <table className="data-table">
        <caption className="visually-hidden">Pages. Columns: page, written passages, status.</caption>
        <thead>
          <tr>
            <th scope="col">Page</th>
            <th scope="col">Written</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((page) => (
            <tr key={page.definition.key}>
              <th scope="row">
                <Link href={`/admin/pages/${page.definition.key}`}>{page.definition.title}</Link>
                <span className="muted"> · {page.definition.path}</span>
              </th>
              <td>
                {page.written} of {page.total}
              </td>
              <td>{page.status === 'PUBLISHED' ? 'Published' : <span className="muted">Draft</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
