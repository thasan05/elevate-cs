import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { CredentialForm } from '@/features/admin/components/CredentialForm'
import { deleteCredentialAction } from '@/server/actions/credential.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getCredentialForAdmin } from '@/server/repositories/credential.repository'

export const metadata: Metadata = { title: 'Credential' }
export const dynamic = 'force-dynamic'

export default async function EditCredentialPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const credential = await getCredentialForAdmin(scope, id)
  if (credential === null) notFound()

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/credentials">Credentials</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{credential.title}</span>
      </nav>

      <header className="page-header">
        <h1>{credential.title}</h1>
        <p className="page-intro">{credential.institution}</p>
      </header>

      <section className="panel">
        <CredentialForm
          credential={{
            id: credential.id,
            kind: credential.kind,
            title: credential.title,
            institution: credential.institution,
            yearStart: credential.yearStart,
            yearEnd: credential.yearEnd,
            isInProgress: credential.isInProgress,
            status: credential.status,
            sortRank: credential.sortRank,
          }}
        />
      </section>

      <section className="panel" aria-labelledby="remove-heading">
        <h2 id="remove-heading">Remove</h2>
        <p>
          Removing takes this off the site immediately and moves it to the Trash, where it can be restored
          for thirty days. Nothing here is ever deleted outright by a person.
        </p>

        <form action={deleteFormAction} className="admin-actions">
          <input type="hidden" name="id" value={credential.id} />
          <button type="submit" className="button-secondary">
            Remove this credential
          </button>
        </form>
      </section>
    </>
  )
}

/**
 * Form-shaped wrapper.
 *
 * `<form action={…}>` in a Server Component needs a void-returning action;
 * there is no `useActionState` here to receive a value. A failure throws and
 * the route's error boundary renders it.
 *
 * ── AND IT REDIRECTS ─────────────────────────────────────────────────────
 * Without this the operator is left sitting on the edit screen of a row that
 * no longer exists, with its title still in the heading — which reads as the
 * removal having failed. The page would only correct itself on a manual
 * reload, and a form that appears not to have worked gets clicked again.
 */
async function deleteFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await deleteCredentialAction(formData)
  if (!result.ok) throw new Error(result.message)

  // Outside any try/catch by construction: `redirect` signals by throwing.
  redirect('/admin/credentials')
}
