import 'server-only'

import { ConflictError, ForbiddenError, ValidationError } from '@/lib/errors'
import { db } from '@/server/db/client'
import { isAdminScope, type ViewerScope } from '@/server/repositories/scope'

import { recordAudit } from './audit.service'

/**
 * Slug lifecycle.
 *
 * Slugs are the SEO surface. Changing one silently 404s every external link,
 * every PDF citation, and every committee email that circulated the project.
 * For an audience that forwards URLs to colleagues in order to justify a
 * decision, that is a real business failure, not a technical inconvenience.
 *
 * The policy, from 04-TECHNICAL-ARCHITECTURE.md §3.6:
 *   • Freely editable while the item has never been published.
 *   • Frozen afterwards. Changing it becomes an explicit, audited action.
 *   • A change ALWAYS writes a 301 in the same transaction. Never one without
 *     the other — a half-applied rename is worse than no rename.
 */

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_SLUG_LENGTH = 80

export function normaliseSlug(input: string): string {
  return (
    input
      .normalize('NFKD')
      // Strip combining marks so transliterated Bangla place names reduce
      // predictably rather than producing percent-encoded URLs.
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, MAX_SLUG_LENGTH)
      .replace(/-+$/g, '')
  )
}

export function assertValidSlug(slug: string): void {
  if (!SLUG_PATTERN.test(slug) || slug.length > MAX_SLUG_LENGTH) {
    throw new ValidationError({
      slug: 'Must be lowercase letters, numbers and single hyphens, up to 80 characters.',
    })
  }
}

export interface ChangeSlugInput {
  projectId: string
  nextSlug: string
  /**
   * Required once the project has been published. Forces the caller — and
   * therefore the CMS UI — to surface the consequence before proceeding,
   * rather than treating a rename as an ordinary field edit.
   */
  acknowledgeRedirect?: boolean
  reason?: string
}

export async function changeProjectSlug(
  scope: ViewerScope,
  input: ChangeSlugInput,
): Promise<{ fromPath: string; toPath: string; redirectCreated: boolean }> {
  if (!isAdminScope(scope)) throw new ForbiddenError({ action: 'changeProjectSlug' })

  const nextSlug = normaliseSlug(input.nextSlug)
  assertValidSlug(nextSlug)

  const project = await db.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, slug: true, locale: true, publishedAt: true, sector: { select: { slug: true } } },
  })

  if (project === null) throw new ValidationError({ projectId: 'Unknown project.' })
  if (project.slug === nextSlug) {
    return { fromPath: pathFor(project.slug), toPath: pathFor(nextSlug), redirectCreated: false }
  }

  const hasBeenPublished = project.publishedAt !== null

  if (hasBeenPublished && input.acknowledgeRedirect !== true) {
    throw new ConflictError(
      'This project has been published. Changing its URL will break existing links unless a redirect is created. Confirm to continue.',
      { projectId: project.id, currentSlug: project.slug },
    )
  }

  const fromPath = pathFor(project.slug)
  const toPath = pathFor(nextSlug)

  // Single transaction: the rename and its redirect either both land or
  // neither does. A rename committed without its redirect is precisely the
  // silent-404 failure this service exists to prevent.
  await db.$transaction(async (tx) => {
    const collision = await tx.project.findFirst({
      where: { slug: nextSlug, locale: project.locale, deletedAt: null },
      select: { id: true },
    })
    if (collision !== null) {
      throw new ConflictError('Another project already uses that URL.', { nextSlug })
    }

    await tx.project.update({ where: { id: project.id }, data: { slug: nextSlug } })

    if (hasBeenPublished) {
      // Repoint any redirect that already targeted the old path, so chains
      // never form. A → B → C collapses to A → C and B → C.
      await tx.redirect.updateMany({ where: { toPath: fromPath }, data: { toPath } })

      await tx.redirect.upsert({
        where: { fromPath },
        create: { fromPath, toPath, statusCode: 301, reason: input.reason ?? 'Slug changed' },
        update: { toPath, statusCode: 301, reason: input.reason ?? 'Slug changed' },
      })
    }
  })

  await recordAudit(scope, {
    action: 'UPDATE',
    entityType: 'Project',
    entityId: project.id,
    diff: { slug: { before: project.slug, after: nextSlug } },
  })

  return { fromPath, toPath, redirectCreated: hasBeenPublished }
}

function pathFor(slug: string): string {
  return `/work/${slug}`
}
