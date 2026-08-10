import type { Metadata } from 'next'

import { TwoFactorEnrolment } from '@/features/admin/components/TwoFactorEnrolment'
import { requireAdminPage } from '@/server/auth/guard'
import { requiresTwoFactor } from '@/server/auth/totp'

export const metadata: Metadata = { title: 'Two-factor authentication' }
export const dynamic = 'force-dynamic'

/**
 * Second-factor enrolment.
 *
 * This is the VOLUNTARY route: an already-enrolled user reaching it from the
 * navigation to see the state of their second factor.
 *
 * The MANDATORY case no longer arrives here. A privileged account without a
 * second factor is stopped by `EnrolmentGate`, which the admin layout renders
 * in place of whatever page was asked for. Redirecting here instead caused
 * three separate lockouts — see that component's header.
 */
export default async function TwoFactorPage() {
  const session = await requireAdminPage({ returnTo: '/admin/security/two-factor' })

  const mandatory = requiresTwoFactor(session.role)
  const alreadyEnrolled = session.twoFactorSatisfied

  return (
    <>
      <header className="page-header">
        <h1>Two-factor authentication</h1>
        <p className="page-intro">
          {alreadyEnrolled
            ? 'Your account is protected by an authenticator app.'
            : mandatory
              ? 'Required for your account before you can continue.'
              : 'Recommended. Adds a second step when signing in.'}
        </p>
      </header>

      {!alreadyEnrolled && mandatory && (
        <section className="panel">
          <h2>Why this is required</h2>
          <p>
            This system controls what appears publicly under your name, and it holds records about defence and
            government projects. If someone learned your password, a second step is what stops them publishing
            as you.
          </p>
          <p>
            You will need an authenticator app on your phone — Google Authenticator, Microsoft Authenticator,
            1Password and Authy all work. Setup takes about a minute.
          </p>
        </section>
      )}

      <TwoFactorEnrolment alreadyEnrolled={alreadyEnrolled} />
    </>
  )
}
