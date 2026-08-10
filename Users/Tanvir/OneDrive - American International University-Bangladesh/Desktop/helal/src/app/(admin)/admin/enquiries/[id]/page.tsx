import type { EnquiryStatus } from '@prisma/client'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { after } from 'next/server'

import { setEnquiryStatusFormAction } from '@/server/actions/enquiry-admin.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getEnquiry, markEnquiryRead } from '@/server/repositories/enquiry.repository'
import { enquiryReference } from '@/server/services/reference.service'

export const metadata: Metadata = { title: 'Enquiry' }
export const dynamic = 'force-dynamic'

/**
 * Enquiry detail — the last page in the only chain that produces work.
 *
 * A visitor from a Ministry writes; the message lands here; the client reads it
 * and replies. Everything else on this site is preparation for this screen, and
 * it is built around one question: WHAT DOES HE NEED IN ORDER TO REPLY WELL,
 * without leaving the page to look anything up?
 *
 * So it carries, in reading order: who it is and what they represent, what they
 * asked, where on the site they were standing when they asked, and a reply
 * button that opens his own mail client with the subject and reference already
 * filled in.
 *
 * Reference: 03-UI-UX-BLUEPRINT.md §11; docs/cms-manual/README.md
 */
export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const enquiry = await getEnquiry(scope, id)
  if (enquiry === null) notFound()

  const wasUnread = enquiry.status === 'NEW'

  // ── Marked read AFTER the response, never during render ──────────────────
  // A write inside render is a side effect in a function the framework is
  // entitled to re-run, discard or replay. `after()` runs once the response is
  // sent, which is both correct and the only version that survives a retry.
  //
  // The guard is in the repository: `markEnquiryRead` only moves NEW → READ, so
  // re-opening an enquiry that was already answered cannot demote it back and
  // erase the fact that a reply went out.
  after(async () => {
    await markEnquiryRead(scope, id)
  })

  const reference = enquiryReference(enquiry.id, enquiry.createdAt)

  // Retention is 24 months, and the Privacy page says so publicly. Showing the
  // date here is what keeps that claim honest — a promise nobody can see the
  // consequences of is a promise that quietly stops being kept.
  const purgeDate = new Date(enquiry.createdAt)
  purgeDate.setUTCMonth(purgeDate.getUTCMonth() + 24)

  const replyHref = buildReplyLink(enquiry.name, enquiry.email, reference)

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/enquiries">Enquiries</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{enquiry.organisation}</span>
      </nav>

      <header className="page-header">
        <h1>{enquiry.organisation}</h1>
        <p className="page-intro">
          {typeLabel(enquiry.type)} · {statusLabel(enquiry.status)}
          {wasUnread && <> · opened just now</>} · reference{' '}
          <span className="enquiry-reference-code">{reference}</span>
        </p>
      </header>

      {/*
        The message first, before the metadata.

        An inbox puts headers above the body because it lists many messages.
        This page shows one, and the person reading it already knows whose it
        is — they clicked the name. What they came for is the words.
      */}
      <section aria-labelledby="message-heading" className="panel enquiry-message-panel">
        <h2 id="message-heading">Message</h2>
        {/* `white-space: pre-wrap`, not `<br>` injection or a Markdown render.
            The message is plain text written by a stranger; anything that
            interprets it is an injection surface for zero benefit. */}
        <p className="enquiry-message">{enquiry.message}</p>
      </section>

      <section aria-labelledby="reply-heading" className="panel">
        <h2 id="reply-heading">Reply</h2>
        <p>
          Replies are sent from your own email, not from this system — so they arrive with your name and
          signature, and stay in your Sent folder where you can find them later.
        </p>

        <p className="admin-actions">
          {/* `mailto:` rather than an in-app composer. See the header comment
              in enquiry-admin.action.ts for the full reasoning. */}
          <a className="button-primary" href={replyHref}>
            Reply to {enquiry.name}
          </a>
        </p>

        <dl className="detail-list">
          <dt>Name</dt>
          <dd>
            {enquiry.name}
            {enquiry.roleTitle !== null && <span className="muted"> · {enquiry.roleTitle}</span>}
          </dd>

          <dt>Email</dt>
          <dd>
            <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a>
          </dd>

          {enquiry.phone !== null && (
            <>
              <dt>Telephone</dt>
              <dd>
                <a href={`tel:${enquiry.phone.replace(/\s/g, '')}`}>{enquiry.phone}</a>
              </dd>
            </>
          )}

          <dt>Received</dt>
          <dd>
            <time dateTime={enquiry.createdAt.toISOString()}>{formatDateTime(enquiry.createdAt)}</time>
          </dd>

          {enquiry.respondedAt !== null && (
            <>
              <dt>Marked responded</dt>
              <dd>
                <time dateTime={enquiry.respondedAt.toISOString()}>
                  {formatDateTime(enquiry.respondedAt)}
                </time>
              </dd>
            </>
          )}
        </dl>
      </section>

      {/*
        Attribution.

        Over time this is the most commercially useful thing the system
        produces: which page or project actually generates enquiries. It is
        recorded per enquiry rather than aggregated into an analytics product,
        because n is small enough to read individually and because it avoids
        putting a third-party tracker on a site whose visitors include
        government officials.
      */}
      <section aria-labelledby="source-heading" className="panel">
        <h2 id="source-heading">Where this came from</h2>
        <dl className="detail-list">
          <dt>Page</dt>
          <dd>
            {enquiry.sourceProject !== null ? (
              <>
                <Link href={`/admin/projects/${enquiry.sourceProject.id}`}>
                  {enquiry.sourceProject.name}
                </Link>
                <span className="muted"> · project sheet</span>
              </>
            ) : (
              <span className="muted">{enquiry.sourcePage ?? 'Contact page'}</span>
            )}
          </dd>

          <dt>Enquiry type</dt>
          <dd>{typeLabel(enquiry.type)}</dd>
        </dl>
      </section>

      <section aria-labelledby="triage-heading" className="panel">
        <h2 id="triage-heading">Status</h2>
        <p>
          {/* Stated plainly, because it is true and the alternative is a
              number in a report that nobody can trace back to a fact. */}
          &ldquo;Responded&rdquo; records that <em>you</em> replied. This system cannot see your mail, so it
          takes your word for it.
        </p>

        <div className="admin-actions">
          {transitionsFor(enquiry.status).map((transition) => (
            <form key={transition.status} action={setEnquiryStatusFormAction}>
              <input type="hidden" name="id" value={enquiry.id} />
              <input type="hidden" name="status" value={transition.status} />
              <button
                type="submit"
                className={transition.primary === true ? 'button-primary' : 'button-secondary'}
              >
                {transition.label}
              </button>
            </form>
          ))}
        </div>
      </section>

      <section aria-labelledby="record-heading" className="panel">
        <h2 id="record-heading">Data record</h2>
        <dl className="detail-list">
          <dt>Privacy consent</dt>
          <dd>
            {enquiry.consentPrivacy
              ? 'Given at the time of sending.'
              : /* The CHECK constraint `enquiry_requires_privacy_consent`
                   makes this unreachable through the form. It is rendered
                   anyway: if it ever appears, something bypassed the write
                   path and the operator needs to see it rather than have the
                   page quietly show nothing. */
                'MISSING — do not process this enquiry. Report it.'}
          </dd>

          <dt>Scheduled deletion</dt>
          <dd>
            <time dateTime={purgeDate.toISOString()}>{formatDate(purgeDate)}</time>
            <span className="muted"> · 24 months after receipt, as the privacy notice states</span>
          </dd>

          <dt>Sender address</dt>
          <dd className="muted">
            {/* The raw IP is never stored — only a keyed hash, and only so
                repeat abuse can be recognised. There is nothing to show here
                and saying so is better than an empty row. */}
            Not stored. Only an irreversible hash is kept, for abuse detection.
          </dd>
        </dl>
      </section>
    </>
  )
}

interface Transition {
  status: EnquiryStatus
  label: string
  primary?: boolean
}

/**
 * The moves available from here.
 *
 * Offering only forward moves would trap a mis-click — an enquiry marked spam
 * by accident would be unreachable from its own page, and the audience this
 * site exists for is exactly the audience whose messages look unusual enough to
 * be flagged. Every state can be left.
 */
function transitionsFor(status: EnquiryStatus): Transition[] {
  switch (status) {
    case 'SPAM':
      return [{ status: 'READ', label: 'Not spam — restore', primary: true }]
    case 'ARCHIVED':
      return [
        { status: 'READ', label: 'Reopen', primary: true },
        { status: 'RESPONDED', label: 'Mark responded' },
      ]
    case 'RESPONDED':
      return [
        { status: 'ARCHIVED', label: 'Archive', primary: true },
        { status: 'READ', label: 'Not responded after all' },
      ]
    // Listed rather than folded into a `default`. A status added to the enum
    // later would fall silently into the "not yet dealt with" branch and be
    // offered the wrong moves; without a default it is a compile error
    // instead, which is where that decision belongs.
    case 'NEW':
    case 'READ':
      return [
        { status: 'RESPONDED', label: 'Mark responded', primary: true },
        { status: 'ARCHIVED', label: 'Archive' },
        { status: 'SPAM', label: 'Suspected spam' },
      ]
  }
}

/**
 * Builds the `mailto:` with the subject and reference already written.
 *
 * The reference goes in the subject because it is what makes a later reply
 * findable, and because the enquirer already has it from the acknowledgement
 * email — quoting it back is the small signal that the message was actually
 * read by a person.
 *
 * The QUERY is `encodeURIComponent`-escaped — a name containing `&` would
 * otherwise truncate the body silently. The ADDRESS is not: percent-encoding
 * the `@` produces `user%40example.gov.bd`, which most clients decode and
 * Outlook does not, opening a compose window addressed to nobody. The address
 * has already been through the enquiry schema's email validation, so there is
 * nothing left in it that needs escaping.
 */
function buildReplyLink(name: string, email: string, reference: string): string {
  const firstName = name.trim().split(/\s+/)[0] ?? name
  const subject = `Re: your enquiry — ${reference}`
  const body = `Dear ${firstName},\n\nThank you for your message.\n\n`

  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function formatDateTime(value: Date): string {
  // Explicit UTC. The client works across time zones and a deployment renders
  // on whichever region served the request — a bare local format would show
  // two different times for the same enquiry depending on where it rendered.
  return `${formatDate(value)}, ${String(value.getUTCHours()).padStart(2, '0')}:${String(
    value.getUTCMinutes(),
  ).padStart(2, '0')} UTC`
}

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10)
}

function typeLabel(type: string): string {
  const labels: Record<string, string> = {
    CONSULTING: 'Consulting',
    DELIVERY: 'Project delivery',
    SPEAKING: 'Speaking',
    MEDIA: 'Media',
    OTHER: 'Other',
  }
  return labels[type] ?? type
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    NEW: 'Unread',
    READ: 'Read',
    RESPONDED: 'Responded',
    ARCHIVED: 'Archived',
    SPAM: 'Suspected spam',
  }
  return labels[status] ?? status
}
