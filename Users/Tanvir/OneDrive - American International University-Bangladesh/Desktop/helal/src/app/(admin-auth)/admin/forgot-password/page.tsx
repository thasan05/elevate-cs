import type { Metadata } from 'next'
import Link from 'next/link'

import { ForgotPasswordForm } from '@/features/admin/components/ForgotPasswordForm'

import '../../../(admin)/admin/admin.css'

export const metadata: Metadata = {
  title: 'Forgotten password',
  robots: { index: false, follow: false, nocache: true },
}

export const dynamic = 'force-dynamic'

/**
 * Requesting a reset link.
 *
 * In `(admin-auth)` for the same reason as sign-in and set-password: the
 * visitor has no session, and a layout that requires one would redirect them
 * to the page they are trying to get past. The sign-in page has linked here
 * since it was written, and until now the link went nowhere — which meant a
 * forgotten password was an unrecoverable account.
 */
export default function ForgotPasswordPage() {
  return (
    <main className="sign-in-page">
      <div className="sign-in-panel">
        <h1>Forgotten password</h1>
        <p className="sign-in-intro">
          Enter the address you sign in with and we will send a link to set a new password.
        </p>

        <ForgotPasswordForm />

        <p className="sign-in-help">
          <Link href="/admin/sign-in">Back to sign in</Link>
        </p>
      </div>
    </main>
  )
}
