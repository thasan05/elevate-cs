'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'

import { isBreachedPassword } from '@/server/auth/breach'
import { hashPassword, validatePasswordPolicy } from '@/server/auth/password'
import { revokeAllSessions } from '@/server/auth/session'
import { hashToken } from '@/server/auth/tokens'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'
import { PUBLIC_SCOPE } from '@/server/repositories/scope'

/**
 * Setting a password from an invitation or reset link.
 *
 * ── UNAUTHENTICATED BY NECESSITY ─────────────────────────────────────────
 * The whole point is that the caller cannot sign in yet, so the token IS the
 * authentication. That makes the checks below the only thing standing between
 * a link and an account:
 *
 *   • matched by HASH, never by the raw value — the database holds no usable
 *     token, so a leaked backup grants nothing;
 *   • single-use, marked used inside the same transaction as the password
 *     write, so a replayed link cannot set a second password;
 *   • time-limited, and expiry is checked at redemption rather than trusted
 *     to a cleanup job that may not have run.
 *
 * Every failure gives the same message. A link that says "expired" tells an
 * attacker the token was real, which is one bit more than they should get.
 */

const setPasswordSchema = z
  .object({
    token: z.string().trim().min(16).max(128),
    password: z.string().min(1),
    confirmation: z.string().min(1),
  })
  .refine((value) => value.password === value.confirmation, {
    path: ['confirmation'],
    message: 'Those did not match.',
  })

export type SetPasswordState = { step: 'idle' } | { step: 'error'; message: string }

const GENERIC_FAILURE = 'That link is not valid. Ask for a new one.'

export async function setPasswordAction(
  _previous: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  const parsed = setPasswordSchema.safeParse(Object.fromEntries(formData))

  if (!parsed.success) {
    return { step: 'error', message: parsed.error.issues[0]?.message ?? GENERIC_FAILURE }
  }

  const policy = await validatePasswordPolicy(parsed.data.password, isBreachedPassword)
  if (!policy.ok) return { step: 'error', message: policy.reason }

  const record = await db.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  })

  if (record?.usedAt != null || record == null || record.expiresAt <= new Date()) {
    return { step: 'error', message: GENERIC_FAILURE }
  }

  const passwordHash = await hashPassword(parsed.data.password)

  await db.$transaction(async (tx) => {
    // Marked used in the same transaction as the write. Separately, a crash
    // between them would leave a link that had already set a password and
    // could set another.
    await tx.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    })

    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
    })
  })

  // Every existing session ends. If this was a reset rather than an
  // invitation, the reason was very likely that somebody else had access.
  await revokeAllSessions(record.userId)

  await recordAudit(PUBLIC_SCOPE, {
    action: 'PERMISSION_CHANGE',
    entityType: 'user',
    entityId: record.userId,
    diff: { password: { before: 'unset', after: 'set' } },
  })

  redirect('/admin/sign-in')
}
