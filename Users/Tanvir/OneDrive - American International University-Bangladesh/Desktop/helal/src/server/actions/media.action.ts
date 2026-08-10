'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { ForbiddenError, ValidationError, normalizeError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { requireAdminAction } from '@/server/auth/guard'
import { db } from '@/server/db/client'
import { recordAudit } from '@/server/services/audit.service'
import {
  buildStorageKey,
  processDocument,
  processImage,
  sanitiseDisplayFilename,
} from '@/server/services/media.service'
import { uploadAsset } from '@/server/services/storage.service'

/**
 * Media upload.
 *
 * The order of operations is the security control, and it is not negotiable:
 *
 *   validate bytes → re-encode and strip → VERIFY stripped → upload → persist
 *
 * Nothing reaches storage before verification, and nothing reaches the database
 * before storage. A row pointing at an object that failed to upload is a broken
 * image; an object with no row is an orphan the purge job cleans up. The second
 * failure mode is strictly cheaper, so the write happens last.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §6, §10.7
 */

/**
 * Optional text fields arrive as `string | undefined` from the form and as `''`
 * when present-but-empty. Prisma's create input accepts `null` or an absent
 * key, never an explicit `undefined` — so both cases collapse to `null` here.
 */
function blankToNull(value: string | undefined): string | null {
  return value === undefined || value.trim() === '' ? null : value
}

const MEDIA_CATEGORIES = [
  'ARCHITECTURE',
  'CONSTRUCTION',
  'AERIAL',
  'DETAIL',
  'PROCESS',
  'PORTRAIT',
  'DRAWING',
  'DOCUMENT',
] as const

const uploadSchema = z.object({
  category: z.enum(MEDIA_CATEGORIES),
  altText: z.string().trim().max(300).optional().or(z.literal('')),
  caption: z.string().trim().max(300).optional().or(z.literal('')),
  credit: z.string().trim().max(160).optional().or(z.literal('')),
})

export type UploadResult =
  { ok: true; mediaId: string; strippedMetadata: string[] } | { ok: false; message: string }

export async function uploadMediaAction(formData: FormData): Promise<UploadResult> {
  const { session, scope } = await requireAdminAction()

  if (session.role === 'VIEWER') {
    throw new ForbiddenError({ action: 'uploadMedia', role: session.role })
  }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: 'Choose a file to upload.' }
  }

  const parsed = uploadSchema.safeParse({
    category: formData.get('category'),
    altText: formData.get('altText') ?? '',
    caption: formData.get('caption') ?? '',
    credit: formData.get('credit') ?? '',
  })

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check the details and try again.' }
  }

  const { category, altText, caption, credit } = parsed.data
  const buffer = Buffer.from(await file.arrayBuffer())
  const displayName = sanitiseDisplayFilename(file.name)

  try {
    const isDocument = category === 'DOCUMENT' || category === 'DRAWING'

    if (isDocument) {
      const document = processDocument(buffer)
      const storageKey = buildStorageKey({
        category,
        extension: 'pdf',
        randomId: randomUUID(),
      })

      const stored = await uploadAsset({
        buffer: document.buffer,
        storageKey,
        contentType: document.contentType,
        // Clearance letters and restricted drawings are never publicly
        // enumerable — they are fetched through short-lived signed URLs.
        visibility: 'private',
        // Issued by `processDocument` after the active-content scan. Same
        // gate, different check — there is no cast here and no way to reach
        // storage without passing one of them.
        verifiedStripped: document.attestation,
      })

      const record = await db.media.create({
        data: {
          filename: displayName,
          mimeType: document.contentType,
          filesize: stored.bytes,
          category,
          storageKey: stored.storageKey,
          bucket: 'PRIVATE',
          // Not an image; nothing to strip. The database CHECK requires this
          // to be true before publication, and for a PDF it is vacuously so.
          exifStripped: true,
          altText: blankToNull(altText),
          caption: blankToNull(caption),
          credit: blankToNull(credit),
          uploadedById: session.userId,
        },
        select: { id: true },
      })

      await recordAudit(scope, {
        action: 'CREATE',
        entityType: 'Media',
        entityId: record.id,
        diff: { category: { before: null, after: category } },
      })

      revalidatePath('/admin/media')
      return { ok: true, mediaId: record.id, strippedMetadata: [] }
    }

    // --- Images -------------------------------------------------------------
    const processed = await processImage(buffer)

    const storageKey = buildStorageKey({
      category,
      extension: 'avif',
      randomId: randomUUID(),
    })

    const stored = await uploadAsset({
      buffer: processed.primary,
      storageKey,
      contentType: processed.contentType,
      visibility: 'public',
      // Only obtainable from `processImage`, and only issued after the output
      // has been re-read and verified metadata-free.
      verifiedStripped: processed.attestation,
    })

    const record = await db.media.create({
      data: {
        filename: displayName,
        mimeType: processed.contentType,
        filesize: stored.bytes,
        width: processed.width,
        height: processed.height,
        dominantColor: processed.dominantColor,
        category,
        storageKey: stored.storageKey,
        bucket: 'PUBLIC',
        exifStripped: true,
        altText: blankToNull(altText),
        caption: blankToNull(caption),
        credit: blankToNull(credit),
        variants: { primary: stored.url, version: stored.version },
        uploadedById: session.userId,
      },
      select: { id: true },
    })

    // Recorded so the control is auditable: an operator can see it doing real
    // work on real drone footage. WHICH metadata kinds were removed, never
    // their values — logging the coordinates would recreate the disclosure.
    await recordAudit(scope, {
      action: 'CREATE',
      entityType: 'Media',
      entityId: record.id,
      diff: {
        category: { before: null, after: category },
        strippedMetadata: { before: null, after: processed.strippedMetadataKinds },
      },
    })

    if (processed.strippedMetadataKinds.includes('exif') && category === 'AERIAL') {
      logger.warn('aerial image carried embedded metadata; removed before storage', {
        mediaId: record.id,
        kinds: processed.strippedMetadataKinds,
      })
    }

    revalidatePath('/admin/media')
    return { ok: true, mediaId: record.id, strippedMetadata: processed.strippedMetadataKinds }
  } catch (thrown) {
    const error = normalizeError(thrown)

    if (error instanceof ValidationError && error.details !== undefined) {
      const first = Object.values(error.details)[0]
      return { ok: false, message: typeof first === 'string' ? first : error.publicMessage }
    }

    logger.error('media upload failed', error, { filename: displayName, category })
    return { ok: false, message: error.publicMessage }
  }
}

/**
 * Alt text and caption.
 *
 * Separate from upload because alt text is frequently written later, by
 * someone other than the uploader, once the image is in context. Forcing it at
 * upload time produces `IMG_4471` in the alt field, which is worse than empty:
 * a screen reader reads it aloud.
 */
export async function updateMediaTextAction(formData: FormData): Promise<UploadResult> {
  const { scope } = await requireAdminAction()

  const schema = z.object({
    id: z.string().uuid(),
    altText: z.string().trim().max(300),
    caption: z.string().trim().max(300).optional().or(z.literal('')),
  })

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { ok: false, message: 'Check the details and try again.' }
  }

  const existing = await db.media.findUnique({
    where: { id: parsed.data.id },
    select: { altText: true, caption: true },
  })
  if (existing === null) return { ok: false, message: 'That file no longer exists.' }

  await db.media.update({
    where: { id: parsed.data.id },
    data: {
      altText: parsed.data.altText === '' ? null : parsed.data.altText,
      caption: parsed.data.caption === '' ? null : (parsed.data.caption ?? null),
    },
  })

  await recordAudit(scope, {
    action: 'UPDATE',
    entityType: 'Media',
    entityId: parsed.data.id,
    diff: { altText: { before: existing.altText, after: parsed.data.altText } },
  })

  revalidatePath(`/admin/media/${parsed.data.id}`)
  return { ok: true, mediaId: parsed.data.id, strippedMetadata: [] }
}
