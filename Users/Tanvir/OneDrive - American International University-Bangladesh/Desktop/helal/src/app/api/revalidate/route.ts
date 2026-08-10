import { revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { serverEnv } from '@/lib/env.server'
import { ForbiddenError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { buildContext, verifyWebhookSignature } from '@/server/api/handler'

/**
 * Cache revalidation webhook.
 *
 * The mechanism that makes the whole static-first architecture work: content
 * appears within seconds of publishing, nothing regenerates on a timer, and a
 * press-coverage traffic spike costs nothing because every request is a cache
 * hit.
 *
 * It is also, therefore, a denial-of-service lever — an unauthenticated caller
 * who could purge tags at will would force full regeneration on every request.
 * Hence HMAC with replay protection rather than a bearer token.
 *
 * NOTE: this handler does NOT use the shared `handle()` wrapper, because it
 * needs the raw request body to verify the signature. Reading the body twice
 * (once as text, once as JSON) is not possible, and parsing before verifying
 * would mean processing attacker-controlled input ahead of authentication.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §1.13, §7.3
 */

const payloadSchema = z.object({
  entity: z.enum(['project', 'article', 'page', 'navigation', 'all']),
  slug: z.string().max(120).optional(),
  sectorSlug: z.string().max(120).optional(),
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  const context = buildContext(request)
  const log = logger.child({ requestId: context.requestId, route: 'api/revalidate' })

  // Read the raw body FIRST and verify before parsing. Anything else means
  // running a JSON parser over unauthenticated input.
  const rawBody = await request.text()

  const verification = verifyWebhookSignature({
    signatureHeader: request.headers.get('x-signature'),
    timestampHeader: request.headers.get('x-timestamp'),
    rawBody,
    secret: serverEnv.REVALIDATE_SECRET,
  })

  if (!verification.valid) {
    // The reason is logged, never returned. Telling a caller their signature
    // was "stale" rather than "mismatched" is a free hint.
    log.warn('revalidation signature rejected', { reason: verification.reason })
    const error = new ForbiddenError({ reason: verification.reason })
    return NextResponse.json(error.toPublicBody(context.requestId), { status: 403 })
  }

  let payload: z.infer<typeof payloadSchema>
  try {
    payload = payloadSchema.parse(JSON.parse(rawBody))
  } catch {
    const error = new ValidationError({ body: 'Malformed revalidation payload.' })
    return NextResponse.json(error.toPublicBody(context.requestId), { status: 400 })
  }

  const purged = purgeTags(payload)

  log.info('cache revalidated', { entity: payload.entity, purged })

  // Returning what was purged is genuinely useful: a stale-content report is
  // otherwise impossible to diagnose without guessing at tag names.
  return NextResponse.json({ revalidated: true, purged }, { headers: { 'x-request-id': context.requestId } })
}

function purgeTags(payload: z.infer<typeof payloadSchema>): string[] {
  const tags: string[] = []

  const push = (tag: string): void => {
    revalidateTag(tag)
    tags.push(tag)
  }

  switch (payload.entity) {
    case 'project':
      if (payload.slug !== undefined) push(`project:${payload.slug}`)
      if (payload.sectorSlug !== undefined) push(`projects:sector:${payload.sectorSlug}`)
      push('projects:list')
      break
    case 'article':
      if (payload.slug !== undefined) push(`article:${payload.slug}`)
      push('articles:list')
      break
    case 'page':
      if (payload.slug !== undefined) push(`page:${payload.slug}`)
      break
    case 'navigation':
      push('navigation')
      break
    case 'all':
      // Deliberately coarse and deliberately rare. Used only for a settings
      // change that affects every route.
      for (const tag of ['projects:list', 'articles:list', 'navigation', 'settings']) push(tag)
      break
  }

  return tags
}

/** Reject every other method explicitly rather than letting the framework 405. */
export function GET(): NextResponse {
  return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Method not allowed.' } }, { status: 405 })
}
