import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { detectContentType, processDocument, processImage } from '@/server/services/media.service'

/**
 * ══════════════════════════════════════════════════════════════════════════
 * THE MOST IMPORTANT TEST IN THIS PROJECT.
 *
 * It proves the priority-1 security control rather than asserting it.
 *
 * The scenario is real. A meaningful share of this portfolio is defence and
 * government installations — cantonments, a naval base, a border-guard
 * headquarters. Phase 2 identifies drone photography as the highest-value
 * image class for the brand. Drone imagery carries GPS coordinates, altitude
 * and timestamps in EXIF by default.
 *
 * Publishing a geotagged aerial photograph of a military installation would be
 * a serious, irreversible disclosure — and it would happen entirely by
 * accident, because EXIF is invisible in every normal viewing workflow. The
 * file opens, the picture looks right, nobody sees the coordinates.
 *
 * The fixture is BUILT here rather than committed as a binary. Two reasons:
 * a committed geotagged image is itself a small disclosure risk, and a
 * generated fixture documents exactly what is being defended against.
 * ══════════════════════════════════════════════════════════════════════════
 */

/** Approximate coordinates of a real cantonment, in EXIF rational form. */
const GPS_LATITUDE = '22/1 20/1 5760/100'
const GPS_LONGITUDE = '90/1 7/1 4320/100'
const CAMERA_MODEL = 'FC7303' // A common drone camera designation.

/**
 * Produces a JPEG carrying GPS EXIF, exactly as a drone would.
 *
 * If `withExif` is unavailable in the installed sharp version this throws at
 * setup rather than silently producing a clean file — a fixture that is not
 * actually dirty would make every assertion below vacuously true, which is the
 * worst possible failure mode for a security test.
 */
async function createGeotaggedJpeg(): Promise<Buffer> {
  const buffer = await sharp({
    // Wider than the smallest variant width (480). At 400px every variant is
    // correctly skipped by the never-upscale rule, and the variant assertion
    // below would pass against an empty array — a vacuous test.
    create: { width: 1200, height: 900, channels: 3, background: { r: 90, g: 100, b: 110 } },
  })
    .withExif({
      IFD0: {
        Make: 'DJI',
        Model: CAMERA_MODEL,
        Software: 'v01.00.0000',
        Copyright: 'Site survey',
      },
      // GPS tags live in IFD3, following the exiv2 convention sharp uses:
      // IFD0 = image, IFD1 = thumbnail, IFD2 = Exif, IFD3 = GPS.
      //
      // An earlier draft used a `GPS` key, which sharp silently ignores — the
      // fixture would have carried no location data at all and every assertion
      // below would have passed vacuously. The compiler caught it; the fixture
      // guard in the first test would have caught it at runtime.
      IFD3: {
        GPSLatitude: GPS_LATITUDE,
        GPSLatitudeRef: 'N',
        GPSLongitude: GPS_LONGITUDE,
        GPSLongitudeRef: 'E',
        GPSAltitude: '120/1',
      },
    })
    .jpeg({ quality: 90 })
    .toBuffer()

  const metadata = await sharp(buffer).metadata()
  if (metadata.exif === undefined) {
    throw new Error(
      'Fixture setup failed: the generated JPEG carries no EXIF. Every assertion in this suite ' +
        'would pass vacuously. Check the installed sharp version supports withExif.',
    )
  }

  return buffer
}

/** Byte-level search. `sharp.metadata()` parsing clean is necessary but not sufficient. */
function containsAscii(buffer: Buffer, needle: string): boolean {
  return buffer.toString('latin1').includes(needle)
}

describe('image ingestion — EXIF removal', () => {
  it('produces a fixture that genuinely carries GPS data', async () => {
    // Guards the guard. If this fails, nothing else in this file means anything.
    const dirty = await createGeotaggedJpeg()
    const metadata = await sharp(dirty).metadata()

    expect(metadata.exif).toBeDefined()
    expect(containsAscii(dirty, CAMERA_MODEL)).toBe(true)
  })

  it('REMOVES GPS COORDINATES FROM AERIAL IMAGERY', async () => {
    const dirty = await createGeotaggedJpeg()
    const processed = await processImage(dirty, { generateVariants: false })

    // 1 — The parsed metadata is clean.
    const metadata = await sharp(processed.primary).metadata()
    expect(metadata.exif).toBeUndefined()
    expect(metadata.xmp).toBeUndefined()
    expect(metadata.iptc).toBeUndefined()

    // 2 — And so are the raw bytes. A parser reporting no EXIF is not proof
    //     that the payload is gone; a metadata block can survive in a segment
    //     the parser skips. This is the assertion that actually matters.
    expect(containsAscii(processed.primary, CAMERA_MODEL)).toBe(false)
    expect(containsAscii(processed.primary, 'DJI')).toBe(false)
    expect(containsAscii(processed.primary, 'GPSLatitude')).toBe(false)
    expect(containsAscii(processed.primary, GPS_LATITUDE)).toBe(false)
    expect(containsAscii(processed.primary, GPS_LONGITUDE)).toBe(false)
    expect(containsAscii(processed.primary, 'Exif')).toBe(false)
  })

  it('reports which metadata kinds were removed, and never their values', async () => {
    const dirty = await createGeotaggedJpeg()
    const processed = await processImage(dirty, { generateVariants: false })

    expect(processed.strippedMetadataKinds).toContain('exif')

    // The audit trail and the logs record the KIND, never the payload —
    // logging the coordinates would recreate the disclosure in a third-party
    // log sink.
    const serialised = JSON.stringify(processed.strippedMetadataKinds)
    expect(serialised).not.toContain(GPS_LATITUDE)
    expect(serialised).not.toContain(CAMERA_MODEL)
  })

  it('strips every generated variant, not only the primary', async () => {
    // A clean primary and a dirty thumbnail is the same disclosure with an
    // extra step. Variants are derived from the same stripped pipeline.
    const dirty = await createGeotaggedJpeg()
    const processed = await processImage(dirty)

    expect(processed.variants.length).toBeGreaterThan(0)

    for (const variant of processed.variants) {
      const metadata = await sharp(variant.buffer).metadata()
      expect(metadata.exif).toBeUndefined()
      expect(containsAscii(variant.buffer, CAMERA_MODEL)).toBe(false)
    }
  })

  it('issues an attestation only for output it has verified', async () => {
    // The attestation is what `uploadAsset` demands. It is produced after
    // `assertMetadataFree` passes, so an unverified buffer cannot reach
    // storage without a type error.
    const processed = await processImage(await createGeotaggedJpeg(), { generateVariants: false })

    expect(processed.exifStripped).toBe(true)
    expect(processed.attestation).toBeDefined()
  })
})

describe('image ingestion — orientation', () => {
  it('APPLIES EXIF ORIENTATION BEFORE DISCARDING IT', async () => {
    // The classic bug that gets EXIF stripping reverted: orientation lives
    // inside the block being removed, so a naive strip silently rotates every
    // phone photograph. `.rotate()` bakes it in first.
    //
    // Orientation 6 means "rotate 90° clockwise on display", so a 400×300
    // source must come out 300×400.
    // `withMetadata({ orientation })` is what sharp reads back on decode.
    // Writing `IFD0.Orientation` as a string via `withExif` stores the tag but
    // does not populate `metadata.orientation`, so `.rotate()` had nothing to
    // act on and the fixture silently tested nothing.
    const rotated = await sharp({
      create: { width: 400, height: 300, channels: 3, background: { r: 10, g: 10, b: 10 } },
    })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer()

    const processed = await processImage(rotated, { generateVariants: false })
    const metadata = await sharp(processed.primary).metadata()

    expect(metadata.width).toBe(300)
    expect(metadata.height).toBe(400)
    expect(metadata.exif).toBeUndefined()
  })
})

describe('image ingestion — rejection', () => {
  it('rejects a file whose bytes do not match any accepted type', async () => {
    const disguised = Buffer.from('<?php system($_GET["c"]); ?>')

    expect(detectContentType(disguised)).toBeNull()
    // Asserted on `code`, not on message text. Codes are the stable contract;
    // the internal message is diagnostic and deliberately differs from the
    // public one — which these assertions just demonstrated by failing.
    await expect(processImage(disguised)).rejects.toMatchObject({
      code: 'UNSUPPORTED_MEDIA_TYPE',
    })
  })

  it('rejects an oversized upload before decoding it', async () => {
    // Allocating 26 MB is cheaper than decoding it, which is the point: the
    // size gate runs before any pixel work.
    const oversized = Buffer.alloc(26 * 1024 * 1024)
    oversized.set([0xff, 0xd8, 0xff, 0xe0], 0)

    await expect(processImage(oversized)).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' })
  })

  it('rejects an image declaring implausible dimensions', async () => {
    // Decompression bomb: a small file that expands catastrophically on decode.
    const bomb = await sharp({
      create: { width: 25_000, height: 100, channels: 3, background: { r: 0, g: 0, b: 0 } },
    })
      .png({ compressionLevel: 9 })
      .toBuffer()

    await expect(processImage(bomb)).rejects.toMatchObject({ code: 'VALIDATION_FAILED' })
  })
})

describe('document ingestion', () => {
  it('rejects a PDF carrying active content', () => {
    const hostile = Buffer.from('%PDF-1.7\n/OpenAction << /S /JavaScript /JS (app.alert(1)) >>')
    // Asserted on the stable `code`, not on prose. Caught via try/catch rather
    // than `expect.objectContaining`, which is typed `any` and would defeat the
    // no-unsafe-argument rule.
    let thrown: unknown
    try {
      processDocument(hostile)
    } catch (error) {
      thrown = error
    }
    expect(thrown).toMatchObject({ code: 'VALIDATION_FAILED' })
  })

  it('accepts an ordinary document and attests it', () => {
    const benign = Buffer.from('%PDF-1.7\n/Type /Catalog /Pages 2 0 R\n%%EOF')
    const processed = processDocument(benign)

    expect(processed.contentType).toBe('application/pdf')
    // Same attestation type as an image, issued for passing a different gate.
    // There is no path to storage that skips one of them.
    expect(processed.attestation).toBeDefined()
  })
})
