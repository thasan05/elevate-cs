import type { Metadata } from 'next'

import { SetPasswordForm } from '@/features/admin/components/SetPasswordForm'

import '../../../../(admin)/admin/admin.css'

export const metadata: Metadata = {
  title: 'Choose a password',
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = 'force-dynamic'

/**
 * Choosing a password from an invitation or reset link.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * IN THE `(admin-auth)` GROUP, NOT `(admin)`
 *
 * Everything under `(admin)` is wrapped by a layout that requires a session.
 * The entire premise of this page is that the visitor has no session yet — put
 * it there and it would redirect to sign-in, which is exactly the page they
 * cannot use. Same reasoning as the sign-in page itself, and the same lockout
 * if it is got wrong.
 *
 * The middleware exemption in `middleware.ts` is the matching half.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * The token is NOT validated here, on purpose. Rendering a form only for a
 * valid token would turn this page into an oracle: an attacker could test
 * tokens by watching which ones produce a form. It is checked on submission,
 * where every failure returns the same message.
 */
export default async function SetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  return (
    <main className="sign-in-page">
      <div className="sign-in-panel">
        <h1>Choose a password</h1>
        <p className="sign-in-intro">
          At least 12 characters. Length beats complexity — four unrelated words are stronger than
          P@ssw0rd! and easier to type.
        </p>

        <SetPasswordForm token={token} />
      </div>
    </main>
  )
}
