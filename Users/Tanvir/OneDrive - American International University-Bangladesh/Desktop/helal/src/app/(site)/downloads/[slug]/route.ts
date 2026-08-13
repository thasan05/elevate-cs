import { after } from 'next/server'

import { getPublishedDownload, recordDownload } from '@/server/repositories/download.repository'
import { signedUrlFor } from '@/server/services/storage.service'

/**
 * Serves a published download.
 *
 * ── A REDIRECT TO A SIGNED URL, NOT A PROXY ──────────────────────────────
 * Documents live in the private bucket, so the file cannot simply be linked.
 * This resolves the slug, mints a short-lived signed URL and redirects.
 *
 * Streaming the bytes through the application instead would put every
 * megabyte through a serverless function — slower for the visitor, and a
 * needless cost on a file a procurement officer may fetch repeatedly.
 *
 * The indirection is also what makes the link durable: replacing the attached
 * file changes nothing about this address.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params
  const download = await getPublishedDownload(slug)

  if (download === null) {
    // 404 rather than a redirect to a broken URL. A download whose file was
    // removed must read as gone, not as the site being unreliable.
    return new Response('Not found', { status: 404 })
  }

  /*
   * Counted with `after`, never awaited before the redirect.
   *
   * A fire-and-forget promise in a serverless runtime can be dropped when the
   * instance is frozen — the same defect that silently lost every enquiry
   * notification. `after` runs it once the response is on its way, so the
   * visitor never waits and the count is not simply discarded.
   */
  after(async () => {
    await recordDownload(download.id)
  })

  return Response.redirect(signedUrlFor(download.storageKey), 302)
}
