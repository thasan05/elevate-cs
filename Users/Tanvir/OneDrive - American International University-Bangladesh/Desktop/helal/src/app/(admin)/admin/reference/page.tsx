import type { Metadata } from 'next'

import {
  DistrictForm,
  OrganisationForm,
  SectorForm,
} from '@/features/admin/components/TaxonomyForms'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import {
  listAllOrganisations,
  listDistrictsForAdmin,
  listSectorsForAdmin,
} from '@/server/repositories/taxonomy.repository'

export const metadata: Metadata = { title: 'Reference data' }
export const dynamic = 'force-dynamic'

/**
 * Organisations, sectors and districts.
 *
 * ── WHY THIS SCREEN HAD TO EXIST ─────────────────────────────────────────
 * Both the project form and the career form ask you to CHOOSE one of these
 * and offered no way to add one. A role at a new employer could not be
 * recorded; a project for a new client could not be created. A dropdown with
 * no route to extend it is a dead end wearing the costume of a choice.
 *
 * Three small tables on one page rather than three sections in the
 * navigation. They are written a handful of times a year, and giving each its
 * own top-level entry would imply they matter as much as the projects — which
 * would be the wrong shape of CMS for the person using it.
 */
export default async function ReferencePage() {
  const session = await requireAdminPage({ returnTo: '/admin/reference' })
  const scope = toViewerScope(session)

  const [organisations, sectors, districts] = await Promise.all([
    listAllOrganisations(scope),
    listSectorsForAdmin(scope),
    listDistrictsForAdmin(scope),
  ])

  return (
    <>
      <header className="page-header">
        <h1>Reference data</h1>
        <p className="page-intro">
          The organisations, sectors and districts that projects and career roles are attached to.
        </p>
      </header>

      <section className="panel" aria-labelledby="orgs-heading">
        <h2 id="orgs-heading">Organisations</h2>
        <p>{organisations.length} on record.</p>

        <table className="data-table">
          <caption className="visually-hidden">Organisations. Columns: name, relationship.</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Relationship</th>
            </tr>
          </thead>
          <tbody>
            {organisations.map((organisation) => (
              <tr key={organisation.id}>
                <th scope="row">{organisation.name}</th>
                <td className="muted">{organisation.orgType.toLowerCase()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>Add an organisation</h3>
        <OrganisationForm canEditFlags={session.role === 'OWNER'} />
      </section>

      <section className="panel" aria-labelledby="sectors-heading">
        <h2 id="sectors-heading">Sectors</h2>
        <p className="muted">{sectors.map((sector) => sector.name).join(' · ')}</p>

        <h3>Add a sector</h3>
        <SectorForm nextSortRank={`a${String(sectors.length)}`} />
      </section>

      <section className="panel" aria-labelledby="districts-heading">
        <h2 id="districts-heading">Districts</h2>
        <p className="muted">{districts.map((district) => district.name).join(' · ')}</p>

        <h3>Add a district</h3>
        <DistrictForm />
      </section>
    </>
  )
}
