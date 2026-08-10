import type { Metadata } from 'next'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listTrash } from '@/server/repositories/trash.repository'
import { restoreFormAction } from '@/server/actions/trash.action'

export const metadata: Metadata = { title: 'Trash' }
export const dynamic = 'force-dynamic'

/** Matches the purge job. Stated on screen so the window is never a surprise. */
const RETENTION_DAYS = 30

export default async function TrashPage() {
  const session = await requireAdminPage({ returnTo: '/admin/trash' })
  const items = await listTrash(toViewerScope(session))

  return (
    <>
      <header className="page-header">
        <h1>Trash</h1>
        <p className="page-intro">
          Deleted items stay here for {RETENTION_DAYS} days, then are removed permanently. Nothing you delete
          disappears immediately.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="empty-state">Nothing in the trash.</p>
      ) : (
        <table className="data-table">
          <caption className="visually-hidden">
            Deleted items. Columns: name, type, deleted date, days remaining, restore.
          </caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Type</th>
              <th scope="col">Deleted</th>
              <th scope="col">Removed in</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const daysLeft = Math.max(
                0,
                RETENTION_DAYS - Math.floor((Date.now() - item.deletedAt.getTime()) / (24 * 60 * 60 * 1000)),
              )

              return (
                <tr key={`${item.entity}-${item.id}`}>
                  <th scope="row">{item.name}</th>
                  <td>{entityLabel(item.entity)}</td>
                  <td>
                    <time dateTime={item.deletedAt.toISOString()}>
                      {item.deletedAt.toISOString().slice(0, 10)}
                    </time>
                  </td>
                  <td>
                    {/* A count, not a colour. Urgency conveyed by a red row
                        would mean nothing to a screen-reader user. */}
                    {daysLeft === 0 ? 'Today' : `${String(daysLeft)} day${daysLeft === 1 ? '' : 's'}`}
                  </td>
                  <td>
                    <form action={restoreFormAction}>
                      <input type="hidden" name="entity" value={item.entity} />
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="button-secondary">
                        Restore
                        {/* The accessible name says WHAT is being restored.
                            A column of identical "Restore" buttons is
                            unusable when navigating by button. */}
                        <span className="visually-hidden"> {item.name}</span>
                      </button>
                    </form>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      <section className="panel">
        <h2>What happens when you restore</h2>
        <p>
          Restored items come back as drafts, even if they were live when you deleted them. That is deliberate
          — restoring means “I want this back”, not “put this in front of clients again”. Publish it again
          when you are ready.
        </p>
      </section>
    </>
  )
}

function entityLabel(entity: string): string {
  const labels: Record<string, string> = { project: 'Project', media: 'File', article: 'Article' }
  return labels[entity] ?? entity
}
