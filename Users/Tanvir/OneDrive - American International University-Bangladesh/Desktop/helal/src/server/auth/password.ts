import 'server-only'

import argon2 from 'argon2'

/**
 * Password hashing and verification.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §4.2
 */

/**
 * argon2id parameters.
 *
 * 64 MiB / 3 iterations / 1 lane. Above the OWASP floor (19 MiB, t=2), chosen
 * because this endpoint is used by at most three people a few times a week —
 * there is no throughput argument for weakening it, and a memory-hard cost is
 * the only meaningful defence if the hash table is ever exfiltrated.
 *
 * The memory cost is what defeats GPU cracking; iterations alone do not.
 */
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
} as const

/**
 * A real argon2id hash of a value no one knows, verified against when the
 * supplied email matches no account.
 *
 * Without this, a request for a non-existent account returns in ~1ms while a
 * request for a real one takes ~150ms. That difference is a reliable account
 * enumeration oracle, and it is measurable across the public internet. Every
 * login attempt must cost the same regardless of outcome.
 *
 * Computed once at module load rather than per request.
 */
let dummyHashPromise: Promise<string> | undefined

function getDummyHash(): Promise<string> {
  dummyHashPromise ??= argon2.hash('constant-time-comparison-target-not-a-real-password', ARGON2_OPTIONS)
  return dummyHashPromise
}

export async function hashPassword(plaintext: string): Promise<string> {
  return argon2.hash(plaintext, ARGON2_OPTIONS)
}

/**
 * Verifies a password. Returns false rather than throwing on a malformed hash
 * — a corrupted row must fail the login, not crash the endpoint.
 */
export async function verifyPassword(hash: string, plaintext: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plaintext)
  } catch {
    return false
  }
}

/**
 * Burns equivalent CPU time when no account matches.
 *
 * Call this on the not-found branch of every authentication path — login,
 * password reset, and any future flow that accepts an email address.
 */
export async function consumeTimingBudget(plaintext: string): Promise<false> {
  await verifyPassword(await getDummyHash(), plaintext)
  return false
}

/**
 * Whether a stored hash was produced with weaker parameters than the current
 * policy and should be upgraded.
 *
 * Called after a successful verification: the plaintext is available exactly
 * once per login, so that is the only moment a rehash is possible. Without
 * this, a parameter increase applies only to accounts created afterwards.
 */
export function needsRehash(hash: string): boolean {
  try {
    return argon2.needsRehash(hash, ARGON2_OPTIONS)
  } catch {
    // Unparseable hash: treat as needing replacement.
    return true
  }
}

export const MIN_PASSWORD_LENGTH = 12

/**
 * Policy check.
 *
 * Length and breach-corpus membership only. No composition rules (upper, digit,
 * symbol) and no forced rotation — current NIST guidance is that both produce
 * *weaker* passwords by pushing users toward predictable mutations, and both
 * are the reason so many admin accounts are `Summer2026!`.
 *
 * `isBreached` is injected so the corpus lookup (k-anonymity range query or a
 * local list) stays out of this pure policy function and is unit-testable.
 */
export async function validatePasswordPolicy(
  plaintext: string,
  isBreached: (password: string) => Promise<boolean>,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (plaintext.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, reason: `Must be at least ${String(MIN_PASSWORD_LENGTH)} characters.` }
  }
  if (plaintext.length > 256) {
    // Upper bound purely to cap hashing cost — a 100 KB "password" is a
    // cheap denial-of-service against a memory-hard KDF.
    return { ok: false, reason: 'Must be 256 characters or fewer.' }
  }
  if (await isBreached(plaintext)) {
    return {
      ok: false,
      reason: 'This password has appeared in a known data breach. Choose a different one.',
    }
  }
  return { ok: true }
}
