import 'server-only'

import { Prisma } from '@prisma/client'

import { ForbiddenError } from '@/lib/errors'
import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * The dashboard "needs attention" queue.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS IS THE MOST IMPORTANT SCREEN IN THE CMS.
 *
 * The governance constraints reject work at the moment of publication. That is
 * correct, but it is also the worst possible moment to discover a problem: the
 * editor has finished, is ready to ship, and receives a refusal. Repeated a
 * few times, that experience teaches them the system is obstructive — and
 * Phase 4 identified "the client never uses the CMS" as the highest-probability
 * failure of this entire project.
 *
 * This queue inverts the timing. It surfaces every blocking condition BEFORE
 * the editor invests effort, framed as a task list rather than an error. Same
 * rules, opposite emotional experience.
 *
 * Each query below mirrors a specific database constraint. If a constraint is
 * added, a query belongs here too — otherwise the editor meets it as a
 * surprise.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §5.3, §16 risk 1
 */

export type AttentionSeverity = 'blocking' | 'advisory'

export interface AttentionItem {
  id: string
  severity: AttentionSeverity
  entityType: 'Project' | 'Media' | 'Testimonial' | 'Credential'
  entityId: string
  title: string
  /** Written for the client, not for an engineer. No constraint names. */
  reason: string
  href: string
}

export interface AttentionSummary {
  blocking: AttentionItem[]
  advisory: AttentionItem[]
  counts: { blocking: number; advisory: number }
}

export async function getAttentionQueue(scope: ViewerScope): Promise<AttentionSummary> {
  if (!isAdminScope(scope)) throw new ForbiddenError({ action: 'getAttentionQueue' })

  const [
    projectsAwaitingPermission,
    flagshipsMissingNarrative,
    estimatedStats,
    mediaMissingAltText,
    unstrippedMedia,
    testimonialsAwaitingConsent,
    staleDrafts,
  ] = await Promise.all([
    // Blocking: cannot publish without written text clearance.
    db.project.findMany({
      where: { deletedAt: null, status: { in: ['DRAFT', 'IN_REVIEW'] }, textPermission: 'PENDING' },
      select: { id: true, name: true, slug: true, clientOrg: { select: { name: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    }),

    // Blocking: a flagship sheet with an empty narrative section.
    db.project.findMany({
      where: {
        deletedAt: null,
        sheetTier: 'FLAGSHIP',
        status: { not: 'PUBLISHED' },
        OR: [
          { briefBody: { equals: Prisma.DbNull } },
          { constraintBody: { equals: Prisma.DbNull } },
          { deliveryBody: { equals: Prisma.DbNull } },
        ],
      },
      select: { id: true, name: true, slug: true },
      take: 50,
    }),

    // Blocking: an unverifiable figure blocks its project.
    db.projectStat.findMany({
      where: { source: 'ESTIMATED', project: { deletedAt: null } },
      select: { id: true, label: true, project: { select: { id: true, name: true, slug: true } } },
      take: 50,
    }),

    // Blocking: alt text is a publication precondition.
    db.media.findMany({
      where: { deletedAt: null, status: { not: 'PUBLISHED' }, OR: [{ altText: null }, { altText: '' }] },
      select: { id: true, filename: true },
      take: 50,
    }),

    // Blocking, and the highest-consequence item on this list.
    db.media.findMany({
      where: { deletedAt: null, exifStripped: false },
      select: { id: true, filename: true, category: true },
      take: 50,
    }),

    // Blocking: consent is not optional.
    db.testimonial.findMany({
      where: { deletedAt: null, status: { not: 'PUBLISHED' }, consentStatus: { not: 'GRANTED' } },
      select: { id: true, authorName: true },
      take: 50,
    }),

    // Advisory: a draft nobody has touched in a month is usually forgotten.
    db.project.findMany({
      where: {
        deletedAt: null,
        status: 'DRAFT',
        updatedAt: { lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      select: { id: true, name: true, slug: true, updatedAt: true },
      orderBy: { updatedAt: 'asc' },
      take: 20,
    }),
  ])

  const blocking: AttentionItem[] = [
    ...projectsAwaitingPermission.map((project) => ({
      id: `permission:${project.id}`,
      severity: 'blocking' as const,
      entityType: 'Project' as const,
      entityId: project.id,
      title: project.name,
      reason: `Awaiting written permission from ${project.clientOrg.name} to describe this project publicly.`,
      href: `/admin/projects/${project.id}`,
    })),

    ...flagshipsMissingNarrative.map((project) => ({
      id: `narrative:${project.id}`,
      severity: 'blocking' as const,
      entityType: 'Project' as const,
      entityId: project.id,
      title: project.name,
      reason:
        'Marked as a flagship sheet but missing one of the three narrative sections. Complete them, or switch it to a record entry.',
      href: `/admin/projects/${project.id}`,
    })),

    ...estimatedStats.map((stat) => ({
      id: `stat:${stat.id}`,
      severity: 'blocking' as const,
      entityType: 'Project' as const,
      entityId: stat.project.id,
      title: `${stat.project.name} — “${stat.label}”`,
      reason:
        'This figure is marked as estimated. Verify it with the client or remove it; estimated figures cannot be published.',
      href: `/admin/projects/${stat.project.id}#statistics`,
    })),

    ...unstrippedMedia.map((asset) => ({
      id: `exif:${asset.id}`,
      severity: 'blocking' as const,
      entityType: 'Media' as const,
      entityId: asset.id,
      title: asset.filename,
      reason:
        asset.category === 'AERIAL'
          ? 'This aerial image still contains embedded camera metadata, which can include GPS coordinates. Re-upload it before use.'
          : 'This image still contains embedded metadata. Re-upload it before use.',
      href: `/admin/media/${asset.id}`,
    })),

    ...mediaMissingAltText.map((asset) => ({
      id: `alt:${asset.id}`,
      severity: 'blocking' as const,
      entityType: 'Media' as const,
      entityId: asset.id,
      title: asset.filename,
      reason: 'Needs a short description of what the image shows, for people using a screen reader.',
      href: `/admin/media/${asset.id}`,
    })),

    ...testimonialsAwaitingConsent.map((testimonial) => ({
      id: `consent:${testimonial.id}`,
      severity: 'blocking' as const,
      entityType: 'Testimonial' as const,
      entityId: testimonial.id,
      title: testimonial.authorName,
      reason: 'Cannot be published until written consent is recorded and the signed document is attached.',
      href: `/admin/testimonials/${testimonial.id}`,
    })),
  ]

  const advisory: AttentionItem[] = staleDrafts.map((project) => ({
    id: `stale:${project.id}`,
    severity: 'advisory' as const,
    entityType: 'Project' as const,
    entityId: project.id,
    title: project.name,
    reason: `Draft untouched since ${project.updatedAt.toISOString().slice(0, 10)}.`,
    href: `/admin/projects/${project.id}`,
  }))

  return {
    blocking,
    advisory,
    counts: { blocking: blocking.length, advisory: advisory.length },
  }
}
