import type { Metadata } from 'next'
import Link from 'next/link'

import { CapabilityForm } from '@/features/admin/components/CapabilityForm'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import {
  listCapabilitiesForAdmin,
  listProjectsForEvidence,
} from '@/server/repositories/capability.repository'

export const metadata: Metadata = { title: 'Add a capability' }
export const dynamic = 'force-dynamic'

export default async function NewCapabilityPage() {
  const session = await requireAdminPage({ returnTo: '/admin/expertise/new' })
  const scope = toViewerScope(session)

  const [projects, existing] = await Promise.all([
    listProjectsForEvidence(scope),
    listCapabilitiesForAdmin(scope),
  ])

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/expertise">Expertise</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">New</span>
      </nav>

      <header className="page-header">
        <h1>Add a capability</h1>
        <p className="page-intro">Something you can do, and the work that proves it.</p>
      </header>

      <section className="panel">
        <CapabilityForm projects={projects} nextSortRank={`a${String(existing.length)}`} />
      </section>
    </>
  )
}
