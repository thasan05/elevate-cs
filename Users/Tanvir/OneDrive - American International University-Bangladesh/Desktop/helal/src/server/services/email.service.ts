import 'server-only'

import { Resend } from 'resend'

import { serverEnv } from '@/lib/env.server'
import { ExternalServiceError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { EnquiryInput } from '@/features/enquiry/schema'

/**
 * Transactional email.
 *
 * Two flows only. Both concern the site's single conversion path, and the
 * failure mode is silent: a form that submits successfully while the
 * notification lands in spam looks like "nobody ever contacts me through the
 * website". Phase 4 §16 risk 9.
 *
 * The controls against that are operational, not code: SPF, DKIM and DMARC on
 * a dedicated sending subdomain, bounce webhooks, and an alert on bounce rate.
 * What this module contributes is that every failure is loud.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.9
 */

const resend = new Resend(serverEnv.RESEND_API_KEY)

/** Response window quoted to the sender. Publish only if it is honoured. */
const RESPONSE_WINDOW = 'two business days'

/**
 * Notification to the client.
 *
 * `replyTo` is the enquirer, so replying from a phone works without
 * copy-pasting an address out of the body — the difference between a reply
 * sent from a taxi and one deferred to a desk.
 */
export async function sendEnquiryNotification(input: EnquiryInput): Promise<void> {
  const subject = `Enquiry — ${input.organisation} (${input.type.toLowerCase()})`

  const { error } = await resend.emails.send({
    from: serverEnv.EMAIL_FROM,
    to: serverEnv.EMAIL_ENQUIRY_RECIPIENT,
    replyTo: input.email,
    subject,
    text: [
      `Type:         ${input.type}`,
      `Name:         ${input.name}`,
      `Organisation: ${input.organisation}`,
      input.roleTitle === undefined || input.roleTitle === '' ? null : `Role:         ${input.roleTitle}`,
      `Email:        ${input.email}`,
      input.phone === undefined || input.phone === '' ? null : `Phone:        ${input.phone}`,
      input.sourcePage === undefined ? null : `From page:    ${input.sourcePage}`,
      '',
      input.message,
    ]
      .filter((line): line is string => line !== null)
      .join('\n'),
  })

  if (error) {
    // Thrown so the caller logs and alerts. The enquiry itself is already
    // durable in the database, so nothing is lost — but nobody has been told.
    throw new ExternalServiceError('resend:notification', error)
  }
}

/**
 * Acknowledgement to the sender.
 *
 * A conversion feature, not a courtesy. Stating the response window removes
 * the "did this reach anyone?" hesitation Phase 3 identified as the last
 * friction before conversion — and it is the first thing a Ministry official
 * receives from him, so it carries the brand's tone: composed, specific, no
 * exclamation marks.
 */
export async function sendEnquiryAcknowledgement(input: EnquiryInput): Promise<void> {
  const { error } = await resend.emails.send({
    from: serverEnv.EMAIL_FROM,
    to: input.email,
    subject: 'Your enquiry has been received',
    text: [
      `Dear ${input.name},`,
      '',
      `Thank you for your enquiry. It has been received and you can expect a reply within ${RESPONSE_WINDOW}.`,
      '',
      'For reference, this is what you sent:',
      '',
      input.message,
      '',
      '—',
      'Abu Helal Rashid Reza',
      'Civil engineering and construction executive, Dhaka',
    ].join('\n'),
  })

  if (error) {
    // The error object goes through the redacting logger rather than being
    // stringified here — `String(error)` on a provider error yields
    // '[object Object]' and loses the diagnostic entirely.
    logger.warn('acknowledgement delivery failed', { providerError: error })
  }
}

/**
 * Password reset link.
 *
 * ── SENT ONLY WHEN THE ACCOUNT EXISTS, BUT NEVER SAID SO ─────────────────
 * The caller returns the same message either way. This function is reached
 * only for a real account, which means the DIFFERENCE IN TIMING is the leak to
 * worry about, not the message — so the caller schedules it with `after()` and
 * the response goes out before the mail provider is touched at all.
 *
 * The link is the credential. It is short-lived and single-use, and the body
 * says so, because a reset link forwarded to a colleague "in case you need it"
 * is a shared password by another name.
 */
export async function sendPasswordResetEmail(input: {
  to: string
  name: string
  url: string
}): Promise<void> {
  const { error } = await resend.emails.send({
    from: serverEnv.EMAIL_FROM,
    to: input.to,
    subject: 'Reset your password',
    text: [
      `${input.name},`,
      '',
      'Somebody asked to reset the password on your account for the site admin.',
      '',
      input.url,
      '',
      'The link works once and expires in 30 minutes.',
      '',
      'If this was not you, no action is needed — the link cannot be used without',
      'this email, and your current password still works. Tell whoever runs the',
      'site if you get these unexpectedly.',
    ].join('\n'),
  })

  if (error !== null) {
    logger.error('password reset email failed', error, { to: input.to })
    throw new ExternalServiceError('resend', error.message)
  }
}
