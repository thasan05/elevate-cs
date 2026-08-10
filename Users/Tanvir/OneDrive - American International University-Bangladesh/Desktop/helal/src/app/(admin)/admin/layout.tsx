import type { Metadata } from 'next'
import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import { AdminShell } from '@/features/admin/components/AdminShell'
import { requireAdminPage, TWO_FACTOR_ENROLMENT_PATH } from '@/server/auth/guard'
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

  /*
   * ── THE LAYOUT GUARD MUST EXEMPT THE ENROLMENT PAGE ────────────────────
   * The enrolment page passes `allowPendingEnrolment` to its own guard call,
   * and that is not sufficient: this layout wraps it, runs first, and its
   * redirect wins. The observed symptom was `GET /admin/security/two-factor
   * 307` repeating without end — the second lockout of this exact shape, after
   * the sign-in page, which was solved by moving it to its own route group.
   *
   * Moving is wrong here. This page is also the ONGOING management screen for
   * an already-enrolled user, reached from the navigation, and it should keep
   * the admin chrome when used that way.
   *
   * So the exemption is an exact-path comparison rather than a flag on the
   * layout. Every other admin route — including any added later — still gets
   * the full guard by default, which is the property worth protecting.
   */
  const isEnrolmentPage = pathname === TWO_FACTOR_ENROLMENT_PATH

  const session = await requireAdminPage({
    returnTo: pathname,
    ...(isEnrolmentPage ? { allowPendingEnrolment: true } : {}),
  })
  const scope = toViewerScope(session)

  // Navigation is suppressed until the second factor exists. Rendering links
  // that every click bounces back from is worse than rendering none: it reads
  // as a broken CMS rather than as a gate the user is meant to pass through.
  const enrolmentPending = !session.twoFactorSatisfied && requiresTwoFactor(session.role)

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
      {children}
    </AdminShell>
  )
}
