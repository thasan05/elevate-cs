import { NextResponse } from 'next/server'

import { pingDatabase } from '@/server/repositories/health.repository'
import { logger } from '@/lib/logger'

/**
 * Liveness and dependency probe.
 *
 * Used by uptime monitoring and by post-deploy smoke tests, which roll back
 * automatically on failure. It therefore has to be honest: a health check that
 * returns 200 whenever the process is running tells you only that the process
 * is running, which is never the interesting question.
 *
 * Deliberately NOT wrapped in `handle()` — a monitor needs a raw status code
 * and a stable shape, not the standard error envelope.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §7.3, §12.8
 */

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface ProbeResult {
  name: string
  ok: boolean
  durationMs: number
}

async function probe(name: string, check: () => Promise<unknown>): Promise<ProbeResult> {
  const startedAt = Date.now()
  try {
    await check()
    return { name, ok: true, durationMs: Date.now() - startedAt }
  } catch (error) {
    logger.error('health probe failed', error, { probe: name })
    return { name, ok: false, durationMs: Date.now() - startedAt }
  }
}

export async function GET(): Promise<NextResponse> {
  const probes = await Promise.all([probe('database', pingDatabase)])

  const healthy = probes.every((result) => result.ok)

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      // Correlates a deploy with an incident. Without it, "when did this
      // start?" is answered by guesswork.
      version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local',
      probes,
    },
    {
      // 503 rather than 200-with-a-flag: monitors alert on status codes, and a
      // degraded system that reports 200 will not page anyone.
      status: healthy ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}
