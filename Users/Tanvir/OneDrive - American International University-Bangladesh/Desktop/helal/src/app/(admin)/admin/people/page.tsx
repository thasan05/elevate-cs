import type { Metadata } from 'next'

import { InviteForm } from '@/features/admin/components/InviteForm'
import { changeRoleAction, setActiveAction } from '@/server/actions/people.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listPeople } from '@/server/repositories/people.repository'

export const metadata: Metadata = { title: 'People' }
export const dynamic = 'force-dynamic'

/**
 * Accounts.
 *
 * The second-factor column is not decoration. Owner and Editor cannot use the
 * CMS without one, so a row showing "no" is an account that has been invited
 * and never finished setting up — which looks identical, from the outside, to
 * an account somebody abandoned.
 */
export default async function PeoplePage() {
  const session = await requireAdminPage({ returnTo: '/admin/people' })
  const scope = toViewerScope(session)

  if (session.role !== 'OWNER') {
    return (
      <>
        <header className="page-header">
          <h1>People</h1>
        </header>
        <p className="empty-state">
          Only the Owner can manage accounts. This screen decides who can change the site.
        </p>
      </>
    )
  }

  const people = await listPeople(scope)

  return (
    <>
      <header className="page-header">
        <h1>People</h1>
        <p className="page-intro">
          {people.length} account{people.length === 1 ? '' : 's'} · everyone who can sign in
        </p>
      </header>

      <table className="data-table">
        <caption className="visually-hidden">
          Accounts. Columns: name, role, second factor, last signed in, status, and actions.
        </caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Role</th>
            <th scope="col">2FA</th>
            <th scope="col">Last signed in</th>
            <th scope="col">Status</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => {
            const isSelf = person.id === session.userId
            const isOwner = person.role === 'OWNER'

            return (
              <tr key={person.id}>
                <th scope="row">
                  {person.name}
                  {isSelf && <span className="muted"> · you</span>}
                  <br />
                  <span className="muted">{person.email}</span>
                </th>
                <td>{roleLabel(person.role)}</td>
                <td>
                  {person.totpEnabledAt === null ? (
                    <span className="field-flag">not set up</span>
                  ) : (
                    'yes'
                  )}
                </td>
                <td>
                  {person.lastLoginAt === null ? (
                    <span className="muted">never</span>
                  ) : (
                    person.lastLoginAt.toISOString().slice(0, 10)
                  )}
                </td>
                <td>
                  {person.isActive ? 'Active' : <span className="field-flag">Deactivated</span>}
                  {person.lockedUntil !== null && person.lockedUntil > new Date() && (
                    <span className="field-flag"> · locked</span>
                  )}
                </td>
                <td>
                  {/*
                    The Owner and the current user get no controls at all,
                    rather than controls that refuse. There is one Owner and no
                    way to create another, so a self-demotion would need shell
                    access to undo — at the moment the only person who could
                    ask for it is locked out.
                  */}
                  {isSelf || isOwner ? (
                    <span className="muted">—</span>
                  ) : (
                    <div className="row-actions">
                      <form action={changeRoleFormAction}>
                        <input type="hidden" name="id" value={person.id} />
                        <label htmlFor={`role-${person.id}`} className="visually-hidden">
                          Role for {person.name}
                        </label>
                        <select id={`role-${person.id}`} name="role" defaultValue={person.role}>
                          <option value="VIEWER">Viewer</option>
                          <option value="CONTRIBUTOR">Contributor</option>
                          <option value="EDITOR">Editor</option>
                        </select>
                        <button type="submit" className="button-secondary">
                          Set role
                        </button>
                      </form>

                      <form action={setActiveFormAction}>
                        <input type="hidden" name="id" value={person.id} />
                        <input
                          type="hidden"
                          name="isActive"
                          value={person.isActive ? 'false' : 'true'}
                        />
                        <button type="submit" className="button-secondary">
                          {person.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <section className="panel" aria-labelledby="invite-heading">
        <h2 id="invite-heading">Add someone</h2>
        <InviteForm />
      </section>
    </>
  )
}

function roleLabel(role: string): string {
  const labels: Record<string, string> = {
    OWNER: 'Owner',
    EDITOR: 'Editor',
    CONTRIBUTOR: 'Contributor',
    VIEWER: 'Viewer',
  }
  return labels[role] ?? role
}

async function changeRoleFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await changeRoleAction(formData)
  if (!result.ok) throw new Error(result.message)
}

async function setActiveFormAction(formData: FormData): Promise<void> {
  'use server'

  const result = await setActiveAction(formData)
  if (!result.ok) throw new Error(result.message)
}
