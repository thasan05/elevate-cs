import 'server-only'

import { db } from '@/server/db/client'

import { isAdminScope, type ViewerScope } from './scope'

/**
 * Downloads — the artefacts a visitor takes away.
 *
 * The blueprint's secondary conversion path: the profile PDF a procurement
 * officer circulates to a committee. A visitor who is not ready to write an
 * enquiry may still need something to hand to somebody who is.
 *
 * A download is a NAMED, VERSIONED pointer at a media file rather than a bare
 * link to it. That indirection is what lets the file be replaced without every
 * saved link breaking — a procurement officer who bookmarked the profile in
 * March must still get the current one in September.
 */

export async function listDownloadsForAdmin(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listDownloadsForAdmin requires an admin scope')

  return db.download.findMany({
    where: { deletedAt: null },
    orderBy: { title: 'asc' },
  })
}

export async function getDownloadForAdmin(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getDownloadForAdmin requires an admin scope')

  return db.download.findFirst({ where: { id, deletedAt: null } })
}

/** Documents available to attach. Images are not offered — this is not a gallery. */
export async function listDocumentMedia(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listDocumentMedia requires an admin scope')

  return db.media.findMany({
    where: { deletedAt: null, category: { in: ['DOCUMENT', 'DRAWING'] } },
    select: { id: true, filename: true, filesize: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * The public read.
 *
 * Published only, and the media must still exist — a download whose file was
 * removed has to 404 rather than hand out a broken signed URL, which would
 * look like the site being unreliable rather than the file being gone.
 */
export async function getPublishedDownload(slug: string) {
  const download = await db.download.findFirst({
    where: { slug, deletedAt: null, status: 'PUBLISHED' },
    select: { id: true, title: true, mediaId: true },
  })

  if (download?.mediaId == null) return null

  const media = await db.media.findFirst({
    where: { id: download.mediaId, deletedAt: null },
    select: { storageKey: true, filename: true },
  })

  if (media === null) return null

  return { id: download.id, title: download.title, ...media }
}

/**
 * Counts a delivery.
 *
 * Deliberately not awaited by the route that serves the file: a failed
 * increment must never cost somebody their download. It fails toward
 * under-counting, which is the harmless direction.
 */
export async function recordDownload(id: string): Promise<void> {
  await db.download.update({ where: { id }, data: { downloadCount: { increment: 1 } } })
}
