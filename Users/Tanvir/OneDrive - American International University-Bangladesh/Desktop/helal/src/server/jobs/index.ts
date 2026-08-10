import 'server-only'

import { logger } from '@/lib/logger'
import { db } from '@/server/db/client'
import { revalidateProject } from '@/server/repositories/project.repository'
import { deleteAsset } from '@/server/services/storage.service'

/**
 * Scheduled jobs.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE FAILURE MODE THESE ARE BUILT AGAINST IS SILENCE.
 *
 * A cron that stops running does not raise an error — it simply stops, and
 * nobody notices until the consequence surfaces weeks later: a talk
 * announcement that never went live, a retention promise the Privacy page
 * makes but the system stopped honouring, a trash bin that never empties.
 *
 * Every job therefore records its run — start, finish, items affected, error —
 * to `scheduled_jobs`. A job that has not run recently is visible as an
 * absence of rows, which is something a dashboard can alert on. A job that
 * ran and failed is visible as a FAILED row. Neither is silent.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Every job is idempotent and batch-bounded: safe to run twice, and incapable
 * of holding a transaction open across ten thousand rows.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §5.6, §12.7
 */

const BATCH_LIMIT = 500

export interface JobOutcome {
  job: string
  itemsAffected: number
  detail?: string
}

/** Wraps a job so its run is always recorded, success or failure. */
async function run(jobName: string, work: () => Promise<JobOutcome>): Promise<JobOutcome> {
  const record = await db.scheduledJob.create({
    data: { jobName, status: 'RUNNING' },
    select: { id: true },
  })

  try {
    const outcome = await work()

    await db.scheduledJob.update({
      where: { id: record.id },
      data: { status: 'SUCCEEDED', finishedAt: new Date(), itemsAffected: outcome.itemsAffected },
    })

    logger.info('job completed', { job: jobName, itemsAffected: outcome.itemsAffected })
    return outcome
  } catch (error) {
    await db.scheduledJob.update({
      where: { id: record.id },
      data: {
        status: 'FAILED',
        finishedAt: new Date(),
        errorMessage: error instanceof Error ? error.message.slice(0, 500) : 'Unknown error',
      },
    })

    // Alerted on. A failing job is an incident, not a log line.
    logger.error('job failed', error, { job: jobName })
    throw error
  }
}

// ---------------------------------------------------------------------------

/**
 * Promotes scheduled content whose time has come.
 *
 * Runs every five minutes. A talk announcement that never went live because a
 * cron stopped is a real business loss, and it is the classic silent failure.
 */
export async function promoteScheduled(): Promise<JobOutcome> {
  return run('promote-scheduled', async () => {
    const now = new Date()

    const due = await db.project.findMany({
      where: { status: 'SCHEDULED', scheduledAt: { lte: now }, deletedAt: null },
      select: { id: true, slug: true, sector: { select: { slug: true } } },
      take: BATCH_LIMIT,
    })

    let promoted = 0

    for (const project of due) {
      try {
        // Individually, not as one bulk update. A single project failing a
        // governance constraint — an estimated statistic added after
        // scheduling — must not block every other scheduled item.
        await db.project.update({
          where: { id: project.id },
          data: { status: 'PUBLISHED', publishedAt: now, scheduledAt: null },
        })

        revalidateProject(project.slug, project.sector.slug)
        promoted += 1
      } catch (error) {
        // Left as SCHEDULED so the next run retries, and surfaced loudly.
        logger.error('scheduled publish rejected', error, {
          projectId: project.id,
          slug: project.slug,
        })
      }
    }

    const articles = await db.article.updateMany({
      where: { status: 'SCHEDULED', scheduledAt: { lte: now }, deletedAt: null },
      data: { status: 'PUBLISHED', publishedAt: now, scheduledAt: null },
    })

    return {
      job: 'promote-scheduled',
      itemsAffected: promoted + articles.count,
      detail: `${String(promoted)} project(s), ${String(articles.count)} article(s)`,
    }
  })
}

/**
 * Purges enquiries older than 24 months.
 *
 * The Privacy page states this retention period. A privacy claim the system
 * does not honour is worse than making no claim — so this job is not a tidying
 * exercise, it is the implementation of a published commitment.
 */
export async function purgeExpiredEnquiries(): Promise<JobOutcome> {
  return run('purge-enquiries', async () => {
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - 24)

    const result = await db.enquiry.deleteMany({ where: { createdAt: { lt: cutoff } } })

    if (result.count > 0) {
      logger.info('enquiry retention purge', { deleted: result.count, cutoff: cutoff.toISOString() })
    }

    return { job: 'purge-enquiries', itemsAffected: result.count }
  })
}

/**
 * Empties the trash after 30 days.
 *
 * Storage objects are removed alongside the rows. Deleting the row first and
 * the object never is how an orphaned bucket grows without bound; deleting the
 * object first would leave a row pointing at nothing if the job died between
 * the two.
 */
export async function purgeTrash(): Promise<JobOutcome> {
  return run('purge-trash', async () => {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    const media = await db.media.findMany({
      where: { deletedAt: { lt: cutoff } },
      select: { id: true, storageKey: true, bucket: true },
      take: BATCH_LIMIT,
    })

    let removed = 0

    for (const asset of media) {
      // Row first. `deleteAsset` never throws, so a storage failure leaves an
      // orphaned object — which costs pennies and is reported — rather than a
      // row pointing at a deleted file, which breaks a page.
      try {
        await db.media.delete({ where: { id: asset.id } })
        await deleteAsset(asset.storageKey, asset.bucket === 'PRIVATE')
        removed += 1
      } catch (error) {
        // A RESTRICT foreign key means something still references it. That is
        // a bug worth seeing, not a row to force-delete.
        logger.warn('trash purge skipped an item still in use', {
          mediaId: asset.id,
          error: String(error),
        })
      }
    }

    const [projects, articles] = await Promise.all([
      db.project.deleteMany({ where: { deletedAt: { lt: cutoff } } }),
      db.article.deleteMany({ where: { deletedAt: { lt: cutoff } } }),
    ])

    return {
      job: 'purge-trash',
      itemsAffected: removed + projects.count + articles.count,
    }
  })
}

/**
 * Refreshes the duration of currently-held roles.
 *
 * `durationMonths` is maintained by a database trigger on write, but a role
 * with no end date keeps growing while nothing writes to it. The timeline
 * encodes tenure as physical block height, so a stale value makes the current
 * role render visibly shorter than it is — the one thing that page exists to
 * get right.
 */
export async function refreshCurrentRoleDurations(): Promise<JobOutcome> {
  return run('refresh-role-durations', async () => {
    // A no-op update fires the trigger, which recomputes from `now()`.
    const result = await db.$executeRaw`
      UPDATE career_roles
         SET "startDate" = "startDate"
       WHERE "endDate" IS NULL AND "deletedAt" IS NULL
    `

    return { job: 'refresh-role-durations', itemsAffected: result }
  })
}

/**
 * Collapses redirect chains.
 *
 * Renaming a slug twice produces A → B → C. Search engines follow a limited
 * number of hops and every hop costs latency for a real visitor, so chains are
 * flattened to A → C and B → C.
 */
export async function collapseRedirectChains(): Promise<JobOutcome> {
  return run('collapse-redirects', async () => {
    const redirects = await db.redirect.findMany({ select: { fromPath: true, toPath: true } })
    const targets = new Map(redirects.map((redirect) => [redirect.fromPath, redirect.toPath]))

    let collapsed = 0

    for (const redirect of redirects) {
      let destination = redirect.toPath
      const seen = new Set<string>([redirect.fromPath])

      // Bounded. A cycle in the data would otherwise loop forever, and a
      // redirect table is exactly the kind of thing that acquires one.
      let hops = 0
      while (targets.has(destination) && hops < 10) {
        if (seen.has(destination)) break
        seen.add(destination)
        destination = targets.get(destination) ?? destination
        hops += 1
      }

      if (destination !== redirect.toPath) {
        await db.redirect.update({
          where: { fromPath: redirect.fromPath },
          data: { toPath: destination },
        })
        collapsed += 1
      }
    }

    return { job: 'collapse-redirects', itemsAffected: collapsed }
  })
}

export const JOBS = {
  'promote-scheduled': promoteScheduled,
  'purge-enquiries': purgeExpiredEnquiries,
  'purge-trash': purgeTrash,
  'refresh-role-durations': refreshCurrentRoleDurations,
  'collapse-redirects': collapseRedirectChains,
} as const

export type JobName = keyof typeof JOBS
