import type { Metadata } from 'next'
import Link from 'next/link'

import { CredentialForm } from '@/features/admin/components/CredentialForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listCredentialsForAdmin } from '@/server/repositories/credential.repository'

export const metadata: Metadata = { title: 'Add a credential' }
export const dynamic = 'force-dynamic'

export default async function NewCredentialPage() {
  const session = await requireAdminPage({ returnTo: '/admin/credentials/new' })
  const scope = toViewerScope(session)

  // The next rank is computed here rather than left to the editor. Sort order
  // is an implementation detail they should never have to reason about to add
  // a row; it only matters when they deliberately reorder.
  const existing = await listCredentialsForAdmin(scope)
  const nextSortRank = `a${String(existing.length)}`

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/credentials">Credentials</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">New</span>
      </nav>

      <header className="page-header">
        <h1>Add a credential</h1>
        <p className="page-intro">A degree, a certification or a professional membership.</p>
      </header>

      <section className="panel">
        <CredentialForm nextSortRank={nextSortRank} />
      </section>
    </>
  )
}
