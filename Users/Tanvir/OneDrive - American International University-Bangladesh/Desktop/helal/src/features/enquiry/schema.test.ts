import { describe, expect, it } from 'vitest'

import { assessSpam, enquirySchema, type EnquiryInput } from './schema'

const valid = {
  type: 'DELIVERY',
  name: 'A. Official',
  organisation: 'Ministry of Housing and Public Works',
  email: 'A.Official@Example.GOV.BD',
  message: 'We are evaluating owner-side project direction for a housing programme in Barishal.',
  consentPrivacy: true,
} as const

function parsed(overrides: Partial<Record<string, unknown>> = {}): EnquiryInput {
  const result = enquirySchema.safeParse({ ...valid, ...overrides })
  if (!result.success) throw new Error(`fixture invalid: ${result.error.issues[0]?.message ?? ''}`)
  return result.data
}

describe('enquiry validation', () => {
  it('accepts a well-formed enquiry and normalises the email', () => {
    // Lowercased so a duplicate-submission rate limit keyed on the address
    // cannot be bypassed by changing capitalisation.
    expect(parsed().email).toBe('a.official@example.gov.bd')
  })

  it('requires an organisation', () => {
    // Deliberate friction: slightly lower volume, materially higher quality.
    const result = enquirySchema.safeParse({ ...valid, organisation: '' })
    expect(result.success).toBe(false)
  })

  it('requires explicit privacy consent as a literal true', () => {
    // `z.boolean()` would accept `false` and the row would then be refused by
    // a database CHECK constraint — a confusing 500 instead of a field error.
    expect(enquirySchema.safeParse({ ...valid, consentPrivacy: false }).success).toBe(false)
    expect(enquirySchema.safeParse({ ...valid, consentPrivacy: 'true' }).success).toBe(false)
  })

  it('rejects a message too short to act on', () => {
    expect(enquirySchema.safeParse({ ...valid, message: 'call me' }).success).toBe(false)
  })

  it.each(['+880 1781 735095', '01781735095', '+880-1781-735095', '(+880) 1781 735095', ''])(
    'accepts the phone format %o that a real sender would type',
    (phone) => {
      // A strict pattern here would reject genuine Bangladeshi numbers. The cost
      // of a loose optional field is nil; the cost of rejecting a Ministry
      // official's number is a lost enquiry.
      expect(enquirySchema.safeParse({ ...valid, phone }).success).toBe(true)
    },
  )

  it('rejects a phone field used as a text smuggling channel', () => {
    expect(enquirySchema.safeParse({ ...valid, phone: 'call <script>' }).success).toBe(false)
  })

  it('rejects an oversized message rather than truncating it', () => {
    // Truncation would silently discard the end of a genuine enquiry.
    expect(enquirySchema.safeParse({ ...valid, message: 'x'.repeat(5_001) }).success).toBe(false)
  })
})

describe('spam heuristics', () => {
  it('passes a genuine enquiry', () => {
    expect(assessSpam(parsed({ elapsedMs: 45_000 })).isSpam).toBe(false)
  })

  it('flags a filled honeypot', () => {
    const input = { ...parsed(), website: 'http://spam.example' } as EnquiryInput
    expect(assessSpam(input).reasons).toContain('honeypot_filled')
  })

  it('flags an implausibly fast submission', () => {
    expect(assessSpam(parsed({ elapsedMs: 400 })).reasons).toContain('submitted_too_fast')
  })

  it('flags link stuffing but tolerates a single reference', () => {
    const oneLink = parsed({ message: `See our brief at https://example.com for the full scope of works.` })
    expect(assessSpam(oneLink).isSpam).toBe(false)

    const many = parsed({
      message: Array.from({ length: 6 }, (_, i) => `https://spam${String(i)}.example`).join(' plus '),
    })
    expect(assessSpam(many).reasons).toContain('excessive_links')
  })

  it('flags markup injection attempts', () => {
    const input = parsed({ message: 'Great site <a href="http://spam.example">click</a> for SEO services.' })
    expect(assessSpam(input).reasons).toContain('markup_injection')
  })

  it('does not flag ordinary prose containing technical punctuation', () => {
    // False positives silently discard real enquiries. Every rule must be one
    // a genuine sender essentially cannot trigger.
    const input = parsed({
      message:
        'Regarding the BNS Sher-E-Bangla project (12 buildings, parade ground) — could we discuss scope, budget & programme? Ref: BD/2026-114.',
      elapsedMs: 60_000,
    })
    expect(assessSpam(input).isSpam).toBe(false)
  })
})
