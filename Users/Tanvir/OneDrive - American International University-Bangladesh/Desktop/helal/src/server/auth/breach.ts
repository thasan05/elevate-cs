import 'server-only'

import { createHash } from 'node:crypto'

import { logger } from '@/lib/logger'

/**
 * Breach-corpus check for `validatePasswordPolicy`.
 *
 * ── THE PRIVACY PROPERTY, WHICH IS THE WHOLE POINT ───────────────────────
 * The password is NEVER sent anywhere. It is SHA-1 hashed locally and only the
 * FIRST FIVE HEX CHARACTERS of that hash leave this machine. The service
 * returns every suffix sharing that prefix — tens of thousands of them — and
 * the comparison happens here. The remote end cannot tell which one was being
 * asked about, and cannot recover the password from five characters.
 *
 * This is k-anonymity, and it is the only form of breach checking that is
 * defensible to run against a real credential. SHA-1 is correct here despite
 * being broken as a signature algorithm: it is the corpus's index, not a
 * password hash. Storage remains argon2id — see password.ts.
 *
 * ── FAILS OPEN, DELIBERATELY ─────────────────────────────────────────────
 * A network failure returns `false` (not breached) rather than throwing.
 *
 * The alternative is worse in both directions: on the CLI it would make the
 * owner account impossible to create on a machine behind a restrictive
 * firewall, and in an application it would make password changes fail during
 * an unrelated outage. This check STRENGTHENS a password that also has to be
 * twelve characters; it is not the thing standing between an attacker and the
 * account. That job belongs to argon2id, rate limiting and mandatory 2FA.
 *
 * The failure is logged at `warn` so a permanently unreachable endpoint is
 * visible rather than silently disabling the check forever.
 */

const RANGE_ENDPOINT = 'https://api.pwnedpasswords.com/range'
const TIMEOUT_MS = 3_000

export async function isBreachedPassword(plaintext: string): Promise<boolean> {
  const sha1 = createHash('sha1').update(plaintext, 'utf8').digest('hex').toUpperCase()
  const prefix = sha1.slice(0, 5)
  const suffix = sha1.slice(5)

  try {
    const response = await fetch(`${RANGE_ENDPOINT}/${prefix}`, {
      // Padding asks the service to return a variable number of decoy
      // records, so the SIZE of the response no longer narrows down which
      // prefix was requested to an observer watching encrypted traffic.
      headers: { 'Add-Padding': 'true', 'User-Agent': 'ahrr-site-password-check' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (!response.ok) {
      logger.warn('breach check unavailable', { status: response.status })
      return false
    }

    const body = await response.text()

    // Lines are `SUFFIX:COUNT`. Padding records carry a count of 0 and must be
    // ignored — matching one would reject a password that was never breached.
    for (const line of body.split('\n')) {
      const [candidate, countText] = line.trim().split(':')
      if (candidate !== suffix) continue
      return Number(countText ?? '0') > 0
    }

    return false
  } catch (error) {
    logger.warn('breach check failed', { error: String(error) })
    return false
  }
}
