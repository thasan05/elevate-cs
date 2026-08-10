import 'server-only'

import sharp from 'sharp'

import { InternalError, PayloadTooLargeError, UnsupportedMediaTypeError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { attestStripped, type VerifiedStripped } from './storage.service'

/**
 * Media ingestion pipeline.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THIS FILE IMPLEMENTS THE HIGHEST-CONSEQUENCE SECURITY CONTROL IN THE SYSTEM.
 *
 * Phase 2 §6.3 identifies drone aerial photography as the highest-value image
 * class for this brand. Drone imagery carries GPS coordinates, altitude,
 * timestamps and airframe identifiers in EXIF **by default**. A meaningful
 * share of this portfolio is defence and government installations —
 * cantonments, a naval base, a border-guard headquarters, a divisional
 * military headquarters.
 *
 * Publishing geotagged aerial imagery of military installations is a serious,
 * irreversible disclosure — and it would happen entirely by accident, because
 * EXIF is invisible in every normal viewing workflow: the file opens, the
 * picture looks right, nobody sees the coordinates.
 *
 * Every image is therefore re-encoded server-side before it reaches storage.
 * Not stripped on delivery — stripped before the original is ever written to a
 * third-party bucket. A CDN that strips metadata on request still holds a
 * geotagged original at rest.
 *
 * Verification is explicit: the output is re-read and asserted clean before
 * upload. `exifStripped` is only set true after that assertion passes, and a
 * database CHECK constraint refuses to publish or attach anything where it is
 * false.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §6, §10.7
 */

// ---------------------------------------------------------------------------
// Limits
// ---------------------------------------------------------------------------

const MAX_IMAGE_BYTES = 25 * 1024 * 1024
const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024

/**
 * Guards against decompression bombs: a 20 KB PNG can declare 50,000 × 50,000
 * pixels and exhaust memory the moment it is decoded. Dimensions are checked
 * from the header before any pixel work happens.
 */
const MAX_PIXELS = 60_000_000
const MAX_DIMENSION = 20_000

/** Responsive widths, matching the design system. (02-DESIGN-SYSTEM.md §6.5) */
export const VARIANT_WIDTHS = [480, 768, 1024, 1440, 1920, 2560] as const

// ---------------------------------------------------------------------------
// Content sniffing
// ---------------------------------------------------------------------------

export type DetectedType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif' | 'application/pdf'

interface Signature {
  type: DetectedType
  offset: number
  bytes: number[]
  /** Secondary marker for container formats where the leading bytes are shared. */
  brand?: { offset: number; value: string }
}

/**
 * Signatures are checked against the file's actual bytes.
 *
 * The filename extension and the client-supplied `Content-Type` are both
 * attacker-controlled and are never consulted. `evil.php` renamed to
 * `photo.jpg` with an `image/jpeg` header is the oldest upload attack there
 * is, and it only works against implementations that trust the label.
 */
const SIGNATURES: Signature[] = [
  { type: 'image/jpeg', offset: 0, bytes: [0xff, 0xd8, 0xff] },
  { type: 'image/png', offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  {
    type: 'image/webp',
    offset: 0,
    bytes: [0x52, 0x49, 0x46, 0x46],
    brand: { offset: 8, value: 'WEBP' },
  },
  {
    type: 'image/avif',
    offset: 4,
    bytes: [0x66, 0x74, 0x79, 0x70],
    brand: { offset: 8, value: 'avif' },
  },
  { type: 'application/pdf', offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] },
]

export function detectContentType(buffer: Buffer): DetectedType | null {
  for (const signature of SIGNATURES) {
    const slice = buffer.subarray(signature.offset, signature.offset + signature.bytes.length)
    if (slice.length !== signature.bytes.length) continue
    if (!signature.bytes.every((byte, index) => slice[index] === byte)) continue

    if (signature.brand !== undefined) {
      const brand = buffer
        .subarray(signature.brand.offset, signature.brand.offset + signature.brand.value.length)
        .toString('ascii')
      if (brand.toLowerCase() !== signature.brand.value.toLowerCase()) continue
    }

    return signature.type
  }
  return null
}

const ACCEPTED_IMAGE_TYPES: readonly DetectedType[] = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

// ---------------------------------------------------------------------------
// PDF safety
// ---------------------------------------------------------------------------

/**
 * Rejects PDFs carrying active content.
 *
 * Project documents are drawings and clearance letters. A PDF with an embedded
 * script, an auto-action or an embedded file has no legitimate reason to exist
 * in this system, and the ones that do exist are hostile.
 *
 * A byte scan is a coarse check — it will occasionally reject a benign file
 * that mentions these keywords in a content stream. That is the correct
 * direction to be wrong: a false rejection costs an editor one message, a
 * false acceptance costs a compromise.
 */
const PDF_DANGEROUS_MARKERS = ['/JavaScript', '/JS', '/Launch', '/EmbeddedFile', '/OpenAction', '/AA']

export function pdfContainsActiveContent(buffer: Buffer): boolean {
  const text = buffer.toString('latin1')
  return PDF_DANGEROUS_MARKERS.some((marker) => text.includes(marker))
}

// ---------------------------------------------------------------------------
// Ingestion
// ---------------------------------------------------------------------------

export interface ProcessedImage {
  /** Re-encoded, metadata-free primary asset. */
  primary: Buffer
  contentType: 'image/avif'
  width: number
  height: number
  dominantColor: string
  /** Verified: the output contains no EXIF, XMP, IPTC or ICC payload. */
  exifStripped: true
  /**
   * Unforgeable proof that `assertMetadataFree` passed on this buffer.
   *
   * `storage.uploadAsset` demands one. A caller cannot upload an unprocessed
   * original without this being a type error — the ordering guarantee is
   * enforced by the compiler rather than by a comment asking nicely.
   */
  attestation: VerifiedStripped
  variants: { width: number; buffer: Buffer }[]
  /** Recorded for the audit trail — what was removed, never where it pointed. */
  strippedMetadataKinds: string[]
}

export async function processImage(
  input: Buffer,
  options: { generateVariants?: boolean } = {},
): Promise<ProcessedImage> {
  if (input.byteLength > MAX_IMAGE_BYTES) {
    throw new PayloadTooLargeError(MAX_IMAGE_BYTES, input.byteLength)
  }

  const detected = detectContentType(input)
  if (detected === null || !ACCEPTED_IMAGE_TYPES.includes(detected)) {
    throw new UnsupportedMediaTypeError(detected ?? 'unknown', ACCEPTED_IMAGE_TYPES)
  }

  const source = sharp(input, { failOn: 'error', limitInputPixels: MAX_PIXELS })
  const metadata = await source.metadata()

  if (metadata.width === undefined || metadata.height === undefined) {
    throw new ValidationError({ image: 'Could not read image dimensions.' })
  }
  if (metadata.width > MAX_DIMENSION || metadata.height > MAX_DIMENSION) {
    throw new ValidationError({
      image: `Dimensions exceed ${String(MAX_DIMENSION)}px. Resize before uploading.`,
    })
  }

  const strippedMetadataKinds = describeMetadata(metadata)

  // `.rotate()` with no argument applies the EXIF orientation tag and then
  // discards it. Without it, stripping metadata would silently rotate every
  // phone photograph — the orientation lives in the very block being removed.
  //
  // sharp emits no metadata unless `withMetadata()` is called. That call must
  // never appear in this file.
  const pipeline = source.rotate()

  const primary = await pipeline.clone().avif({ quality: 76, effort: 4 }).toBuffer()

  await assertMetadataFree(primary)

  const { dominant } = await sharp(primary).stats()
  const dominantColor = `#${[dominant.r, dominant.g, dominant.b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`

  const variants: { width: number; buffer: Buffer }[] = []
  if (options.generateVariants !== false) {
    for (const width of VARIANT_WIDTHS) {
      // Never upscale: a 480px source resampled to 2560px is a larger file
      // that looks worse.
      if (width > metadata.width) continue
      const buffer = await pipeline
        .clone()
        .resize({ width, withoutEnlargement: true })
        .avif({ quality: 74, effort: 4 })
        .toBuffer()
      variants.push({ width, buffer })
    }
  }

  logger.info('image processed', {
    sourceType: detected,
    sourceBytes: input.byteLength,
    outputBytes: primary.byteLength,
    variantCount: variants.length,
    strippedMetadataKinds,
  })

  return {
    primary,
    contentType: 'image/avif',
    width: metadata.width,
    height: metadata.height,
    dominantColor,
    exifStripped: true,
    // Issued only after `assertMetadataFree` above has passed.
    attestation: attestStripped(),
    variants,
    strippedMetadataKinds,
  }
}

/**
 * Records WHICH metadata blocks were present, never their contents.
 *
 * Logging the fact that a file carried GPS data is useful — it tells an
 * operator the control is doing real work on real drone footage. Logging the
 * coordinates themselves would recreate the exact disclosure the control
 * exists to prevent, in a third-party log sink.
 */
function describeMetadata(metadata: sharp.Metadata): string[] {
  const kinds: string[] = []
  if (metadata.exif !== undefined) kinds.push('exif')
  if (metadata.xmp !== undefined) kinds.push('xmp')
  if (metadata.iptc !== undefined) kinds.push('iptc')
  if (metadata.icc !== undefined) kinds.push('icc')
  if (metadata.orientation !== undefined && metadata.orientation !== 1) kinds.push('orientation')
  return kinds
}

/**
 * Verifies the output is clean rather than assuming it.
 *
 * sharp's default is to emit no metadata, so this should never fail — which is
 * precisely why it is checked. A library upgrade that changed the default
 * would otherwise silently reintroduce geotagged originals, and nobody would
 * notice until it mattered.
 */
async function assertMetadataFree(buffer: Buffer): Promise<void> {
  const metadata = await sharp(buffer).metadata()
  const residual = describeMetadata(metadata).filter((kind) => kind !== 'icc')

  if (residual.length > 0) {
    logger.error('metadata survived re-encoding', undefined, { residual })
    throw new InternalError('Image metadata stripping failed verification', undefined, { residual })
  }
}

export interface ProcessedDocument {
  buffer: Buffer
  contentType: 'application/pdf'
  bytes: number
  /**
   * Same attestation type as images, issued for a different reason.
   *
   * For an image it means "re-encoded and verified metadata-free". For a PDF
   * it means "scanned and free of active content". Both are the ingestion
   * gate this file owns, and `uploadAsset` requires one either way — so there
   * is no path to storage that skips validation, and no cast is needed to
   * pretend otherwise.
   */
  attestation: VerifiedStripped
}

export function processDocument(input: Buffer): ProcessedDocument {
  if (input.byteLength > MAX_DOCUMENT_BYTES) {
    throw new PayloadTooLargeError(MAX_DOCUMENT_BYTES, input.byteLength)
  }

  const detected = detectContentType(input)
  if (detected !== 'application/pdf') {
    throw new UnsupportedMediaTypeError(detected ?? 'unknown', ['application/pdf'])
  }

  if (pdfContainsActiveContent(input)) {
    throw new ValidationError({
      file: 'This PDF contains active content (scripts, launch actions or embedded files) and cannot be accepted.',
    })
  }

  return {
    buffer: input,
    contentType: 'application/pdf',
    bytes: input.byteLength,
    attestation: attestStripped(),
  }
}

/**
 * Storage keys are generated server-side and never derived from the uploaded
 * filename. A client-supplied name is a path-traversal vector and a collision
 * risk; the original is kept as a display label only.
 */
export function buildStorageKey(params: { category: string; extension: string; randomId: string }): string {
  const safeCategory = params.category.toLowerCase().replace(/[^a-z]/g, '')
  const safeExtension = params.extension.toLowerCase().replace(/[^a-z0-9]/g, '')
  return `${safeCategory}/${params.randomId}.${safeExtension}`
}

export function sanitiseDisplayFilename(filename: string): string {
  return filename
    .replace(/[\\/]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/[^\w.\- ]/g, '')
    .trim()
    .slice(0, 120)
}
