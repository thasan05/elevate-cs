import 'server-only'

import { decodeRecoveryCodeHashes, encodeRecoveryCodeHashes } from './recovery-codes'

import { UnauthenticatedError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'
import { PUBLIC_SCOPE } from '@/server/repositories/scope'

import { consumeTimingBudget, hashPassword, needsRehash, verifyPassword } from './password'
import { enforceRateLimit, resetRateLimit } from './rate-limit'
import { consumeRecoveryCode } from './tokens'
import { requiresTwoFactor, verifyCode } from './totp'

/**
 * The login flow.
 *
 * Every branch that can distinguish "no such account" from "wrong password"
 * has been deliberately flattened. An attacker learns exactly one bit from a
 * failed attempt: it failed.
 *
 * Order of operations matters and is not arbitrary:
 *   1. Rate limit BEFORE any database work, so a flood costs us nothing.
 *   2. Constant-time password comparison, including for unknown accounts.
 *   3. Lockout state checked after the password, so a locked account does not
 *      reveal itself to someone who does not know the password.
 *   4. Second factor last, and only for roles that require it.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.2, §4.6, §4.8, §4.9
 */

const LOCKOUT_THRESHOLD = 5
const LOCKOUT_BASE_MINUTES = 15
const GENERIC_FAILURE = 'Those credentials are not valid.'

export interface LoginInput {
  email: string
  password: string
  /** TOTP code or recovery code, when the account has a second factor. */
  secondFactor?: string | undefined
  ipHash?: string | undefined
  userAgent?: string | undefined
}

export type LoginResult =
  | { status: 'success'; sessionId: string; userId: string; role: string }
  | { status: 'second_factor_required'; challengeUserId: string }

export async function authenticate(input: LoginInput): Promise<LoginResult> {
  const email = input.email.trim().toLowerCase()

  // 1 — Throttle before touching the database.
  await enforceRateLimit('loginPerAccount', email)
  if (input.ipHash !== undefined) await enforceRateLimit('loginPerIp', input.ipHash)

  const user = await db.user.findFirst({
    where: { email, deletedAt: null },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      passwordHash: true,
      isActive: true,
      failedLoginCount: true,
      lockedUntil: true,
      totpSecret: true,
      totpEnabledAt: true,
      totpLastStep: true,
      recoveryCodeHashes: true,
    },
  })

  // 2 — Constant time regardless of whether the account exists.
  if (user === null) {
    await consumeTimingBudget(input.password)
    await recordFailure(email, null, input, 'unknown_account')
    throw new UnauthenticatedError({ reason: 'invalid_credentials' })
  }

  const passwordValid = await verifyPassword(user.passwordHash, input.password)

  if (!passwordValid) {
    await registerFailedAttempt(user.id, user.failedLoginCount)
    await recordFailure(email, user.id, input, 'bad_password')
    throw new UnauthenticatedError({ reason: 'invalid_credentials' })
  }

  // 3 — Lockout and deactivation are checked only after the password is known
  //     to be correct. Checking earlier would tell an attacker with a wrong
  //     password that the account exists and is under attack.
  if (!user.isActive) {
    await recordFailure(email, user.id, input, 'inactive_account')
    throw new UnauthenticatedError({ reason: 'invalid_credentials' })
  }

  if (user.lockedUntil !== null && user.lockedUntil.getTime() > Date.now()) {
    await recordFailure(email, user.id, input, 'locked')
    throw new UnauthenticatedError({ reason: 'account_locked' })
  }

  // 4 — Second factor.
  const twoFactorEnrolled = user.totpEnabledAt !== null && user.totpSecret !== null

  if (twoFactorEnrolled) {
    if (input.secondFactor === undefined || input.secondFactor === '') {
      return { status: 'second_factor_required', challengeUserId: user.id }
    }

    const accepted = await verifySecondFactor(user, input.secondFactor)
    if (!accepted) {
      await registerFailedAttempt(user.id, user.failedLoginCount)
      await recordFailure(email, user.id, input, 'bad_second_factor')
      throw new UnauthenticatedError({ reason: 'invalid_credentials' })
    }
  } else if (requiresTwoFactor(user.role)) {
    // OWNER and EDITOR must enrol. Signing in once to reach the enrolment
    // screen is permitted; every other admin action is gated downstream on
    // `twoFactorSatisfied`.
    logger.warn('privileged account without second factor', { userId: user.id, role: user.role })
  }

  // Opportunistic hash upgrade — the plaintext is available exactly once per
  // login, so this is the only moment a parameter increase can be applied to
  // an existing account.
  const rehash = needsRehash(user.passwordHash) ? await hashPassword(input.password) : undefined

  const session = await db.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        ...(rehash === undefined ? {} : { passwordHash: rehash }),
      },
    })

    return tx.session.create({
      data: {
        userId: user.id,
        token: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
        ipHash: input.ipHash ?? null,
        userAgent: input.userAgent ?? null,
      },
      select: { id: true },
    })
  })

  await resetRateLimit('loginPerAccount', email)

  await recordAudit(
    { kind: 'admin', userId: user.id, role: user.role },
    {
      action: 'LOGIN',
      entityType: 'User',
      entityId: user.id,
      ipHash: input.ipHash,
      userAgent: input.userAgent,
    },
  )

  return { status: 'success', sessionId: session.id, userId: user.id, role: user.role }
}

/**
 * Accepts either a TOTP code or a recovery code.
 *
 * A consumed recovery code is removed from the stored set in the same write —
 * a recovery code that survives its own use is not single-use.
 */
async function verifySecondFactor(
  user: {
    id: string
    email: string
    totpSecret: string | null
    totpLastStep: number | null
    recoveryCodeHashes: string
  },
  supplied: string,
): Promise<boolean> {
  if (user.totpSecret !== null) {
    const result = verifyCode(user.totpSecret, user.email, supplied, user.totpLastStep)
    if (result.valid && result.step !== null) {
      // Persisting the accepted step is what makes a TOTP code single-use.
      //
      // The conditional update is the concurrency guard: two simultaneous
      // requests carrying the same code both pass `verifyCode`, but only the
      // first satisfies `totpLastStep: { lt: step }` and updates a row. The
      // second sees count 0 and is rejected. A read-then-write without this
      // guard is a genuine replay window under concurrency.
      const claimed = await db.user.updateMany({
        where: {
          id: user.id,
          OR: [{ totpLastStep: null }, { totpLastStep: { lt: result.step } }],
        },
        data: { totpLastStep: result.step },
      })
      return claimed.count === 1
    }
  }

  const recovery = consumeRecoveryCode(supplied, decodeRecoveryCodeHashes(user.recoveryCodeHashes))
  if (recovery.matched) {
    await db.user.update({
      where: { id: user.id },
      data: { recoveryCodeHashes: encodeRecoveryCodeHashes(recovery.remaining) },
    })
    logger.warn('recovery code consumed', {
      userId: user.id,
      remaining: recovery.remaining.length,
    })
    return true
  }

  return false
}

/**
 * Escalating lockout. 15 minutes, then 30, then 60, capped at 24 hours.
 *
 * Persisted in Postgres rather than Redis so a lockout survives a cache
 * outage — this is the second layer that makes `rate-limit.ts`'s fail-open
 * behaviour an acceptable trade.
 */
async function registerFailedAttempt(userId: string, currentCount: number): Promise<void> {
  const next = currentCount + 1
  if (next < LOCKOUT_THRESHOLD) {
    await db.user.update({ where: { id: userId }, data: { failedLoginCount: next } })
    return
  }

  const overage = next - LOCKOUT_THRESHOLD
  const minutes = Math.min(LOCKOUT_BASE_MINUTES * 2 ** overage, 24 * 60)

  await db.user.update({
    where: { id: userId },
    data: { failedLoginCount: next, lockedUntil: new Date(Date.now() + minutes * 60_000) },
  })

  logger.warn('account locked', { userId, failedAttempts: next, lockoutMinutes: minutes })
}

async function recordFailure(
  _email: string,
  userId: string | null,
  input: LoginInput,
  reason: string,
): Promise<void> {
  await recordAudit(PUBLIC_SCOPE, {
    action: 'LOGIN_FAILED',
    entityType: 'User',
    entityId: userId ?? undefined,
    // The email is redacted by the logger and by the audit writer; `reason`
    // carries the diagnostic value without the identifier.
    diff: { reason: { before: null, after: reason } },
    ipHash: input.ipHash,
    userAgent: input.userAgent,
  })
}

export { GENERIC_FAILURE }
