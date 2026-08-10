import 'server-only'

import { NextResponse, type NextRequest } from 'next/server'
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

import { serverEnv } from '@/lib/env.server'
import { RateLimitError, normalizeError, type PublicErrorBody } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * Route-handler plumbing.
 *
 * The public HTTP surface of this application is four endpoints. Every one of
 * them passes through `handle()`, which owns request correlation, error
 * normalisation, response shape and logging — so none of those can be
 * forgotten per-route.
 *
 * A small surface is a security property, not an aesthetic one: every endpoint
 * that does not exist cannot be attacked, rate-limited, versioned, documented
 * or broken.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §7.1–7.4
 */

export interface RequestContext {
  requestId: string
  /** Salted hash. The raw address is never stored or logged. */
  ipHash: string | null
  userAgent: string | null
}

/**
 * Derives a client identifier for rate limiting and abuse investigation.
 *
 * `x-forwarded-for` is client-controllable in general; behind a trusted proxy
 * the LEFTMOST entry is the real client and any additional entries are
 * attacker-supplied padding. Taking the last entry — a common mistake — would
 * let a caller pin themselves to an arbitrary bucket and bypass rate limits
 * entirely.
 */
export function hashClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')

  const candidate = forwarded?.split(',')[0]?.trim() ?? realIp?.trim() ?? null
  if (candidate === null || candidate === '') return null

  return createHmac('sha256', serverEnv.IP_HASH_SALT).update(candidate).digest('base64url')
}

export function buildContext(request: NextRequest): RequestContext {
  return {
    requestId: randomUUID(),
    ipHash: hashClientIp(request),
    userAgent: request.headers.get('user-agent')?.slice(0, 256) ?? null,
  }
}

type Handler<T> = (request: NextRequest, context: RequestContext) => Promise<T>

/**
 * Wraps a route handler.
 *
 * Every error — expected or not — is normalised through `normalizeError`, so a
 * stack trace, a SQL fragment or a file path can never reach a client. The
 * caller receives a stable machine code, a safe human message, and the
 * `requestId` they can quote to support.
 */
export function handle<T>(handler: Handler<T>, options: { route: string }) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const context = buildContext(request)
    const startedAt = Date.now()
    const log = logger.child({ requestId: context.requestId, route: options.route })

    try {
      const payload = await handler(request, context)

      log.info('request completed', { durationMs: Date.now() - startedAt, status: 200 })

      return NextResponse.json(payload, {
        headers: { 'x-request-id': context.requestId },
      })
    } catch (thrown) {
      const error = normalizeError(thrown)
      const body: PublicErrorBody = error.toPublicBody(context.requestId)

      // Operational errors are expected traffic (a 404, a rate limit) and are
      // counted. Defects are paged on. Logging both at `error` would bury the
      // signal that matters under routine noise.
      if (error.isOperational) {
        log.warn('request rejected', {
          durationMs: Date.now() - startedAt,
          status: error.httpStatus,
          code: error.code,
        })
      } else {
        log.error('request failed', error, {
          durationMs: Date.now() - startedAt,
          status: error.httpStatus,
        })
      }

      const headers: Record<string, string> = { 'x-request-id': context.requestId }
      if (error instanceof RateLimitError) {
        headers['Retry-After'] = String(error.retryAfterSeconds)
      }

      return NextResponse.json(body, { status: error.httpStatus, headers })
    }
  }
}

// ---------------------------------------------------------------------------
// Webhook signatures
// ---------------------------------------------------------------------------

const REPLAY_WINDOW_SECONDS = 300

export interface SignatureVerification {
  valid: boolean
  reason?: 'missing' | 'malformed' | 'stale' | 'mismatch'
}

/**
 * Verifies an HMAC-signed webhook.
 *
 * Three properties, all necessary:
 *
 *   • The signature covers the timestamp AND the body. Signing the body alone
 *     permits unlimited replay of a captured request.
 *   • The timestamp is checked against a ±5 minute window, so a captured
 *     request expires.
 *   • Comparison is constant-time. A byte-by-byte early return leaks how much
 *     of the signature matched, which is enough to forge one given attempts.
 *
 * Reference: §7.3
 */
export function verifyWebhookSignature(params: {
  signatureHeader: string | null
  timestampHeader: string | null
  rawBody: string
  secret: string
  now?: number
}): SignatureVerification {
  const { signatureHeader, timestampHeader, rawBody, secret } = params
  const now = params.now ?? Date.now()

  if (signatureHeader === null || timestampHeader === null) return { valid: false, reason: 'missing' }

  const timestamp = Number.parseInt(timestampHeader, 10)
  if (!Number.isFinite(timestamp)) return { valid: false, reason: 'malformed' }

  const ageSeconds = Math.abs(now / 1000 - timestamp)
  if (ageSeconds > REPLAY_WINDOW_SECONDS) return { valid: false, reason: 'stale' }

  const expected = createHmac('sha256', secret).update(`${timestampHeader}.${rawBody}`).digest('hex')

  const supplied = Buffer.from(signatureHeader, 'utf8')
  const computed = Buffer.from(expected, 'utf8')

  if (supplied.length !== computed.length) return { valid: false, reason: 'mismatch' }
  if (!timingSafeEqual(supplied, computed)) return { valid: false, reason: 'mismatch' }

  return { valid: true }
}

export function signWebhookPayload(
  rawBody: string,
  secret: string,
  timestamp = Date.now(),
): {
  signature: string
  timestamp: string
} {
  const seconds = Math.floor(timestamp / 1000).toString()
  return {
    signature: createHmac('sha256', secret).update(`${seconds}.${rawBody}`).digest('hex'),
    timestamp: seconds,
  }
}
