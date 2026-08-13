import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { CapabilityForm } from '@/features/admin/components/CapabilityForm'
import { deleteCapabilityAction } from '@/server/actions/capability.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import {
  getCapabilityForAdmin,
  listProjectsForEvidence,
} from '@/server/repositories/capability.repository'

export const metadata: Metadata = { title: 'Capability' }
export const dynamic = 'force-dynamic'

export default async function EditCapabilityPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const [capability, projects] = await Promise.all([
    getCapabilityForAdmin(scope, id),
    listProjectsForEvidence(scope),
  ])

  if (capability === null) notFound()

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/expertise">Expertise</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{capability.name}</span>
      </nav>

      <header className="page-header">
        <h1>{capability.name}</h1>
        <p className="page-intro">
          {capability.projects.length} project{capability.projects.length === 1 ? '' : 's'} offered as
          evidence
        </p>
      </header>

      <section className="panel">
        <CapabilityForm
          projects={projects}
          capability={{
            id: capability.id,
            name: capability.name,
            slug: capability.slug,
            method: readMethod(capability.methodBody),
            status: capability.status,
            sortRank: capability.sortRank,
            projectIds: capability.projects.map((link) => link.projectId),
          }}
        />
      </section>

      <section className="panel" aria-labelledby="remove-heading">
        <h2 id="remove-heading">Remove</h2>
        <p>
          Removing takes this off the site immediately and moves it to the Trash, where it can be restored
          for thirty days. The projects it points at are untouched.
        </p>

        <form action={deleteFormAction} className="admin-actions">
          <input type="hidden" name="id" value={capability.id} />
          <button type="submit" className="button-secondary">
            Remove this capability
          </button>
        </form>
      </section>
    </>
  )
}

/**
 * Reads the stored JSON back into plain text for the textarea.
 *
 * Mirrors the public page's own reader: a bare string, or an object with a
 * `text` property. Anything else becomes empty rather than throwing — a
 * malformed value should leave the field blank for the editor to refill, not
 * take the whole edit screen down and make the row uneditable.
 */
function readMethod(body: unknown): string {
  if (typeof body === 'string') return body

  if (body !== null && typeof body === 'object' && 'text' in body) {
    const { text } = body
    if (typeof text === 'string') return text
  }

  return ''
}

async function deleteFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await deleteCapabilityAction(formData)
  if (!result.ok) throw new Error(result.message)

  redirect('/admin/expertise')
}
