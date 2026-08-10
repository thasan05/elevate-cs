import 'server-only'

import { cache } from 'react'

import { UnauthenticatedError } from '@/lib/errors'
import { db } from '@/server/db/client'
import { PUBLIC_SCOPE, type ViewerScope } from '@/server/repositories/scope'

/**
 * Session validation — the bridge between Auth.js and the visibility system.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * ARCHITECTURAL FINDING, SURFACED DURING IMPLEMENTATION
 *
 * Auth.js v5's Credentials provider does not support the database session
 * strategy; it forces JWT. Phase 4 §4.4 requires server-side session records
 * with listing and immediate revocation ("password or role change revokes all
 * sessions"), which a stateless JWT cannot provide — a token stays valid until
 * it expires, whatever the database says.
 *
 * Rather than abandon either requirement, this is a HYBRID:
 *
 *   • Auth.js owns the cookie, CSRF protection and the sign-in flow.
 *   • The JWT carries a `sid` claim referencing a row in `sessions`.
 *   • EVERY privileged request validates that row: exists, not revoked, not
 *     expired, user still active, role unchanged.
 *   • Token lifetime is short (2h idle) so the stateless window is small even
 *     if the database check is ever bypassed.
 *
 * Cost: one indexed lookup per admin request. At three editors that is
 * immaterial, and it buys genuine revocation. The alternative — trusting the
 * JWT alone — would mean a dismissed editor keeps access until their token
 * expires, which is not acceptable for a system holding defence project
 * metadata.
 *
 * The lookup is wrapped in React `cache()` so it runs once per request, not
 * once per component that asks who the viewer is.
 * ══════════════════════════════════════════════════════════════════════════
 */

export interface AuthenticatedSession {
  sessionId: string
  userId: string
  role: 'OWNER' | 'EDITOR' | 'CONTRIBUTOR' | 'VIEWER'
  email: string
  name: string
  twoFactorSatisfied: boolean
  /**
   * False while the one-time recovery codes are still outstanding.
   *
   * Enrolment is not finished when the code verifies — it is finished when the
   * user has the codes. See the column comment in schema.prisma.
   */
  recoveryCodesAcknowledged: boolean
}

/** Sliding idle window. A session untouched for this long is dead. */
const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000
/** Hard ceiling regardless of activity. */
const ABSOLUTE_TIMEOUT_MS = 8 * 60 * 60 * 1000

/**
 * Resolves a session id to a live session, or null.
 *
 * Returns null rather than throwing for every rejection reason — the caller
 * decides whether that is a redirect or a 401, and an attacker learns nothing
 * about *why* a session was refused.
 */
export const resolveSession = cache(
  async (sessionId: string | undefined): Promise<AuthenticatedSession | null> => {
    if (sessionId === undefined || sessionId === '') return null

    const session = await db.session.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        expiresAt: true,
        revokedAt: true,
        createdAt: true,
        lastSeenAt: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            deletedAt: true,
            totpEnabledAt: true,
            recoveryCodesAcknowledgedAt: true,
          },
        },
      },
    })

    if (session === null) return null
    if (session.revokedAt !== null) return null

    const now = Date.now()
    if (session.expiresAt.getTime() <= now) return null
    if (now - session.lastSeenAt.getTime() > IDLE_TIMEOUT_MS) return null
    if (now - session.createdAt.getTime() > ABSOLUTE_TIMEOUT_MS) return null

    const { user } = session
    // A deactivated or soft-deleted account loses access immediately, without
    // waiting for its token to expire. This is the whole point of the hybrid.
    if (!user.isActive || user.deletedAt !== null) return null

    return {
      sessionId: session.id,
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
      twoFactorSatisfied: user.totpEnabledAt !== null,
      recoveryCodesAcknowledged: user.recoveryCodesAcknowledgedAt !== null,
    }
  },
)

/**
 * Extends the idle window.
 *
 * Deliberately not awaited by request handlers on the hot path — a failed
 * touch shortens a session, which is the safe direction to fail.
 */
export async function touchSession(sessionId: string): Promise<void> {
  await db.session.update({
    where: { id: sessionId },
    data: { lastSeenAt: new Date() },
  })
}

export async function revokeSession(sessionId: string): Promise<void> {
  await db.session.updateMany({
    where: { id: sessionId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

/**
 * Revokes every session for a user.
 *
 * Called on password change, role change, deactivation, and 2FA reset. Each of
 * those is a statement that previously-granted access should end now — not
 * whenever the tokens happen to expire.
 */
export async function revokeAllSessions(userId: string): Promise<number> {
  const result = await db.session.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
  return result.count
}

/**
 * Revokes every session for a user EXCEPT the one making the request.
 *
 * For actions performed by the account holder that should evict everyone else
 * without evicting themselves: enrolling a second factor, or a deliberate
 * "sign out my other devices".
 *
 * Using `revokeAllSessions` for enrolment would log the user out at the exact
 * moment their one-time recovery codes are on screen — codes that are stored
 * only as hashes and can never be shown again. They would be locked out by the
 * very step that was meant to secure them.
 */
export async function revokeOtherSessions(userId: string, keepSessionId: string): Promise<number> {
  const result = await db.session.updateMany({
    where: { userId, revokedAt: null, id: { not: keepSessionId } },
    data: { revokedAt: new Date() },
  })
  return result.count
}

/**
 * Converts a session into the `ViewerScope` used by every repository.
 *
 * This is the single point where authentication becomes authorisation. An
 * anonymous or invalid session yields `PUBLIC_SCOPE`, so a mistake here fails
 * toward *less* visibility, never more.
 */
export function toViewerScope(session: AuthenticatedSession | null): ViewerScope {
  if (session === null) return PUBLIC_SCOPE
  return { kind: 'admin', userId: session.userId, role: session.role }
}

/** For admin routes: resolve or reject. */
export async function requireSession(sessionId: string | undefined): Promise<AuthenticatedSession> {
  const session = await resolveSession(sessionId)
  if (session === null) throw new UnauthenticatedError({ reason: 'no_valid_session' })
  return session
}
