import 'server-only'

import { Prisma } from '@prisma/client'

import { ConflictError, ForbiddenError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { db } from '@/server/db/client'
import { revalidateProject } from '@/server/repositories/project.repository'
import { canPublish, isAdminScope, type ViewerScope } from '@/server/repositories/scope'

import { recordAuditInTransaction } from './audit.service'

/**
 * Publication workflow.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE JOB OF THIS FILE IS TO MAKE THE DATABASE'S REFUSALS INTELLIGIBLE.
 *
 * The governance constraints guarantee that forbidden content cannot be
 * published. What they cannot do is explain themselves: Postgres raises
 * `check_violation` with a constraint name, and an editor who sees
 * "23514: testimonial_requires_written_consent" learns nothing actionable and
 * concludes the CMS is broken.
 *
 * A constraint that blocks the right thing but produces an unusable error is a
 * constraint that gets removed by the next engineer under deadline pressure.
 * Translating them is therefore not polish — it is what keeps the governance
 * layer alive.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §5.5, §5.9
 */

/**
 * Constraint and trigger names mapped to what the editor should actually do.
 *
 * Each message names the blocking condition AND the resolution. "Consent is
 * required" is a dead end; "record written consent and attach the signed
 * document, or leave this as a draft" is a next step.
 */
const CONSTRAINT_GUIDANCE: Record<string, { field: string; message: string }> = {
  testimonial_requires_written_consent: {
    field: 'consentStatus',
    message:
      'This testimonial cannot be published until consent is recorded as granted AND the signed consent document is attached. Both are required — a named individual must have agreed in writing to be quoted publicly.',
  },
  project_requires_text_permission: {
    field: 'textPermission',
    message:
      'This project cannot be published until written permission to describe it has been recorded as granted by the client organisation.',
  },
  flagship_requires_full_narrative: {
    field: 'sheetTier',
    message:
      'A flagship project sheet needs all three narrative sections — The Brief, The Constraint and The Delivery. Complete them, or change the sheet tier to “Record” to publish it as a facts-only entry.',
  },
  restricted_imagery_requires_note: {
    field: 'permissionNote',
    message:
      'When imagery is marked restricted, add a short public note explaining why. Visitors see this in place of the gallery, and it reads as respect for client confidentiality rather than an omission.',
  },
  media_publication_preconditions: {
    field: 'altText',
    message:
      'This image needs alt text, and it must have been re-processed to remove embedded metadata. Re-upload it if it was added before processing was in place.',
  },
  portrait_requires_consent: {
    field: 'consentStatus',
    message: 'A portrait of an identifiable person cannot be published until their consent is recorded.',
  },
  in_progress_credential_has_no_end_year: {
    field: 'yearEnd',
    message:
      'A credential marked “in progress” must not carry a completion year. Remove the year, or untick “in progress” once it is actually held.',
  },
  press_excerpt_length: {
    field: 'excerpt',
    message:
      'Excerpts are limited to 300 characters. Link to the original rather than reproducing it — republishing a full third-party article is a copyright problem.',
  },
  enquiry_requires_privacy_consent: {
    field: 'consentPrivacy',
    message: 'An enquiry cannot be stored without privacy consent.',
  },
}

/** Trigger messages are raised as free text; matched on a distinctive phrase. */
const TRIGGER_GUIDANCE: { pattern: RegExp; field: string; message: string }[] = [
  {
    pattern: /requires an attached clearance document/i,
    field: 'clearanceMediaId',
    message:
      'This client is a defence or government organisation. Marking imagery as granted also requires attaching the written clearance document — a checkbox on its own is not evidence if the permission is ever questioned.',
  },
  {
    pattern: /sourced as ESTIMATED/i,
    field: 'stats',
    message:
      'One or more statistics on this project are marked “estimated”. Published figures must be traceable to the résumé or verified with the client — an unverifiable number, if challenged, undermines every other claim on the site.',
  },
  {
    pattern: /EXIF-stripped/i,
    field: 'media',
    message:
      'An attached image has not been re-processed to remove embedded metadata. Aerial and site photography can carry GPS coordinates. Re-upload the image.',
  },
  {
    pattern: /usage rights are/i,
    field: 'logoUsageRights',
    message:
      'A logo cannot be attached to this organisation until written usage rights are recorded. Use the typographic treatment instead — it is the default, and it carries no rights risk.',
  },
  {
    pattern: /append-only/i,
    field: 'auditLog',
    message: 'Audit entries cannot be modified or deleted.',
  },
]

/**
 * Converts a database rejection into a `ValidationError` an editor can act on.
 *
 * Anything unrecognised is re-thrown untouched: silently swallowing an
 * unmapped constraint would turn a real defect into a confusing no-op.
 */
export function translateGovernanceError(error: unknown): never {
  const raw = extractDatabaseMessage(error)

  if (raw !== null) {
    for (const [constraint, guidance] of Object.entries(CONSTRAINT_GUIDANCE)) {
      if (raw.includes(constraint)) {
        throw new ValidationError({ [guidance.field]: guidance.message }, { constraint })
      }
    }

    for (const guidance of TRIGGER_GUIDANCE) {
      if (guidance.pattern.test(raw)) {
        throw new ValidationError(
          { [guidance.field]: guidance.message },
          { trigger: guidance.pattern.source },
        )
      }
    }

    logger.error('unmapped governance rejection', error, { raw })
  }

  throw error
}

function extractDatabaseMessage(error: unknown): string | null {
  if (error instanceof Prisma.PrismaClientKnownRequestError) return error.message
  if (error instanceof Prisma.PrismaClientUnknownRequestError) return error.message
  if (error instanceof Error) return error.message
  return null
}

// ---------------------------------------------------------------------------
// Publish
// ---------------------------------------------------------------------------

export interface PublishInput {
  projectId: string
  /**
   * Optimistic lock. The value the editor's form was loaded with; a mismatch
   * means someone else saved in the meantime. Without this, the last writer
   * silently destroys the other's work.
   */
  expectedUpdatedAt: Date
  scheduledFor?: Date
}

export async function publishProject(
  scope: ViewerScope,
  input: PublishInput,
): Promise<{ status: 'published' | 'scheduled'; publishedAt: Date }> {
  if (!isAdminScope(scope)) throw new ForbiddenError({ action: 'publishProject' })
  if (!canPublish(scope)) {
    throw new ForbiddenError({ action: 'publishProject', role: scope.role })
  }

  const current = await db.project.findUnique({
    where: { id: input.projectId },
    select: {
      id: true,
      slug: true,
      status: true,
      updatedAt: true,
      sector: { select: { slug: true } },
    },
  })

  if (current === null) throw new ValidationError({ projectId: 'Unknown project.' })

  if (current.updatedAt.getTime() !== input.expectedUpdatedAt.getTime()) {
    throw new ConflictError(
      'Someone else changed this project while you were editing. Reload to see their changes before publishing.',
      { projectId: current.id },
    )
  }

  const scheduled = input.scheduledFor !== undefined && input.scheduledFor.getTime() > Date.now()
  const effectiveAt = input.scheduledFor ?? new Date()

  try {
    await db.$transaction(async (tx) => {
      // The guard is repeated inside the transaction. Between the read above
      // and this write, another editor could have saved — the conditional
      // `updateMany` makes the check and the write atomic rather than
      // merely sequential.
      const result = await tx.project.updateMany({
        where: { id: current.id, updatedAt: current.updatedAt },
        data: scheduled
          ? { status: 'SCHEDULED', scheduledAt: effectiveAt }
          : { status: 'PUBLISHED', publishedAt: effectiveAt, scheduledAt: null },
      })

      if (result.count !== 1) {
        throw new ConflictError('This project changed while publishing. Reload and try again.', {
          projectId: current.id,
        })
      }

      // Transactional, not best-effort: a publication decision must not be
      // absent from the audit trail. If the entry cannot be written, the
      // publish is rolled back with it.
      await recordAuditInTransaction(tx, scope, {
        action: 'PUBLISH',
        entityType: 'Project',
        entityId: current.id,
        diff: {
          status: { before: current.status, after: scheduled ? 'SCHEDULED' : 'PUBLISHED' },
        },
      })
    })
  } catch (error) {
    if (error instanceof ConflictError) throw error
    translateGovernanceError(error)
  }

  // Cache invalidation happens AFTER the transaction commits. Revalidating
  // inside would repopulate the cache from an uncommitted read on rollback.
  if (!scheduled) revalidateProject(current.slug, current.sector.slug)

  logger.info('project published', {
    projectId: current.id,
    slug: current.slug,
    scheduled,
    actorId: scope.userId,
  })

  return { status: scheduled ? 'scheduled' : 'published', publishedAt: effectiveAt }
}

export async function unpublishProject(scope: ViewerScope, projectId: string, reason: string): Promise<void> {
  if (!isAdminScope(scope) || !canPublish(scope)) {
    throw new ForbiddenError({ action: 'unpublishProject' })
  }

  const project = await db.project.findUnique({
    where: { id: projectId },
    select: { id: true, slug: true, status: true, sector: { select: { slug: true } } },
  })
  if (project === null) throw new ValidationError({ projectId: 'Unknown project.' })

  await db.$transaction(async (tx) => {
    await tx.project.update({
      where: { id: projectId },
      data: { status: 'DRAFT', publishedAt: null },
    })
    await recordAuditInTransaction(tx, scope, {
      action: 'UNPUBLISH',
      entityType: 'Project',
      entityId: projectId,
      diff: { status: { before: project.status, after: 'DRAFT' }, reason: { before: null, after: reason } },
    })
  })

  revalidateProject(project.slug, project.sector.slug)
}
