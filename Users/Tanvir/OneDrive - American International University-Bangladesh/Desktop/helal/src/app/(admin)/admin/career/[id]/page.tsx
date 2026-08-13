import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { CareerRoleForm } from '@/features/admin/components/CareerRoleForm'
import { deleteCareerRoleAction } from '@/server/actions/career.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getCareerRoleForAdmin } from '@/server/repositories/career.repository'
import { listAllOrganisations } from '@/server/repositories/taxonomy.repository'

export const metadata: Metadata = { title: 'Career role' }
export const dynamic = 'force-dynamic'

export default async function EditCareerRolePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const [role, organisations] = await Promise.all([
    getCareerRoleForAdmin(scope, id),
    listAllOrganisations(scope),
  ])

  if (role === null) notFound()

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/career">Career</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{role.title}</span>
      </nav>

      <header className="page-header">
        <h1>{role.title}</h1>
        <p className="page-intro">
          {role.isCurrent ? 'Current role' : 'Past role'} · {role.achievements.length} achievement
          {role.achievements.length === 1 ? '' : 's'}
        </p>
      </header>

      <section className="panel">
        <CareerRoleForm
          organisations={organisations}
          role={{
            id: role.id,
            organisationId: role.organisationId,
            title: role.title,
            secondaryTitle: role.secondaryTitle,
            // `<input type="date">` accepts YYYY-MM-DD and nothing else. Slicing
            // the ISO string keeps it in UTC; a locale-aware format would shift
            // the day for anyone behind UTC.
            startDate: role.startDate.toISOString().slice(0, 10),
            endDate: role.endDate === null ? null : role.endDate.toISOString().slice(0, 10),
            isCurrent: role.isCurrent,
            summary: role.summary,
            achievements: role.achievements.map((achievement) => achievement.body).join('\n'),
            status: role.status,
            sortRank: role.sortRank,
          }}
        />
      </section>

      <section className="panel" aria-labelledby="remove-heading">
        <h2 id="remove-heading">Remove</h2>
        <p>
          Removing takes this off the timeline immediately and moves it to the Trash, where it can be
          restored for thirty days. Its achievements go with it and come back with it.
        </p>

        <form action={deleteFormAction} className="admin-actions">
          <input type="hidden" name="id" value={role.id} />
          <button type="submit" className="button-secondary">
            Remove this role
          </button>
        </form>
      </section>
    </>
  )
}

async function deleteFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await deleteCareerRoleAction(formData)
  if (!result.ok) throw new Error(result.message)

  // Returns to the list. Without it the operator is left on the edit screen of
  // a role that no longer exists, which reads as the removal having failed.
  redirect('/admin/career')
}
