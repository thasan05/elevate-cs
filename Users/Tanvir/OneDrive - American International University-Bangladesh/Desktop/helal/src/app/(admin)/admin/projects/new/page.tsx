import type { Metadata } from 'next'
import Link from 'next/link'

import { NewProjectForm } from '@/features/admin/components/NewProjectForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import {
  listAllOrganisations,
  listDistrictsForAdmin,
  listSectorsForAdmin,
} from '@/server/repositories/taxonomy.repository'

export const metadata: Metadata = { title: 'New project' }
export const dynamic = 'force-dynamic'

export default async function NewProjectPage() {
  const session = await requireAdminPage({ returnTo: '/admin/projects/new' })
  const scope = toViewerScope(session)

  const [organisations, sectors, districts] = await Promise.all([
    listAllOrganisations(scope),
    listSectorsForAdmin(scope),
    listDistrictsForAdmin(scope),
  ])

  // Every relation is required, so a missing one is a dead end rather than a
  // validation error. Saying which is missing is the difference between a page
  // somebody can act on and one they report as broken.
  const missing = [
    organisations.length === 0 ? 'an organisation' : null,
    sectors.length === 0 ? 'a sector' : null,
    districts.length === 0 ? 'a district' : null,
  ].filter((item): item is string => item !== null)

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/projects">Projects</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">New</span>
      </nav>

      <header className="page-header">
        <h1>New project</h1>
        <p className="page-intro">
          The facts that identify the project. The narrative and the permissions come next.
        </p>
      </header>

      {missing.length > 0 ? (
        <p className="empty-state">
          A project needs {missing.join(', ')} before it can be created. Add {missing.length === 1 ? 'it' : 'them'}{' '}
          under <Link href="/admin/reference">Reference data</Link> first.
        </p>
      ) : (
        <section className="panel">
          <NewProjectForm sectors={sectors} organisations={organisations} districts={districts} />
        </section>
      )}
    </>
  )
}
