import { Secret, TOTP } from 'otpauth'
import { describe, expect, it } from 'vitest'

import { createEnrolment, requiresTwoFactor, verifyCode } from './totp'

/**
 * The replay test below is the one that matters.
 *
 * A TOTP code is valid for its whole 30-second window unless the server
 * records which step it accepted. Most implementations skip that step, which
 * means an attacker who observes a code — over the shoulder, through a
 * phishing proxy, from a screenshot in a support ticket — can reuse it. TOTP
 * is only single-use if the server makes it so.
 */

const EMAIL = 'owner@example.com'

function codeFor(secretBase32: string, at: Date): string {
  const totp = new TOTP({
    issuer: 'AHRR Admin',
    label: EMAIL,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(secretBase32),
  })
  return totp.generate({ timestamp: at.getTime() })
}

describe('TOTP enrolment', () => {
  it('issues a 160-bit secret and an otpauth URI', () => {
    const { secretBase32, otpauthUri } = createEnrolment(EMAIL)

    expect(Secret.fromBase32(secretBase32).bytes).toHaveLength(20)
    expect(otpauthUri).toMatch(/^otpauth:\/\/totp\//)
    expect(otpauthUri).toContain('AHRR%20Admin')
  })

  it('issues a distinct secret per enrolment', () => {
    expect(createEnrolment(EMAIL).secretBase32).not.toBe(createEnrolment(EMAIL).secretBase32)
  })
})

describe('TOTP verification', () => {
  const now = new Date('2026-08-06T10:00:00.000Z')

  it('accepts the current code', () => {
    const { secretBase32 } = createEnrolment(EMAIL)
    const result = verifyCode(secretBase32, EMAIL, codeFor(secretBase32, now), null, now)

    expect(result.valid).toBe(true)
    expect(result.step).toBeTypeOf('number')
  })

  it('tolerates one step of clock drift in each direction', () => {
    const { secretBase32 } = createEnrolment(EMAIL)
    const earlier = new Date(now.getTime() - 30_000)
    const later = new Date(now.getTime() + 30_000)

    expect(verifyCode(secretBase32, EMAIL, codeFor(secretBase32, earlier), null, now).valid).toBe(true)
    expect(verifyCode(secretBase32, EMAIL, codeFor(secretBase32, later), null, now).valid).toBe(true)
  })

  it('rejects a code from outside the window', () => {
    const { secretBase32 } = createEnrolment(EMAIL)
    const stale = new Date(now.getTime() - 120_000)

    expect(verifyCode(secretBase32, EMAIL, codeFor(secretBase32, stale), null, now).valid).toBe(false)
  })

  it('REJECTS A REPLAYED CODE', () => {
    const { secretBase32 } = createEnrolment(EMAIL)
    const code = codeFor(secretBase32, now)

    const first = verifyCode(secretBase32, EMAIL, code, null, now)
    expect(first.valid).toBe(true)

    // Same code, same window, one second later — an observer replaying it.
    const replay = verifyCode(secretBase32, EMAIL, code, first.step, new Date(now.getTime() + 1_000))
    expect(replay.valid).toBe(false)
  })

  it('rejects an older code once a newer step has been accepted', () => {
    const { secretBase32 } = createEnrolment(EMAIL)
    const previousStep = Math.floor(now.getTime() / 1000 / 30)
    const older = codeFor(secretBase32, new Date(now.getTime() - 30_000))

    expect(verifyCode(secretBase32, EMAIL, older, previousStep, now).valid).toBe(false)
  })

  it.each(['', '12345', '1234567', 'abcdef', '   '])('rejects malformed input %o', (input) => {
    const { secretBase32 } = createEnrolment(EMAIL)
    expect(verifyCode(secretBase32, EMAIL, input, null, now).valid).toBe(false)
  })

  it('rejects a code generated from a different secret', () => {
    const mine = createEnrolment(EMAIL)
    const theirs = createEnrolment('someone-else@example.com')

    expect(verifyCode(mine.secretBase32, EMAIL, codeFor(theirs.secretBase32, now), null, now).valid).toBe(
      false,
    )
  })
})

describe('role policy', () => {
  it.each([
    ['OWNER', true],
    ['EDITOR', true],
    ['CONTRIBUTOR', false],
    ['VIEWER', false],
  ])('%s requires a second factor: %s', (role, expected) => {
    expect(requiresTwoFactor(role)).toBe(expected)
  })
})
