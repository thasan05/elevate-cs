'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { logger } from '@/lib/logger'
import { requireAdminAction } from '@/server/auth/guard'
import { createEnrolment, verifyCode } from '@/server/auth/totp'
import { generateRecoveryCodes } from '@/server/auth/tokens'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'
import { revokeOtherSessions } from '@/server/auth/session'

/**
 * Two-factor enrolment.
 *
 * Mandatory for Owner and Editor. This admin panel controls the public
 * representation of a person whose credibility is his professional asset, and
 * it holds metadata about defence and government projects — a single
 * compromised password without a second factor lets an attacker publish
 * arbitrary content under his name.
 *
 * Two steps, and the separation matters: the secret is NOT persisted until a
 * code generated from it has been verified. A secret stored at the moment the
 * QR code is displayed would lock out anyone who closes the tab before
 * scanning — they would then have 2FA enabled with no authenticator holding
 * the secret, and no way in.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.6
 */

/** `FormData.get` returns `FormDataEntryValue`; every read here wants a string. */
function field(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

export type EnrolmentState =
  | { step: 'idle' }
  | { step: 'scanning'; secretBase32: string; otpauthUri: string }
  | { step: 'complete'; recoveryCodes: string[] }
  | { step: 'error'; message: string; secretBase32?: string; otpauthUri?: string }

export async function beginEnrolmentAction(): Promise<EnrolmentState> {
  const { session } = await requireAdminAction({ allowPendingEnrolment: true })

  if (session.twoFactorSatisfied) {
    return { step: 'error', message: 'Two-factor authentication is already set up on this account.' }
  }

  const enrolment = createEnrolment(session.email)

  // Held in the form, not in the database. See the header.
  return { step: 'scanning', secretBase32: enrolment.secretBase32, otpauthUri: enrolment.otpauthUri }
}

const confirmSchema = z.object({
  secretBase32: z.string().min(16).max(64),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the six digits from your authenticator app.'),
})

export async function confirmEnrolmentAction(
  _previous: EnrolmentState,
  formData: FormData,
): Promise<EnrolmentState> {
  const { session, scope } = await requireAdminAction({ allowPendingEnrolment: true })

  const parsed = confirmSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      step: 'error',
      message: parsed.error.issues[0]?.message ?? 'Check the code and try again.',
      secretBase32: field(formData, 'secretBase32'),
      otpauthUri: field(formData, 'otpauthUri'),
    }
  }

  const { secretBase32, code } = parsed.data

  const result = verifyCode(secretBase32, session.email, code, null)
  if (!result.valid) {
    return {
      step: 'error',
      // Clock skew is by far the most common cause, and it is fixable by the
      // user. Saying only "invalid code" sends them round the same loop.
      message:
        'That code was not accepted. Check your phone’s clock is set automatically, then try the next code.',
      secretBase32,
      otpauthUri: field(formData, 'otpauthUri'),
    }
  }

  const recovery = generateRecoveryCodes()

  await db.user.update({
    where: { id: session.userId },
    data: {
      totpSecret: secretBase32,
      totpEnabledAt: new Date(),
      totpLastStep: result.step,
      recoveryCodeHashes: recovery.hashes,
    },
  })

  await recordAudit(scope, {
    action: 'PERMISSION_CHANGE',
    entityType: 'User',
    entityId: session.userId,
    diff: { twoFactor: { before: 'disabled', after: 'enabled' } },
  })

  // Every OTHER session is ended — but not this one. If the account was
  // compromised, enrolling a second factor must evict the intruder; ending the
  // current session too would log the user out at the exact moment their
  // one-time recovery codes are on screen.
  const revoked = await revokeOtherSessions(session.userId, session.sessionId)
  logger.warn('two-factor enrolled; other sessions revoked', {
    userId: session.userId,
    revoked,
  })

  revalidatePath('/admin')

  // Shown ONCE. Only hashes are stored, so there is no second chance to
  // display them — the UI has to make that unmistakable.
  return { step: 'complete', recoveryCodes: recovery.plaintext }
}
