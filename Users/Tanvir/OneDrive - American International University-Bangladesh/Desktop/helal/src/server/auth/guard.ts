import 'server-only'

import { redirect } from 'next/navigation'

import { ForbiddenError } from '@/lib/errors'
import type { UserRole } from '@prisma/client'

import { auth } from './config'
import { requireSession, resolveSession, toViewerScope, type AuthenticatedSession } from './session'
import { requiresTwoFactor } from './totp'
import type { ViewerScope } from '@/server/repositories/scope'

/**
 * THE AUTHORISATION BOUNDARY.
 *
 * `middleware.ts` performs a cookie *presence* check only — the Edge runtime
 * cannot reach Postgres, so it cannot know whether a session is revoked,
 * expired, or belongs to a deactivated user. It narrows the attack surface and
 * nothing more.
 *
 * THIS is where access is actually decided. Every admin page and every
 * privileged Server Action must call one of these functions. A route that
 * skips it is unguarded regardless of what middleware appears to do.
 *
 * Reference: ADR-015, 04-TECHNICAL-ARCHITECTURE.md §4.3
 */

/**
 * Reads the session id from the Auth.js token and validates it against the
 * database.
 *
 * The JWT's copy of the role is deliberately ignored. Only the database is
 * authoritative — a demotion must take effect on the next request, not on the
 * next sign-in.
 */
async function currentSession(): Promise<AuthenticatedSession | null> {
  const token = await auth()
  const sessionId = typeof token?.sessionId === 'string' ? token.sessionId : undefined
  return resolveSession(sessionId)
}

/** For Server Components. Redirects rather than throwing. */
export async function requireAdminPage(
  options: {
    returnTo?: string
    /**
     * Set ONLY by the enrolment page itself.
     *
     * The enrolment page lives inside the guarded admin layout, so the guard
     * runs on it too — and without this flag it would redirect a
     * not-yet-enrolled user to the very page they are already on. An infinite
     * loop that locks a privileged account out permanently, from the one
     * screen that could fix it.
     */
    allowPendingEnrolment?: boolean
  } = {},
): Promise<AuthenticatedSession> {
  const session = await currentSession()

  if (session === null) {
    const target =
      options.returnTo === undefined ? '' : `?callbackUrl=${encodeURIComponent(options.returnTo)}`
    redirect(`/admin/sign-in${target}`)
  }

  // A privileged account that has not yet enrolled a second factor may reach
  // exactly one page: enrolment. Everything else is closed to it.
  //
  // Enforced here rather than at sign-in because the user must be able to
  // authenticate once in order to enrol at all — the alternative is an account
  // that can never complete setup.
  if (
    options.allowPendingEnrolment !== true &&
    requiresTwoFactor(session.role) &&
    !session.twoFactorSatisfied
  ) {
    redirect(TWO_FACTOR_ENROLMENT_PATH)
  }

  return session
}

/**
 * The one page a privileged account may reach before enrolling.
 *
 * Exported so the admin layout can compare against it rather than repeating
 * the literal. The bug this constant exists to prevent was a layout guard that
 * redirected TO this path while rendering it — a 307 to itself, forever, and a
 * permanently unreachable CMS. Two copies of a path string drifting apart is
 * exactly how that comes back.
 */
export const TWO_FACTOR_ENROLMENT_PATH = '/admin/security/two-factor'

/**
 * For Server Actions and route handlers. Throws rather than redirecting.
 *
 * `allowPendingEnrolment` is the action-side counterpart of the page-side flag,
 * and it exists for the same reason. The enrolment PAGE renders for a user who
 * has not yet enrolled; the buttons on it call Server Actions, which run
 * through here, which refused them — so the page loaded, the button returned
 * 500, and the account was still locked out. Third variant of one mistake:
 * every guard on the path to enrolment has to make an exception for enrolment.
 *
 * Only the two enrolment actions may pass it. Disabling a second factor, or
 * regenerating recovery codes, requires one that is already satisfied.
 */
export async function requireAdminAction(
  options: { allowPendingEnrolment?: boolean } = {},
): Promise<{
  session: AuthenticatedSession
  scope: ViewerScope
}> {
  const token = await auth()
  const sessionId = typeof token?.sessionId === 'string' ? token.sessionId : undefined
  const session = await requireSession(sessionId)

  if (
    options.allowPendingEnrolment !== true &&
    requiresTwoFactor(session.role) &&
    !session.twoFactorSatisfied
  ) {
    throw new ForbiddenError({ reason: 'two_factor_not_enrolled', role: session.role })
  }

  return { session, scope: toViewerScope(session) }
}

/**
 * Role gate.
 *
 * `allowed` is an explicit list, never a numeric level comparison. A
 * hierarchy (`role >= EDITOR`) invites a future role being inserted at the
 * wrong rank and silently gaining permissions it was never meant to have.
 */
export async function requireRole(allowed: readonly UserRole[]): Promise<{
  session: AuthenticatedSession
  scope: ViewerScope
}> {
  const context = await requireAdminAction()

  if (!allowed.includes(context.session.role)) {
    throw new ForbiddenError({
      action: 'requireRole',
      role: context.session.role,
      allowed: [...allowed],
    })
  }

  return context
}

/** Convenience for the permission and consent fields. */
export async function requireOwner(): Promise<{
  session: AuthenticatedSession
  scope: ViewerScope
}> {
  return requireRole(['OWNER'])
}

/**
 * Resolves a scope without requiring one.
 *
 * For code paths shared between public and admin rendering. Fails toward
 * PUBLIC_SCOPE, so a mistake yields *less* visibility, never more.
 */
export async function optionalScope(): Promise<ViewerScope> {
  return toViewerScope(await currentSession())
}
