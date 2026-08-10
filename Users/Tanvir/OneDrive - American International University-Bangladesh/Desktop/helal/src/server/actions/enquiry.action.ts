'use server'

import { createHmac } from 'node:crypto'
import { headers } from 'next/headers'
import { after } from 'next/server'

import { serverEnv } from '@/lib/env.server'
import { ValidationError, normalizeError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { assessSpam, enquirySchema, type EnquiryInput } from '@/features/enquiry/schema'
import { enforceRateLimit } from '@/server/auth/rate-limit'
import { db } from '@/server/db/client'
import { sendEnquiryNotification, sendEnquiryAcknowledgement } from '@/server/services/email.service'

/**
 * Enquiry submission — the site's only conversion path.
 *
 * Everything upstream of this function exists to produce one qualified message
 * from a Ministry, a developer or a board. Losing one silently is the worst
 * outcome the system can produce, and that shapes every decision below:
 *
 *   • The database write and the notification email are SEPARATE steps. The
 *     enquiry is persisted first and the email is best-effort. A mail-provider
 *     outage must never discard the message — it is recoverable from the
 *     database, and the failure alerts.
 *   • Suspected spam is STORED with status SPAM, never rejected. A false
 *     positive is then recoverable rather than invisible.
 *   • The response is identical whether or not the message was flagged, so a
 *     spammer cannot probe the heuristics.
 *
 * Reference: 03-UI-UX-BLUEPRINT.md §11, §20; 04-TECHNICAL-ARCHITECTURE.md §16 risk 9
 */

export type EnquiryResult =
  { ok: true; reference: string } | { ok: false; fieldErrors: Record<string, string>; formError?: string }

export async function submitEnquiryAction(raw: unknown): Promise<EnquiryResult> {
  const requestHeaders = await headers()
  const ipHash = hashIp(requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null)
  const userAgent = requestHeaders.get('user-agent')?.slice(0, 256) ?? null

  try {
    // Re-validated server-side with the same schema the client used. Client
    // validation is a UX affordance and provides zero security — this is the
    // step that actually matters, and it is the one most commonly skipped in
    // Server Action codebases.
    const parsed = enquirySchema.safeParse(raw)

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0]
        if (typeof field === 'string' && fieldErrors[field] === undefined) {
          fieldErrors[field] = issue.message
        }
      }
      return { ok: false, fieldErrors }
    }

    const input: EnquiryInput = parsed.data

    // Rate limiting AFTER validation but BEFORE persistence: a malformed
    // submission should not consume a legitimate sender's quota, and a valid
    // one should not reach the database if they are flooding.
    if (ipHash !== null) await enforceRateLimit('enquiryPerIp', ipHash)
    await enforceRateLimit('enquiryPerEmail', input.email)

    const spam = assessSpam(input)

    const enquiry = await db.enquiry.create({
      data: {
        type: input.type,
        name: input.name,
        organisation: input.organisation,
        roleTitle: emptyToNull(input.roleTitle),
        email: input.email,
        phone: emptyToNull(input.phone),
        message: input.message,
        sourcePage: input.sourcePage ?? null,
        sourceProjectId: input.sourceProjectId ?? null,
        consentPrivacy: input.consentPrivacy,
        ipHash,
        userAgent,
        status: spam.isSpam ? 'SPAM' : 'NEW',
      },
      select: { id: true, createdAt: true },
    })

    if (spam.isSpam) {
      logger.warn('enquiry flagged as spam', { enquiryId: enquiry.id, reasons: spam.reasons })
    } else {
      // Deferred, NOT fire-and-forget.
      //
      // A bare `void deliverNotifications(...)` is a serious bug in a
      // serverless runtime: the instance may be frozen or torn down the moment
      // the response is returned, so the promise never settles and the email
      // is never sent. The enquiry sits in the database while the client
      // concludes nobody uses the site.
      //
      // `after()` keeps the invocation alive until the callback completes,
      // while still returning the response immediately — the sender is not
      // made to wait on a mail provider, and the mail actually goes.
      after(async () => {
        await deliverNotifications(enquiry.id, input)
      })
    }

    logger.info('enquiry received', {
      enquiryId: enquiry.id,
      type: input.type,
      sourcePage: input.sourcePage,
      flagged: spam.isSpam,
    })

    // Identical response either way.
    return { ok: true, reference: referenceFor(enquiry.id, enquiry.createdAt) }
  } catch (thrown) {
    const error = normalizeError(thrown)

    if (error instanceof ValidationError && error.details !== undefined) {
      return { ok: false, fieldErrors: toFieldErrors(error.details) }
    }

    logger.error('enquiry submission failed', error, { ipHashPresent: ipHash !== null })

    return {
      ok: false,
      fieldErrors: {},
      // The mailto fallback is not decoration. If this path is broken, a
      // serious enquiry must still have somewhere to go.
      formError: error.publicMessage,
    }
  }
}

/**
 * Notification to the client, acknowledgement to the sender.
 *
 * The acknowledgement is a conversion feature, not a courtesy: it states the
 * response window, which is what removes the "did this reach anyone?"
 * hesitation Phase 3 identified as the last friction before conversion.
 */
async function deliverNotifications(enquiryId: string, input: EnquiryInput): Promise<void> {
  try {
    await sendEnquiryNotification(input)
  } catch (error) {
    // Alerted on. An enquiry that saved but never notified looks to the client
    // like no enquiry at all — this is the silent total-failure mode.
    logger.error('enquiry notification failed', error, { enquiryId })
  }

  try {
    await sendEnquiryAcknowledgement(input)
  } catch (error) {
    logger.warn('enquiry acknowledgement failed', { enquiryId, error: String(error) })
  }
}

/**
 * A short human-quotable reference.
 *
 * Derived from the id, not the id itself — exposing a raw primary key invites
 * enumeration attempts, and a UUID is unusable over the phone.
 */
function referenceFor(id: string, createdAt: Date): string {
  const suffix = createHmac('sha256', serverEnv.IP_HASH_SALT)
    .update(id)
    .digest('base64url')
    .slice(0, 6)
    .toUpperCase()
  return `${createdAt.getUTCFullYear().toString().slice(2)}${String(createdAt.getUTCMonth() + 1).padStart(2, '0')}-${suffix}`
}

function hashIp(ip: string | null): string | null {
  if (ip === null || ip === '') return null
  return createHmac('sha256', serverEnv.IP_HASH_SALT).update(ip).digest('base64url')
}

function emptyToNull(value: string | undefined): string | null {
  return value === undefined || value.trim() === '' ? null : value.trim()
}

function toFieldErrors(details: Record<string, unknown>): Record<string, string> {
  const output: Record<string, string> = {}
  for (const [key, value] of Object.entries(details)) {
    if (typeof value === 'string') output[key] = value
  }
  return output
}
