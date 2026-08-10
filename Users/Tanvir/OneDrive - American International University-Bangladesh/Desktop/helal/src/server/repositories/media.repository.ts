import 'server-only'

import type { MediaCategory } from '@prisma/client'

import { db } from '@/server/db/client'

import { isAdminScope, visibleWhere, type ViewerScope } from './scope'

/**
 * Media repository.
 *
 * The usage count is the load-bearing part. Without it, an editor cannot
 * safely delete anything — every file might be in use somewhere — so nothing
 * is ever deleted and storage grows without bound. With it, "not used" is a
 * safe signal and the library stays manageable.
 */

export interface AdminMediaRow {
  id: string
  filename: string
  category: MediaCategory
  altText: string | null
  exifStripped: boolean
  bucket: string
  createdAt: Date
  usageCount: number
}

export interface AdminMediaFilters {
  category?: string | undefined
  missingAltTextOnly?: boolean | undefined
}

const CATEGORIES = new Set<string>([
  'ARCHITECTURE',
  'CONSTRUCTION',
  'AERIAL',
  'DETAIL',
  'PROCESS',
  'PORTRAIT',
  'DRAWING',
  'DOCUMENT',
])

export async function listMediaForAdmin(
  scope: ViewerScope,
  filters: AdminMediaFilters = {},
): Promise<AdminMediaRow[]> {
  if (!isAdminScope(scope)) throw new Error('listMediaForAdmin requires an admin scope')

  // The category arrives from a query string. Validated against a closed set
  // rather than cast — an unchecked value reaching a Prisma enum filter throws
  // at runtime, turning a mistyped URL into a 500.
  const category =
    filters.category !== undefined && CATEGORIES.has(filters.category)
      ? (filters.category as MediaCategory)
      : undefined

  const rows = await db.media.findMany({
    where: {
      deletedAt: null,
      ...(category === undefined ? {} : { category }),
      ...(filters.missingAltTextOnly === true ? { OR: [{ altText: null }, { altText: '' }] } : {}),
    },
    select: {
      id: true,
      filename: true,
      category: true,
      altText: true,
      exifStripped: true,
      bucket: true,
      createdAt: true,
      _count: {
        select: {
          projectMedia: true,
          heroForProjects: true,
          documents: true,
          organisationLogo: true,
          consentFor: true,
          clearanceFor: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map(({ _count, ...asset }) => ({
    ...asset,
    usageCount:
      _count.projectMedia +
      _count.heroForProjects +
      _count.documents +
      _count.organisationLogo +
      _count.consentFor +
      _count.clearanceFor,
  }))
}

export async function getMediaForAdmin(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getMediaForAdmin requires an admin scope')

  return db.media.findFirst({
    where: { id, deletedAt: null },
    include: {
      uploadedBy: { select: { name: true } },
      projectMedia: { select: { project: { select: { id: true, name: true } } } },
      heroForProjects: { select: { id: true, name: true } },
    },
  })
}

/** Public reads. Never returns a private-bucket asset. */
export async function listPublishedMedia(
  scope: ViewerScope,
  category?: MediaCategory,
): Promise<{ id: string; storageKey: string; altText: string | null; caption: string | null }[]> {
  return db.media.findMany({
    where: {
      ...visibleWhere(scope),
      bucket: 'PUBLIC',
      // Redundant against the CHECK constraint, and deliberately so: the
      // constraint fires on write, and this is the read path.
      exifStripped: true,
      ...(category === undefined ? {} : { category }),
    },
    select: { id: true, storageKey: true, altText: true, caption: true },
    orderBy: { createdAt: 'desc' },
  })
}
