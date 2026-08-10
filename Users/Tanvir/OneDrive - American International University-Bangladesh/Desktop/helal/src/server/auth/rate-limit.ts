import 'server-only'

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { createHmac } from 'node:crypto'

import { serverEnv } from '@/lib/env.server'
import { RateLimitError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * Distributed rate limiting.
 *
 * Counters live in Redis because serverless instances share no memory. An
 * in-process limiter in this deployment model provides essentially no
 * protection — each cold start begins with a fresh counter, so an attacker
 * distributing attempts across instances is never throttled. This is a common
 * and silent failure.
 *
 * Redis exists in this architecture for this reason and no other.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.13, §4.8
 */

const redis = new Redis({
  url: serverEnv.UPSTASH_REDIS_REST_URL,
  token: serverEnv.UPSTASH_REDIS_REST_TOKEN,
})

function limiter(tokens: number, window: Parameters<typeof Ratelimit.slidingWindow>[1], prefix: string) {
  return new Ratelimit({
    redis,
    // Sliding window rather than fixed: a fixed window lets an attacker send
    // 2× the limit across a window boundary in a fraction of a second.
    limiter: Ratelimit.slidingWindow(tokens, window),
    prefix: `rl:${prefix}`,
    analytics: false,
  })
}

/**
 * Limits, from §4.8. Per-account limits stop credential stuffing against one
 * target; per-IP limits stop spraying across many. Both are needed — either
 * alone is trivially bypassed by varying the other axis.
 */
export const limiters = {
  loginPerAccount: limiter(5, '15 m', 'login:account'),
  loginPerIp: limiter(20, '15 m', 'login:ip'),
  passwordResetPerAccount: limiter(3, '1 h', 'reset:account'),
  passwordResetPerIp: limiter(10, '1 h', 'reset:ip'),
  totpPerSession: limiter(5, '15 m', 'totp:session'),
  enquiryPerIp: limiter(3, '1 h', 'enquiry:ip'),
  enquiryPerEmail: limiter(5, '1 d', 'enquiry:email'),
  searchPerIp: limiter(30, '1 m', 'search:ip'),
} as const

export type LimiterName = keyof typeof limiters

/**
 * Identifiers are hashed before they become Redis keys.
 *
 * An email address or IP in a key name is personal data sitting in a
 * third-party datastore with no retention policy. The hash is equally
 * effective as a counter key and holds nothing identifying.
 */
export function rateLimitKey(value: string): string {
  return createHmac('sha256', serverEnv.IP_HASH_SALT).update(value.toLowerCase()).digest('base64url')
}

export interface RateLimitOutcome {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

export async function checkRateLimit(name: LimiterName, identifier: string): Promise<RateLimitOutcome> {
  try {
    const result = await limiters[name].limit(rateLimitKey(identifier))
    return {
      allowed: result.success,
      remaining: result.remaining,
      retryAfterSeconds: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    }
  } catch (error) {
    // FAIL OPEN, deliberately, and loudly.
    //
    // If Redis is unreachable, failing closed would lock every user out of
    // both the admin panel and the enquiry form — converting a dependency
    // outage into a total site outage. The residual risk is bounded: the
    // account lockout in `lockout.ts` is backed by Postgres and still applies,
    // so brute-force protection degrades rather than disappearing.
    //
    // This trade is only acceptable *because* of that second layer.
    logger.error('rate limiter unavailable — failing open', error, { limiter: name })
    return { allowed: true, remaining: 0, retryAfterSeconds: 0 }
  }
}

export async function enforceRateLimit(name: LimiterName, identifier: string): Promise<void> {
  const outcome = await checkRateLimit(name, identifier)
  if (!outcome.allowed) {
    throw new RateLimitError(outcome.retryAfterSeconds, { limiter: name })
  }
}

/** Clears a limiter for an identifier. Called after a successful login. */
export async function resetRateLimit(name: LimiterName, identifier: string): Promise<void> {
  try {
    await redis.del(`rl:${name}:${rateLimitKey(identifier)}`)
  } catch (error) {
    logger.warn('failed to reset rate limit', { limiter: name, error: String(error) })
  }
}
