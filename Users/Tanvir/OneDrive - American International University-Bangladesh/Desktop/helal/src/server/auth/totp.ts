import 'server-only'

import { Secret, TOTP } from 'otpauth'

/**
 * Time-based second factor.
 *
 * MANDATORY for OWNER and EDITOR. Not optional, and not a preference.
 *
 * This admin panel controls the public representation of a person whose
 * credibility is his professional asset, and it holds metadata about defence
 * and government projects. A single compromised password without a second
 * factor lets an attacker publish arbitrary content under his name. The
 * reputational blast radius far exceeds the friction of an authenticator app.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.6
 */

const ISSUER = 'AHRR Admin'
const DIGITS = 6
const PERIOD_SECONDS = 30

/**
 * Accept the immediately preceding and following step.
 *
 * ±1 step tolerates ordinary clock drift between a phone and the server. A
 * wider window is a common misconfiguration: at ±3 a stolen code stays valid
 * for over three minutes, which meaningfully helps a real-time phishing proxy.
 */
const VALIDATION_WINDOW = 1

function buildTotp(secretBase32: string, label: string): TOTP {
  return new TOTP({
    issuer: ISSUER,
    label,
    algorithm: 'SHA1', // Required for authenticator-app compatibility.
    digits: DIGITS,
    period: PERIOD_SECONDS,
    secret: Secret.fromBase32(secretBase32),
  })
}

export interface TotpEnrolment {
  secretBase32: string
  /** Rendered as the QR code during enrolment. */
  otpauthUri: string
}

export function createEnrolment(userEmail: string): TotpEnrolment {
  const secret = new Secret({ size: 20 }) // 160 bits, per RFC 4226.
  const totp = buildTotp(secret.base32, userEmail)
  return { secretBase32: secret.base32, otpauthUri: totp.toString() }
}

export interface TotpVerification {
  valid: boolean
  /**
   * The time step the supplied code belongs to. Persist it and reject any
   * subsequent code from the same or an earlier step.
   *
   * Without this, a code remains valid for its whole 30-second window and can
   * be replayed — which is exactly what an attacker who shoulder-surfs or
   * intercepts one does. TOTP is only single-use if the server enforces it.
   */
  step: number | null
}

export function verifyCode(
  secretBase32: string,
  userEmail: string,
  code: string,
  lastUsedStep: number | null,
  now: Date = new Date(),
): TotpVerification {
  const normalised = code.replace(/\D/g, '')
  if (normalised.length !== DIGITS) return { valid: false, step: null }

  const totp = buildTotp(secretBase32, userEmail)
  const timestamp = now.getTime()

  const delta = totp.validate({ token: normalised, window: VALIDATION_WINDOW, timestamp })
  if (delta === null) return { valid: false, step: null }

  const currentStep = Math.floor(timestamp / 1000 / PERIOD_SECONDS)
  const step = currentStep + delta

  if (lastUsedStep !== null && step <= lastUsedStep) {
    // Replay of a code already accepted, or of an older one in the window.
    return { valid: false, step: null }
  }

  return { valid: true, step }
}

/** Roles for which a second factor is required before any admin action. */
export function requiresTwoFactor(role: string): boolean {
  return role === 'OWNER' || role === 'EDITOR'
}
