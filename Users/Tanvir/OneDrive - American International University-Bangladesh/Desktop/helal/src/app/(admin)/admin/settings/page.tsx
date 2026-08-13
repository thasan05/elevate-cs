import type { Metadata } from 'next'

import { SettingsForm } from '@/features/admin/components/SettingsForm'
import { SITE_SETTINGS } from '@/lib/site-settings'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getSettingsForAdmin } from '@/server/repositories/setting.repository'

export const metadata: Metadata = { title: 'Settings' }
export const dynamic = 'force-dynamic'

/**
 * Site settings.
 *
 * A closed list, declared in code. Nothing reads a key the application does
 * not already know about, so an open key-value editor would let somebody type
 * a setting that silently does nothing — and they would reasonably conclude
 * the CMS was broken.
 */
export default async function SettingsPage() {
  const session = await requireAdminPage({ returnTo: '/admin/settings' })
  const scope = toViewerScope(session)

  const stored = await getSettingsForAdmin(scope)

  return (
    <>
      <header className="page-header">
        <h1>Settings</h1>
        <p className="page-intro">
          The addresses and promises the site makes on your behalf. Changes appear on the contact page
          immediately.
        </p>
      </header>

      {session.role !== 'OWNER' ? (
        // Rendered rather than hidden. Somebody following a link from the
        // navigation deserves to know why they cannot act, not to find a form
        // that refuses them after they have filled it in.
        <p className="empty-state">
          Only the Owner can change these. They control where enquiries are sent.
        </p>
      ) : (
        <section className="panel">
          <SettingsForm settings={SITE_SETTINGS} stored={stored} />
        </section>
      )}
    </>
  )
}
