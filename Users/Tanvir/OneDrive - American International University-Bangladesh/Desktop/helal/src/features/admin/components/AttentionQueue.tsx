import Link from 'next/link'

import type { AttentionItem, AttentionSummary } from '@/server/repositories/attention.repository'

/**
 * The dashboard's "needs attention" list.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THIS COMPONENT'S JOB IS TONE.
 *
 * Every item here corresponds to a database constraint that would otherwise
 * reject the editor's work at the moment they clicked Publish. Same rules,
 * different timing — and the difference between "a task list" and "a wall of
 * errors" is entirely in how it is written and presented.
 *
 * Phase 4 named "the client never uses the CMS" as the highest-probability
 * failure of this whole project. A screen that greets a busy executive with
 * red warning triangles every morning is a screen he stops opening.
 * ══════════════════════════════════════════════════════════════════════════
 */

export interface AttentionQueueProps {
  summary: AttentionSummary
}

export function AttentionQueue({ summary }: AttentionQueueProps) {
  const { blocking, advisory, counts } = summary

  if (counts.blocking === 0 && counts.advisory === 0) {
    return (
      <section aria-labelledby="attention-heading" className="attention">
        <h2 id="attention-heading">Nothing needs attention</h2>
        <p>Everything is either published or ready to publish.</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="attention-heading" className="attention">
      <h2 id="attention-heading">Needs attention</h2>

      {counts.blocking > 0 && (
        <>
          <h3 id="attention-blocking">
            Before publishing{' '}
            <span className="attention-count">
              ({counts.blocking} item{counts.blocking === 1 ? '' : 's'})
            </span>
          </h3>
          <p className="attention-intro">
            These need something before they can go live. Nothing is wrong — each one is a step that
            hasn&rsquo;t happened yet.
          </p>
          <AttentionList items={blocking} labelledBy="attention-blocking" />
        </>
      )}

      {counts.advisory > 0 && (
        <>
          <h3 id="attention-advisory">
            Worth a look{' '}
            <span className="attention-count">
              ({counts.advisory} item{counts.advisory === 1 ? '' : 's'})
            </span>
          </h3>
          <AttentionList items={advisory} labelledBy="attention-advisory" />
        </>
      )}
    </section>
  )
}

function AttentionList({ items, labelledBy }: { items: AttentionItem[]; labelledBy: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="attention-list">
      {items.map((item) => (
        <li key={item.id} className="attention-item">
          {/*
            Severity is carried by the heading it sits under and by the word
            in `data-severity`, never by colour alone. Styling may tint these
            rows; the meaning does not depend on it. (WCAG 1.4.1)
          */}
          <span className="visually-hidden" data-severity={item.severity}>
            {item.severity === 'blocking' ? 'Needed before publishing: ' : 'Suggestion: '}
          </span>

          <Link href={item.href} className="attention-link">
            {item.title}
          </Link>

          <span className="attention-type"> · {item.entityType}</span>

          {/* The reason is plain language written for the client — no
              constraint names, no field names, and every message names the
              resolution rather than only the problem. */}
          <p className="attention-reason">{item.reason}</p>
        </li>
      ))}
    </ul>
  )
}
