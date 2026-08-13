import type { Metadata } from 'next'

import { EnquiryForm } from '@/features/enquiry/components/EnquiryForm'
import { buildGraph, faqNode, serialiseForScript } from '@/features/seo/structured-data'
import { buildMetadata } from '@/features/seo/metadata'
import { IDENTITY } from '@/lib/identity'

import './contact.css'

/**
 * CONTACT — "The Enquiry Desk".
 *
 * The site's single conversion point. Every other page routes here.
 *
 * ── WHAT IS DELIBERATELY ABSENT ──────────────────────────────────────────
 * No embedded map, and no third-party scheduler iframe. Both would load a
 * third-party origin on a page read by defence-adjacent officials — the
 * privacy posture is architectural, and it is what makes the Privacy page's
 * claims true rather than aspirational.
 *
 * No street address. The résumé's is residential; publishing a home address is
 * a personal-security matter, not a branding decision. City only, until a
 * professional address exists. (P2 §13.6)
 *
 * ⚠ THE EMAIL AND PHONE BELOW ARE PLACEHOLDERS. The résumé lists a personal
 * Gmail; publishing it at executive level is flagged as blocking. A
 * custom-domain address is required before launch.
 */

const RESPONSE_WINDOW = 'two business days'

const FAQ = [
  {
    question: 'What kinds of engagement do you take on?',
    answer:
      'Owner-side project direction, advisory on feasibility and delivery governance, and speaking on sustainable construction and leadership.',
  },
  {
    question: 'Do you work outside Dhaka?',
    answer:
      'Yes. Delivered projects span eleven districts, including Chattogram, Sylhet, Cox’s Bazar, Barishal, Patuakhali, Jashore and Nilphamari.',
  },
  {
    question: 'Can you advise without taking on full project management?',
    answer:
      'Yes. Advisory engagements are scoped separately from delivery, and are often the more useful arrangement early in a programme.',
  },
  {
    question: 'What information helps a first conversation?',
    answer:
      'The location, the approximate scale, the stage you have reached, and what is currently uncertain. Nothing formal is needed.',
  },
  {
    question: 'How do you handle confidentiality?',
    answer:
      'Project details are published only with written permission from the client. Several delivered projects appear on this site as text alone for that reason, and enquiries are never shared.',
  },
] as const

import { getSettings } from '@/server/repositories/setting.repository'

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description: `Enquiries about consulting, project delivery and speaking. ${IDENTITY.locality}, ${IDENTITY.country}. Typical response within ${RESPONSE_WINDOW}.`,
  path: '/contact',
})

interface ContactPageProps {
  searchParams: Promise<{ type?: string; project?: string }>
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const settings = await getSettings()

  /*
   * Read once, with a fallback each.
   *
   * `getSettings` guarantees every declared key, but its return type is a
   * `Record<string, string>` and cannot say so — `noUncheckedIndexedAccess`
   * is right to insist. Naming them here also keeps the JSX readable.
   */
  const contactEmail = settings['contact.email'] ?? ''
  const contactPhone = settings['contact.phone'] ?? ''
  const contactHours = settings['contact.hours'] ?? ''

  const params = await searchParams

  // FAQPage markup is the highest-ROI structured data on the site: genuinely
  // eligible for rich results, and the questions are exactly what a
  // procurement officer searches for.
  const graph = buildGraph([faqNode([...FAQ])])

  return (
    <>
      {/* eslint-disable-next-line react/no-danger -- escaped JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseForScript(graph) }} />

      <section className="band contact-header" data-register="record">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Contact</p>
          <h1 className="display-1">Let&rsquo;s discuss the project.</h1>

          {/*
            The response commitment appears BEFORE any field. It removes the
            "will this reach anyone?" hesitation, which is the last friction
            before conversion — and it is only published because it is meant.
          */}
          <p className="body-lead contact-promise">
            Typical response within {RESPONSE_WINDOW}.
          </p>
        </div>
      </section>

      <section className="band" data-register="view">
        <div className="container container-wide contact-layout">
          <div className="contact-form-column">
            <h2 className="visually-hidden">Send an enquiry</h2>
            <EnquiryForm
              {...(params.type === undefined ? {} : { defaultType: params.type })}
              {...(params.project === undefined ? {} : { sourceProject: params.project })}
              responseWindow={RESPONSE_WINDOW}
            />
          </div>

          {/*
            Direct channels stay visible alongside the form. Some visitors will
            never fill a form, and forcing them to is a conversion loss — on
            mobile these move ABOVE the form so the phone number is reachable
            without scrolling past it.
          */}
          <aside className="contact-direct" aria-labelledby="direct-heading">
            <h2 id="direct-heading" className="eyebrow">
              Direct
            </h2>

            <dl className="contact-channels">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                </dd>
              </div>

              {/* Omitted entirely when unset, rather than rendered as an empty
                  row. A labelled blank reads as a broken page; an absent
                  channel reads as a channel he does not offer. */}
              {contactPhone !== '' && (
                <div>
                  <dt>Telephone</dt>
                  <dd>
                    <a href={`tel:${contactPhone.replace(/\s/g, '')}`}>{contactPhone}</a>
                  </dd>
                </div>
              )}

              <div>
                <dt>Office hours</dt>
                <dd className="data">{contactHours}</dd>
              </div>

              <div>
                <dt>Based in</dt>
                <dd>
                  {IDENTITY.locality}, {IDENTITY.country}
                </dd>
              </div>

              <div>
                <dt>Professional</dt>
                <dd>
                  <a href={IDENTITY.sameAs[0]} rel="noopener noreferrer me" target="_blank">
                    LinkedIn
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section className="band band-raised band-ruled" data-register="view" aria-labelledby="faq-heading">
        <div className="container container-text">
          <p className="section-marker">§ 02 — Common questions</p>
          <h2 id="faq-heading" className="display-2">
            Common questions
          </h2>

          <div className="faq">
            {FAQ.map((entry) => (
              // Native disclosure — keyboard-operable, screen-reader-correct
              // and zero JavaScript. A hand-rolled accordion here would be
              // more code and worse behaviour.
              <details key={entry.question} className="faq-item">
                <summary className="heading-5">{entry.question}</summary>
                <p className="body-large faq-answer">{entry.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
