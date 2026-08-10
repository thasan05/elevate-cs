import { NextResponse, type NextRequest } from 'next/server'
import { timingSafeEqual } from 'node:crypto'

import { serverEnv } from '@/lib/env.server'
import { logger } from '@/lib/logger'
import { JOBS, type JobName } from '@/server/jobs'

/**
 * Cron entry point.
 *
 * One authenticated route rather than five. Five endpoints would mean five
 * places to get authentication wrong, and the job name is data — there is no
 * reason for it to be part of the routing surface.
 *
 * NOT wrapped in the shared `handle()` helper: a scheduler needs a plain
 * status code and a stable body, not the standard error envelope, and its
 * failures must be legible in a platform log rather than correlated by
 * request id.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §5.6, §7.5
 */

export const dynamic = 'force-dynamic'
export const revalidate = 0
/**
 * Jobs iterate batches and touch storage. The platform default would kill a
 * trash purge partway through, leaving orphaned objects behind.
 */
export const maxDuration = 300

function isAuthorised(request: NextRequest): boolean {
  const header = request.headers.get('authorization')
  if (header === null) return false

  const expected = `Bearer ${serverEnv.CRON_SECRET}`

  // Constant-time. An early-return comparison leaks how much of the secret
  // matched, and a cron endpoint is reachable by anyone who can guess the URL.
  const supplied = Buffer.from(header)
  const target = Buffer.from(expected)

  if (supplied.length !== target.length) return false
  return timingSafeEqual(supplied, target)
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ job: string }> },
): Promise<NextResponse> {
  if (!isAuthorised(request)) {
    // 404, not 401. An unauthenticated caller should not learn that a cron
    // surface exists here at all.
    logger.warn('unauthorised cron attempt', { path: request.nextUrl.pathname })
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const { job } = await context.params

  if (!(job in JOBS)) {
    return NextResponse.json({ error: `Unknown job: ${job}` }, { status: 400 })
  }

  const startedAt = Date.now()

  try {
    const outcome = await JOBS[job as JobName]()

    return NextResponse.json(
      {
        job: outcome.job,
        itemsAffected: outcome.itemsAffected,
        detail: outcome.detail ?? null,
        durationMs: Date.now() - startedAt,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    logger.error('cron job failed', error, { job, durationMs: Date.now() - startedAt })

    // A non-2xx is what makes the platform's cron monitoring alert. Returning
    // 200 with an error body would leave the failure invisible — which is the
    // exact silence these jobs are designed to prevent.
    return NextResponse.json(
      { job, failed: true, durationMs: Date.now() - startedAt },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
