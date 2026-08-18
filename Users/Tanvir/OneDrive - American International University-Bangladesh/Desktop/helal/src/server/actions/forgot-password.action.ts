'use server'

import { headers } from 'next/headers'
import { after } from 'next/server'
import { z } from 'zod'

import { serverEnv } from '@/lib/env.server'
import { logger } from '@/lib/logger'
import { checkRateLimit, rateLimitKey } from '@/server/auth/rate-limit'
import { generateToken, hashToken, resetTokenExpiry } from '@/server/auth/tokens'
import { db } from '@/server/db/client'
import { sendPasswordResetEmail } from '@/server/services/email.service'

/**
 * Requesting a password reset.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE RESPONSE IS IDENTICAL WHETHER OR NOT THE ACCOUNT EXISTS
 *
 * A form that says "no account with that address" is an account enumerator:
 * anyone can feed it addresses and learn which belong to people with access to
 * this CMS. For a site whose editors are named on the public pages, that is a
 * short list to guess and a useful one to have.
 *
 * Same message, and — because a real send is slow and a skipped one is not —
 * the email is scheduled with `after()` so the response leaves before the mail
 * provider is touched. Otherwise the timing says what the wording refuses to.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Rate limited twice over: per account, so one address cannot be used to
 * bombard somebody's inbox, and per IP, so the enumeration above cannot be run
 * at scale even against the uniform response.
 */

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
})

export type ForgotPasswordState = { step: 'idle' } | { step: 'sent' } | { step: 'error'; message: string }

/** Said whatever happened, short of an outright failure to accept the form. */
const UNIFORM_RESPONSE: ForgotPasswordState = { step: 'sent' }

export async function requestPasswordResetAction(
  _previous: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = schema.safeParse(Object.fromEntries(formData))

  // A malformed address is refused plainly. That reveals nothing about who has
  // an account, and pretending to send to "not-an-address" would be silly.
  if (!parsed.success) {
    return { step: 'error', message: 'Enter the email address you sign in with.' }
  }

  const { email } = parsed.data
  const requestHeaders = await headers()
  const ip = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

  const [perAccount, perIp] = await Promise.all([
    checkRateLimit('passwordResetPerAccount', rateLimitKey(email)),
    checkRateLimit('passwordResetPerIp', rateLimitKey(ip)),
  ])

  if (!perAccount.allowed || !perIp.allowed) {
    // Still uniform. "Too many attempts" for a specific address would confirm
    // the address, which is the whole thing this is protecting.
    logger.warn('password reset rate limited', { limited: perAccount.allowed ? 'ip' : 'account' })
    return UNIFORM_RESPONSE
  }

  const user = await db.user.findFirst({
    where: { email, deletedAt: null, isActive: true },
    select: { id: true, name: true, email: true },
  })

  if (user === null) {
    logger.info('password reset requested for unknown or inactive account')
    return UNIFORM_RESPONSE
  }

  const token = generateToken()

  await db.passwordResetToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: resetTokenExpiry() },
  })

  /*
   * Scheduled, not awaited — for timing symmetry, and because a mail-provider
   * outage must not turn into an error the user reads as "your account does
   * not exist". The failure is loud in the logs, which is where it belongs.
   */
  after(async () => {
    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        url: `${serverEnv.AUTH_URL}/admin/set-password/${token}`,
      })
    } catch (error) {
      logger.error('password reset email could not be sent', error, { userId: user.id })
    }
  })

  return UNIFORM_RESPONSE
}
