import { describe, expect, it } from 'vitest'

import {
  buildStorageKey,
  detectContentType,
  pdfContainsActiveContent,
  sanitiseDisplayFilename,
} from './media.service'

/**
 * Content sniffing and upload hardening.
 *
 * The full pipeline test — real geotagged JPEG in, verified metadata-free AVIF
 * out — belongs in the integration suite, because it needs `sharp` and a
 * fixture file. It is the single most important test in this project and is
 * tracked as owed; what follows covers the pure boundary logic.
 */

function withSignature(bytes: number[], padding = 64): Buffer {
  return Buffer.concat([Buffer.from(bytes), Buffer.alloc(padding)])
}

describe('content type detection', () => {
  it('identifies accepted image formats by their magic bytes', () => {
    expect(detectContentType(withSignature([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg')
    expect(detectContentType(withSignature([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
      'image/png',
    )
    expect(detectContentType(Buffer.from('%PDF-1.7\n'))).toBe('application/pdf')
  })

  it('identifies container formats by their brand, not just their header', () => {
    const riffHeader = [0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00]

    const webp = Buffer.concat([Buffer.from(riffHeader), Buffer.from('WEBP'), Buffer.alloc(32)])
    expect(detectContentType(webp)).toBe('image/webp')

    // A RIFF container that is actually a WAV file must not pass as an image.
    const wav = Buffer.concat([Buffer.from(riffHeader), Buffer.from('WAVE'), Buffer.alloc(32)])
    expect(detectContentType(wav)).toBeNull()
  })

  it('REJECTS A FILE WHOSE NAME AND HEADER LIE ABOUT ITS CONTENTS', () => {
    // `evil.php` renamed to `photo.jpg`, served with `Content-Type: image/jpeg`.
    // The oldest upload attack there is, and it only works against
    // implementations that trust the label instead of the bytes.
    const phpDisguisedAsJpeg = Buffer.from('<?php system($_GET["c"]); ?>')
    expect(detectContentType(phpDisguisedAsJpeg)).toBeNull()

    const htmlDisguised = Buffer.from('<html><script>alert(1)</script></html>')
    expect(detectContentType(htmlDisguised)).toBeNull()

    const svgDisguised = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>')
    // SVG is not on the allowlist at all: it is an XML document that can
    // execute script, not an image format.
    expect(detectContentType(svgDisguised)).toBeNull()
  })

  it('returns null for empty or truncated input rather than throwing', () => {
    expect(detectContentType(Buffer.alloc(0))).toBeNull()
    expect(detectContentType(Buffer.from([0xff]))).toBeNull()
    expect(detectContentType(Buffer.from([0xff, 0xd8]))).toBeNull()
  })
})

describe('PDF active content', () => {
  it.each([
    ['/JavaScript', '%PDF-1.7\n/JavaScript (app.alert(1))'],
    ['/Launch', '%PDF-1.7\n/Launch /F (cmd.exe)'],
    ['/OpenAction', '%PDF-1.7\n/OpenAction << /S /JavaScript >>'],
    ['/EmbeddedFile', '%PDF-1.7\n/EmbeddedFile 12 0 R'],
  ])('rejects a PDF containing %s', (_marker, content) => {
    expect(pdfContainsActiveContent(Buffer.from(content))).toBe(true)
  })

  it('accepts an ordinary document', () => {
    expect(pdfContainsActiveContent(Buffer.from('%PDF-1.7\n/Type /Catalog /Pages 2 0 R'))).toBe(false)
  })
})

describe('storage keys', () => {
  it('never derives a key from the uploaded filename', () => {
    const key = buildStorageKey({ category: 'AERIAL', extension: 'AVIF', randomId: 'abc123' })
    expect(key).toBe('aerial/abc123.avif')
  })

  it.each([
    // Every non-alphabetic character is removed, so separators and traversal
    // sequences collapse rather than being interpreted. The result is a single
    // path segment whatever the input claimed to be.
    ['../../etc/passwd', 'etcpasswd'],
    ['a/b/c', 'abc'],
    ['CAT<>EGORY', 'category'],
  ])('strips traversal and separators from %s', (category, expectedPrefix) => {
    const key = buildStorageKey({ category, extension: 'jpg', randomId: 'id' })
    expect(key).toBe(`${expectedPrefix}/id.jpg`)
    expect(key).not.toContain('..')
    expect(key.split('/')).toHaveLength(2)
  })
})

describe('display filenames', () => {
  it('neutralises path traversal while staying readable', () => {
    // '../../secret.jpg' -> separators become '-' -> '..-..-secret.jpg'
    //                    -> repeated dots collapse -> '.-.-secret.jpg'
    expect(sanitiseDisplayFilename('../../secret.jpg')).toBe('.-.-secret.jpg')
    expect(sanitiseDisplayFilename('aerial photo (2).jpg')).toBe('aerial photo 2.jpg')
  })

  it('caps length', () => {
    expect(sanitiseDisplayFilename(`${'a'.repeat(300)}.jpg`).length).toBeLessThanOrEqual(120)
  })
})
