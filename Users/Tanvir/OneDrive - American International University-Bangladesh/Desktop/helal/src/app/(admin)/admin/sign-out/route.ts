import { NextResponse, type NextRequest } from 'next/server'

import { logger } from '@/lib/logger'
import { auth, signOut } from '@/server/auth/config'
import { recordAudit } from '@/server/services/audit.service'
import { resolveSession, revokeSession, toViewerScope } from '@/server/auth/session'

/**
 * Sign out.
 *
 * POST only. A GET sign-out is CSRF-able: an `<img src="/admin/sign-out">` on
 * any page the user visits would end their session. Harmless as attacks go,
 * but it is free to prevent and its absence signals carelessness elsewhere.
 *
 * Two steps, and the ORDER matters:
 *   1. Revoke the database session — this is what actually ends access, and
 *      it must happen even if cookie clearing fails.
 *   2. Clear the cookie.
 *
 * Doing it the other way round leaves a live session row behind if step 2
 * throws, and the token would keep working until it expired. (ADR-015)
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const token = await auth()
    const sessionId = typeof token?.sessionId === 'string' ? token.sessionId : undefined
    const session = await resolveSession(sessionId)

    if (session !== null) {
      await revokeSession(session.sessionId)

      await recordAudit(toViewerScope(session), {
        action: 'LOGOUT',
        entityType: 'User',
        entityId: session.userId,
      })
    }

    await signOut({ redirect: false })
  } catch (error) {
    // Never block a sign-out. A user trying to leave — possibly because they
    // are on a shared machine — must not be held there by an error. The
    // redirect happens regardless; the failure is logged and alerted.
    logger.error('sign-out encountered an error', error)
  }

  return NextResponse.redirect(new URL('/admin/sign-in', request.url), {
    status: 303,
    headers: { 'Cache-Control': 'no-store' },
  })
}

/** Explicit rejection, so a GET fails loudly rather than appearing to work. */
export function GET(): NextResponse {
  return NextResponse.json(
    { error: { code: 'FORBIDDEN', message: 'Sign out must be submitted as a POST request.' } },
    { status: 405, headers: { Allow: 'POST' } },
  )
}
