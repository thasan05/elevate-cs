import { z } from 'zod'

/**
 * Enquiry form contract.
 *
 * ONE schema, imported by both the client form and the Server Action. The
 * client copy is a UX affordance; the server copy is the security boundary.
 * Any divergence between them is a vulnerability, which is why there is only
 * one.
 *
 * Seven fields. Phase 3 §11 fixed that number deliberately — an eleven-field
 * form is a bureaucratic experience, and this is the site's only conversion
 * path.
 *
 * Reference: 03-UI-UX-BLUEPRINT.md §11, 04-TECHNICAL-ARCHITECTURE.md §1.8
 */

export const ENQUIRY_TYPES = ['CONSULTING', 'DELIVERY', 'SPEAKING', 'MEDIA', 'OTHER'] as const
export type EnquiryType = (typeof ENQUIRY_TYPES)[number]

export const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES, {
    errorMap: () => ({ message: 'Choose the kind of enquiry this is.' }),
  }),

  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(120, 'That name is longer than we can store.'),

  /**
   * REQUIRED, deliberately.
   *
   * This is the one place friction is *added*. It slightly reduces volume and
   * materially raises quality — an enquiry with no organisation is rarely from
   * the target audience. Phase 3 §20.5 records it as an explicit trade rather
   * than an assumption.
   */
  organisation: z
    .string()
    .trim()
    .min(2, 'Please enter your organisation.')
    .max(160, 'That organisation name is longer than we can store.'),

  roleTitle: z.string().trim().max(120).optional().or(z.literal('')),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(254, 'That email address is not valid.'),

  /**
   * Loose by design. Bangladeshi numbers are written +8801…, 01…, with spaces,
   * with hyphens, occasionally with a country code in brackets. A strict
   * pattern would reject real numbers from real clients — the cost of a
   * malformed optional field is nil, the cost of rejecting a Ministry
   * official's phone number is a lost enquiry.
   */
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+\d\s()\-.]*$/, 'Please enter a valid phone number.')
    .optional()
    .or(z.literal('')),

  message: z
    .string()
    .trim()
    .min(20, 'Please add a little more detail — at least a sentence or two.')
    .max(5_000, 'Please keep the message under 5,000 characters.'),

  consentPrivacy: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm you agree to the privacy terms.' }),
  }),

  // --- Context, populated by the page, not by the visitor -------------------
  sourcePage: z.string().max(255).optional(),
  sourceProjectId: z.string().uuid().optional(),

  // --- Anti-spam ------------------------------------------------------------
  /**
   * Honeypot. Hidden from humans and from assistive technology; only a bot
   * that fills every field will populate it.
   *
   * Chosen over a CAPTCHA because a CAPTCHA is an accessibility barrier and,
   * for this audience, an insult — Phase 3 §11 rules it out explicitly.
   *
   * DELIBERATELY PERMISSIVE. An earlier draft used `z.literal('')`, which
   * REJECTED a filled honeypot at the schema boundary — handing the bot a
   * validation error that tells it exactly which field to stop filling. The
   * value of a honeypot is that the sender believes it worked. It must parse
   * cleanly here and be flagged silently downstream by `assessSpam`.
   */
  website: z.string().max(200).optional(),

  /**
   * Milliseconds the form was on screen before submission. A genuine enquiry
   * from a senior professional takes tens of seconds to write; a script posts
   * instantly.
   */
  elapsedMs: z.coerce.number().int().nonnegative().optional(),
})

export type EnquiryInput = z.infer<typeof enquirySchema>

/** Minimum plausible completion time. Below this, treat as automated. */
export const MIN_COMPLETION_MS = 3_000

export interface SpamAssessment {
  isSpam: boolean
  reasons: string[]
}

/**
 * Heuristic scoring, applied AFTER schema validation.
 *
 * Deliberately conservative. A false positive silently discards a real
 * enquiry from a Ministry — the single worst outcome this system can produce —
 * so every rule here is one that a genuine sender essentially cannot trigger.
 *
 * Suspected spam is stored with status SPAM rather than rejected, so a
 * mistake is recoverable rather than invisible.
 */
export function assessSpam(input: EnquiryInput): SpamAssessment {
  const reasons: string[] = []

  if (input.website !== undefined && input.website !== '') reasons.push('honeypot_filled')

  if (input.elapsedMs !== undefined && input.elapsedMs < MIN_COMPLETION_MS) {
    reasons.push('submitted_too_fast')
  }

  // Link-stuffing. A real enquiry occasionally includes one URL; five is a
  // pitch for search-engine services.
  const linkCount = (input.message.match(/https?:\/\//gi) ?? []).length
  if (linkCount >= 5) reasons.push('excessive_links')

  // A message pasted as a single unbroken token is not prose.
  if (/\S{200,}/.test(input.message)) reasons.push('unbroken_token')

  if (/\[url=|\[link=|<a\s+href/i.test(input.message)) reasons.push('markup_injection')

  return { isSpam: reasons.length > 0, reasons }
}
