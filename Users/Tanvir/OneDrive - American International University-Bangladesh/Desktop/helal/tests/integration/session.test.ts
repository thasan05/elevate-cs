import { PrismaClient } from '@prisma/client'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { resolveSession, revokeAllSessions, revokeSession, toViewerScope } from '@/server/auth/session'

import { resetDatabase } from './helpers/fixtures'

/**
 * ADR-015 verification.
 *
 * The hybrid exists because Auth.js's Credentials provider forces a stateless
 * JWT, and a stateless token cannot be revoked. Every test below asserts a
 * property the JWT alone cannot provide.
 *
 * The last one is the regression guard for the hybrid itself: if the database
 * check is ever removed as an "optimisation", a stale or forged session id
 * starts passing and nothing else in the suite would notice.
 */

const db = new PrismaClient()

afterAll(async () => {
  await db.$disconnect()
})

async function createUserWithSession(
  overrides: {
    role?: 'OWNER' | 'EDITOR' | 'CONTRIBUTOR' | 'VIEWER'
    isActive?: boolean
    createdAt?: Date
    lastSeenAt?: Date
    expiresAt?: Date
  } = {},
) {
  const user = await db.user.create({
    data: {
      email: `user-${Math.random().toString(36).slice(2)}@example.com`,
      name: 'Test User',
      passwordHash: 'argon2-placeholder',
      role: overrides.role ?? 'EDITOR',
      isActive: overrides.isActive ?? true,
      totpEnabledAt: new Date(),
    },
  })

  const session = await db.session.create({
    data: {
      userId: user.id,
      token: crypto.randomUUID(),
      expiresAt: overrides.expiresAt ?? new Date(Date.now() + 8 * 60 * 60 * 1000),
      ...(overrides.createdAt === undefined ? {} : { createdAt: overrides.createdAt }),
      ...(overrides.lastSeenAt === undefined ? {} : { lastSeenAt: overrides.lastSeenAt }),
    },
  })

  return { user, session }
}

beforeEach(async () => {
  await resetDatabase(db)
})

describe('session validation (ADR-015)', () => {
  it('1 — refuses a revoked session on the very next request', async () => {
    const { session } = await createUserWithSession()
    expect(await resolveSession(session.id)).not.toBeNull()

    await revokeSession(session.id)

    // A stateless JWT would still be accepted here until it expired. This is
    // the entire reason the hybrid exists.
    expect(await resolveSession(session.id)).toBeNull()
  })

  it('2 — reflects a role change on the next request, not on next sign-in', async () => {
    const { user, session } = await createUserWithSession({ role: 'EDITOR' })

    const before = await resolveSession(session.id)
    expect(before?.role).toBe('EDITOR')

    await db.user.update({ where: { id: user.id }, data: { role: 'VIEWER' } })

    // The role is read from the database every time. The token never carries
    // it, so there is no stale copy to trust.
    const after = await resolveSession(session.id)
    expect(after?.role).toBe('VIEWER')
    expect(toViewerScope(after)).toMatchObject({ kind: 'admin', role: 'VIEWER' })
  })

  it('3 — refuses a deactivated or soft-deleted user immediately', async () => {
    const { user, session } = await createUserWithSession()

    await db.user.update({ where: { id: user.id }, data: { isActive: false } })
    expect(await resolveSession(session.id)).toBeNull()

    await db.user.update({ where: { id: user.id }, data: { isActive: true } })
    expect(await resolveSession(session.id)).not.toBeNull()

    await db.user.update({ where: { id: user.id }, data: { deletedAt: new Date() } })
    expect(await resolveSession(session.id)).toBeNull()
  })

  it('4 — refuses a session past its idle window even when expiresAt is future', async () => {
    // The absolute expiry is not the only bound. A laptop left open on a desk
    // is the case this guards.
    const { session } = await createUserWithSession({
      lastSeenAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000),
    })

    expect(await resolveSession(session.id)).toBeNull()
  })

  it('4b — refuses a session past its absolute window even when recently active', async () => {
    const { session } = await createUserWithSession({
      createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000),
      lastSeenAt: new Date(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    })

    expect(await resolveSession(session.id)).toBeNull()
  })

  it('5 — REFUSES A VALID-LOOKING SESSION ID THAT DOES NOT EXIST', async () => {
    // The regression guard for the hybrid itself. If the database lookup is
    // ever removed, a forged or stale `sid` in an otherwise-valid JWT starts
    // passing, and no other test in this suite would catch it.
    expect(await resolveSession(crypto.randomUUID())).toBeNull()
    expect(await resolveSession(undefined)).toBeNull()
    expect(await resolveSession('')).toBeNull()
  })

  it('revokes every session for a user on password or role change', async () => {
    const { user } = await createUserWithSession()
    await db.session.createMany({
      data: [
        { userId: user.id, token: crypto.randomUUID(), expiresAt: new Date(Date.now() + 3_600_000) },
        { userId: user.id, token: crypto.randomUUID(), expiresAt: new Date(Date.now() + 3_600_000) },
      ],
    })

    const revoked = await revokeAllSessions(user.id)
    expect(revoked).toBe(3)

    const live = await db.session.count({ where: { userId: user.id, revokedAt: null } })
    expect(live).toBe(0)
  })

  it('yields PUBLIC_SCOPE for an absent session, never an elevated one', () => {
    // Fails toward less visibility. A mistake here must never grant access.
    expect(toViewerScope(null)).toEqual({ kind: 'public' })
  })
})
