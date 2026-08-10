import 'server-only'

import { db } from '@/server/db/client'

import { deletedOnlyWhere, type ViewerScope } from './scope'

/**
 * Trash view.
 *
 * `deletedOnlyWhere` throws for a public scope, so there is no path by which
 * deleted content reaches a public page through this module — the guard is the
 * same one every other repository uses, inverted.
 */

export interface TrashItem {
  entity: 'project' | 'media' | 'article'
  id: string
  name: string
  deletedAt: Date
}

export async function listTrash(scope: ViewerScope): Promise<TrashItem[]> {
  const where = deletedOnlyWhere(scope)

  const [projects, media, articles] = await Promise.all([
    db.project.findMany({
      where,
      select: { id: true, name: true, deletedAt: true },
      orderBy: { deletedAt: 'desc' },
      take: 100,
    }),
    db.media.findMany({
      where,
      select: { id: true, filename: true, deletedAt: true },
      orderBy: { deletedAt: 'desc' },
      take: 100,
    }),
    db.article.findMany({
      where,
      select: { id: true, title: true, deletedAt: true },
      orderBy: { deletedAt: 'desc' },
      take: 100,
    }),
  ])

  const items: TrashItem[] = [
    ...projects.map((row) => ({
      entity: 'project' as const,
      id: row.id,
      name: row.name,
      deletedAt: row.deletedAt ?? new Date(),
    })),
    ...media.map((row) => ({
      entity: 'media' as const,
      id: row.id,
      name: row.filename,
      deletedAt: row.deletedAt ?? new Date(),
    })),
    ...articles.map((row) => ({
      entity: 'article' as const,
      id: row.id,
      name: row.title,
      deletedAt: row.deletedAt ?? new Date(),
    })),
  ]

  // Oldest first: the items about to be purged are the ones a user needs to
  // see, and burying them under recent deletions is how something is lost.
  return items.sort((a, b) => a.deletedAt.getTime() - b.deletedAt.getTime())
}
