import 'server-only'

import { createHmac } from 'node:crypto'

import { serverEnv } from '@/lib/env.server'

/**
 * Human-quotable enquiry reference.
 *
 * ── WHY THIS IS A SHARED MODULE AND NOT A LOCAL HELPER ───────────────────
 * The reference is spoken aloud. The enquirer receives it in the
 * acknowledgement email and quotes it on the phone; the office looks it up in
 * the admin. Two independent implementations of that derivation would drift,
 * and the failure mode is a caller reading out a code nobody can find — the
 * exact moment the site is supposed to feel most competent.
 *
 * Derived from the id rather than being the id: exposing a raw primary key
 * invites enumeration, and a UUID cannot be read over a telephone.
 *
 * The HMAC is keyed, so the mapping cannot be reproduced by an outsider who
 * guesses an id. It is deliberately truncated to six characters — this is a
 * lookup convenience, not a credential, and nothing is ever authorised by it.
 * The admin route is guarded by session, not by knowledge of the reference.
 *
 * FORMAT: YYMM-XXXXXX  (e.g. 2608-K7QM2P)
 */
export function enquiryReference(id: string, createdAt: Date): string {
  const suffix = createHmac('sha256', serverEnv.IP_HASH_SALT)
    .update(id)
    .digest('base64url')
    .slice(0, 6)
    .toUpperCase()

  const year = createdAt.getUTCFullYear().toString().slice(2)
  const month = String(createdAt.getUTCMonth() + 1).padStart(2, '0')

  return `${year}${month}-${suffix}`
}
