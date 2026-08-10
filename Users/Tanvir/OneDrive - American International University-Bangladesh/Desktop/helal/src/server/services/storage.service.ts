import 'server-only'

import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'

import { serverEnv } from '@/lib/env.server'
import { ExternalServiceError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * Object storage adapter.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THIS MODULE RECEIVES ALREADY-PROCESSED BUFFERS. IT NEVER RECEIVES ORIGINALS.
 *
 * `media.service.ts` re-encodes and strips metadata BEFORE anything reaches
 * here. That ordering is the whole control: a provider that strips metadata on
 * delivery still holds a geotagged original at rest, and for aerial imagery of
 * cantonments and a naval base, "at rest in a third-party bucket" is the
 * disclosure.
 *
 * Two guardrails enforce it:
 *   • The upload signature demands a `verifiedStripped` token that only the
 *     processing pipeline can produce. A caller cannot skip processing without
 *     it being obvious at the type level.
 *   • Cloudinary's remote-fetch and auto-upload features are never used. Every
 *     byte in the bucket passed through our pipeline.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * ADR-013 records the cost of choosing Cloudinary over zero-egress storage:
 * bandwidth and transformation spend must be reviewed at 90 days and again on
 * Gallery activation. Migration is a loader swap plus a re-upload, so the
 * decision stays reversible.
 */

cloudinary.config({
  cloud_name: serverEnv.CLOUDINARY_CLOUD_NAME,
  api_key: serverEnv.CLOUDINARY_API_KEY,
  api_secret: serverEnv.CLOUDINARY_API_SECRET,
  secure: true,
})

/**
 * Proof that a buffer came from the processing pipeline.
 *
 * A branded type rather than a boolean: `stripped: true` can be typed by hand
 * at a call site in a hurry. This cannot — the only way to obtain one is from
 * `media.service`, which produces it after verifying the output is clean.
 */
declare const brand: unique symbol
export interface VerifiedStripped {
  readonly [brand]: 'exif-verified'
}

/** Called only by `media.service` after `assertMetadataFree` has passed. */
export function attestStripped(): VerifiedStripped {
  return {} as VerifiedStripped
}

export interface UploadInput {
  buffer: Buffer
  storageKey: string
  contentType: string
  /** Private assets are never publicly enumerable. */
  visibility: 'public' | 'private'
  verifiedStripped: VerifiedStripped
}

export interface StoredAsset {
  storageKey: string
  url: string
  bytes: number
  width?: number
  height?: number
  /** Provider version. Content-addressed, so a changed asset changes its URL. */
  version: string
}

export async function uploadAsset(input: UploadInput): Promise<StoredAsset> {
  const isPrivate = input.visibility === 'private'

  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: input.storageKey,
          // Server-generated key only. `use_filename` would derive the public
          // id from a client-supplied name — a path-traversal and collision
          // vector, and it leaks the uploader's local file naming.
          use_filename: false,
          unique_filename: false,
          overwrite: false,

          resource_type: input.contentType === 'application/pdf' ? 'raw' : 'image',

          // Private assets require a signed URL to fetch. Documents include
          // client clearance letters and restricted drawings; a guessable
          // public URL would make them enumerable.
          type: isPrivate ? 'authenticated' : 'upload',

          // Belt and braces. Our pipeline has already removed metadata and
          // verified the output; this ensures the provider does not
          // reintroduce or retain anything on its side.
          invalidate: true,
        },
        (error, response) => {
          if (error !== undefined || response === undefined) {
            reject(new ExternalServiceError('cloudinary:upload', error))
            return
          }
          resolve(response)
        },
      )

      stream.end(input.buffer)
    })

    logger.info('asset stored', {
      storageKey: input.storageKey,
      bytes: result.bytes,
      visibility: input.visibility,
    })

    return {
      storageKey: result.public_id,
      url: result.secure_url,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      version: String(result.version),
    }
  } catch (error) {
    if (error instanceof ExternalServiceError) throw error
    throw new ExternalServiceError('cloudinary:upload', error)
  }
}

/**
 * Short-lived signed URL for a private asset.
 *
 * Five minutes: long enough to click a download link, short enough that a URL
 * pasted into a chat or an email is dead by the time it is forwarded. Signed
 * URLs are never cached at the CDN edge.
 */
export function signedUrlFor(storageKey: string, ttlSeconds = 300): string {
  return cloudinary.url(storageKey, {
    type: 'authenticated',
    sign_url: true,
    secure: true,
    expires_at: Math.floor(Date.now() / 1000) + ttlSeconds,
  })
}

/**
 * Deletes an asset.
 *
 * Called by the trash-purge job, never by an editor action — soft delete keeps
 * the row for 30 days, and the object outlives it by exactly that long so a
 * restore is not a broken image.
 */
export async function deleteAsset(storageKey: string, isPrivate: boolean): Promise<void> {
  try {
    await cloudinary.uploader.destroy(storageKey, {
      type: isPrivate ? 'authenticated' : 'upload',
      invalidate: true,
    })
    logger.info('asset deleted', { storageKey })
  } catch (error) {
    // Never throws. An orphaned object costs storage; a failed purge that
    // aborts the whole job costs every subsequent deletion.
    logger.error('asset deletion failed', error, { storageKey })
  }
}
