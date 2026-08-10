import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { EnrolmentGate } from '@/features/admin/components/EnrolmentGate'
import { requireAdminPage } from '@/server/auth/guard'
import { requiresTwoFactor } from '@/server/auth/totp'
import { getAttentionQueue } from '@/server/repositories/attention.repository'
import { toViewerScope } from '@/server/auth/session'

import './admin.css'

/**
 * Admin layout.
 *
 * The guard runs HERE, in a Server Component, before any child renders. That
 * placement matters: `middleware.ts` only checks that a session cookie exists,
 * because the Edge runtime cannot reach the database. Revocation, expiry, role
 * changes and deactivation are all decided at this line.
 *
 * A new admin route inherits this layout and is therefore guarded by default —
 * the safe outcome for the case where somebody forgets.
 *
 * Reference: ADR-015, docs/architecture.md §5
 */

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  // Belt and braces alongside the header set in next.config.ts and middleware.
  robots: { index: false, follow: false, nocache: true },
}

/** Never statically rendered, never cached. */
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const requestHeaders = await headers()
  const pathname = requestHeaders.get('x-pathname') ?? '/admin'

  const session = await requireAdminPage({ returnTo: pathname })
  const scope = toViewerScope(session)

  /*
   * ── THE SECOND-FACTOR GATE, RENDERED RATHER THAN REDIRECTED TO ─────────
   * See the header on `EnrolmentGate` for the three lockouts that a redirect
   * here produced. Replacing the children is equivalent in effect, cannot
   * loop, and keeps the requested url so finishing enrolment lands the user
   * where they were going.
   *
   * Enforced in the LAYOUT, so it covers every admin route including any added
   * later — the safe-by-default property the redirect was there to provide.
   * Navigation is suppressed at the same time: links that lead nowhere read as
   * a broken CMS rather than as a gate.
   */
  // Two conditions, not one. A verified code is not a finished enrolment: the
  // recovery codes are shown once and stored only as hashes, so the gate must
  // stay up until the user says they have them. Dropping it the instant
  // `totpEnabledAt` was written unmounted the screen holding those codes.
  const enrolmentPending =
    requiresTwoFactor(session.role) &&
    (!session.twoFactorSatisfied || !session.recoveryCodesAcknowledged)

  // Fetched in the layout so the count is on the navigation badge from every
  // page, not only the dashboard. A failure here must not take down the whole
  // admin surface — an editor locked out of the CMS because a dashboard query
  // failed is a worse outcome than a missing badge.
  let attentionCount = 0
  try {
    const summary = await getAttentionQueue(scope)
    attentionCount = summary.counts.blocking
  } catch {
    attentionCount = 0
  }

  return (
    <AdminShell
      user={{ name: session.name, email: session.email, role: session.role }}
      pathname={pathname}
      attentionCount={attentionCount}
      navigationLocked={enrolmentPending}
    >
      {enrolmentPending ? (
        <EnrolmentGate
          enrolled={session.twoFactorSatisfied}
          codesOutstanding={session.twoFactorSatisfied && !session.recoveryCodesAcknowledged}
        />
      ) : (
        children
      )}
    </AdminShell>
  )
}
