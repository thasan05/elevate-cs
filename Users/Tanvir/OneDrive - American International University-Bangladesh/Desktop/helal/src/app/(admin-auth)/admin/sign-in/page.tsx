import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { SignInForm } from '@/features/admin/components/SignInForm'
import { auth } from '@/server/auth/config'
import { resolveSession } from '@/server/auth/session'

import '../../../(admin)/admin/admin.css'

/**
 * Sign-in.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS LIVES IN ITS OWN ROUTE GROUP.
 *
 * `(admin)/admin/layout.tsx` calls `requireAdminPage`, which redirects an
 * unauthenticated visitor to `/admin/sign-in`. If this page inherited that
 * layout, it would redirect to itself — an infinite loop locking everyone out
 * of the CMS permanently.
 *
 * The `(admin-auth)` group produces the same URL prefix with no guarded
 * layout. The middleware exemption in `middleware.ts` is the matching half of
 * the same fix; both are required.
 * ══════════════════════════════════════════════════════════════════════════
 */

export const metadata: Metadata = {
  title: 'Sign in · Admin',
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = 'force-dynamic'

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>
}) {
  // An already-authenticated visitor is sent onward rather than shown a form
  // they do not need. Validated against the database, not against the mere
  // presence of a cookie — a revoked session must still see the form.
  const token = await auth()
  const sessionId = typeof token?.sessionId === 'string' ? token.sessionId : undefined
  if ((await resolveSession(sessionId)) !== null) redirect('/admin')

  const params = await searchParams

  return (
    <main className="sign-in-page">
      <div className="sign-in-panel">
        <h1>Sign in</h1>
        <p className="sign-in-intro">Content management for abuhelalrashidreza.com</p>

        <SignInForm callbackUrl={params.callbackUrl} />

        <p className="sign-in-help">
          <a href="/admin/forgot-password">Forgotten your password?</a>
        </p>
      </div>

      {/*
        No "create an account" link, and no public registration route exists.
        Accounts are invite-only, created by the Owner. A registration endpoint
        on an admin panel is an open door with a welcome mat.
      */}
    </main>
  )
}
