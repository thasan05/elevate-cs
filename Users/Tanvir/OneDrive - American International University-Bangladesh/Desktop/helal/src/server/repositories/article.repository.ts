import 'server-only'

import { db } from '@/server/db/client'

import { PUBLIC_SCOPE, visibleWhere, type ViewerScope } from './scope'

/**
 * Article repository.
 *
 * Thin at this stage — the writing section is a Phase 3 §21.3 addition, not a
 * launch feature. It exists now because the sitemap needs published slugs, and
 * routing that query through a repository rather than importing the Prisma
 * client into a route is the boundary rule (§2.3 rule 4) working as intended:
 * the violation was caught by the rule, not by review.
 *
 * The article template is deliberately the About page template with no
 * changes, which is why adding the blog later costs almost nothing.
 */

export async function listPublishedArticleSlugs(): Promise<
  { slug: string; locale: string; updatedAt: Date }[]
> {
  return db.article.findMany({
    where: visibleWhere(PUBLIC_SCOPE),
    select: { slug: true, locale: true, updatedAt: true },
  })
}

export async function countPublishedArticles(scope: ViewerScope = PUBLIC_SCOPE): Promise<number> {
  return db.article.count({ where: visibleWhere(scope) })
}
