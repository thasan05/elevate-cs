import type { Metadata } from 'next'
import Link from 'next/link'

import { CareerRoleForm } from '@/features/admin/components/CareerRoleForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listCareerRolesForAdmin } from '@/server/repositories/career.repository'
import { listAllOrganisations } from '@/server/repositories/taxonomy.repository'

export const metadata: Metadata = { title: 'Add a role' }
export const dynamic = 'force-dynamic'

export default async function NewCareerRolePage() {
  const session = await requireAdminPage({ returnTo: '/admin/career/new' })
  const scope = toViewerScope(session)

  const [organisations, existing] = await Promise.all([
    listAllOrganisations(scope),
    listCareerRolesForAdmin(scope),
  ])

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/career">Career</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">New</span>
      </nav>

      <header className="page-header">
        <h1>Add a role</h1>
        <p className="page-intro">A position on the career timeline.</p>
      </header>

      {organisations.length === 0 ? (
        // A select with nothing in it is a dead end, and "choose an
        // organisation" with an empty list reads as a broken page rather than
        // as missing data.
        <p className="empty-state">
          There are no organisations to attach a role to yet. Add one first.
        </p>
      ) : (
        <section className="panel">
          <CareerRoleForm
            organisations={organisations}
            nextSortRank={`a${String(existing.length)}`}
          />
        </section>
      )}
    </>
  )
}
