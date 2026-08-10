import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'
import { IDENTITY } from '@/lib/identity'

import './about.css'

/**
 * ABOUT — "The Long Read".
 *
 * The site's most View-dominant page: editorial, chaptered, mostly type. It is
 * deliberately the QUIETEST page here, and that quiet is only affordable
 * because Work and Career carry the evidence.
 *
 * ── THE MARGINALIA SYSTEM IS THIS PAGE'S SIGNATURE ───────────────────────
 * Dates, place names and project references sit at the baseline of the
 * paragraph they annotate — the drawing-sheet title block applied to prose.
 *
 * It does two jobs at once: it gives a text-only page visual rhythm without
 * imagery, which is exactly what the launch state requires since no
 * photography exists; and it carries the factual skeleton for the majority of
 * visitors who will scan rather than read all five chapters.
 *
 * ⚠ EVERY CHAPTER BODY REQUIRES A CLIENT INTERVIEW. The structure is final and
 * the marginalia are résumé-derived; the prose is not written. Restrained
 * design amplifies good writing and exposes bad — this page cannot be reviewed
 * with placeholder text standing in for the real thing.
 */

export const metadata: Metadata = buildMetadata({
  title: 'About',
  description: `${IDENTITY.name} — an engineer who became an operator without stopping being an engineer. BUET 2008, Executive MBA 2024, seventeen years in construction and real estate.`,
  path: '/about',
  type: 'profile',
})

interface Chapter {
  number: string
  title: string
  /** [PLACEHOLDER — interview] */
  body: string
  /** Résumé-traceable. */
  margin: string[]
}

const CHAPTERS: Chapter[] = [
  {
    number: '01',
    title: 'Formation',
    body: '[PLACEHOLDER — interview] BUET, and the first sites. What the classroom does not teach.',
    margin: ['2003–2008', 'BUET', 'Civil engineering'],
  },
  {
    number: '02',
    title: 'The trade',
    body: '[PLACEHOLDER — interview] Learning to build — Apan Builders, then VOLUMEZERO.',
    margin: ['2009–2016', 'Baridhara', 'Gulshan Avenue', '18 storeys, LEED'],
  },
  {
    number: '03',
    title: 'Learning to operate',
    body: '[PLACEHOLDER — interview] The COO transition at AWR, and the Executive MBA taken alongside it.',
    margin: ['2016–2024', 'AWR Developments', 'EMBA, North South'],
  },
  {
    number: '04',
    title: 'What I believe',
    body: '[PLACEHOLDER — interview] Sustainable construction, servant leadership, and what he holds himself to.',
    margin: ['Rangs Properties', '2024–2025'],
  },
  {
    number: '05',
    title: 'What comes next',
    body: '[PLACEHOLDER — interview]',
    margin: ['2025–', 'Edison Real Estate', 'Verona Condominium'],
  },
]

export default function AboutPage() {
  return (
    <>
      {/* Chapter opener: near-empty by design. The pause is what makes the
          next section feel consequential. */}
      <section className="band band-chapter about-opener field-drawing" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">§ 00 — About</p>
          <h1 className="display-1 about-title">
            {/* [PLACEHOLDER — interview] */}
            I build things that have to last.
          </h1>
        </div>
      </section>

      <article className="band" data-register="view">
        <div className="container container-wide">
          {CHAPTERS.map((chapter) => (
            <section
              key={chapter.number}
              className="sheet about-chapter"
              aria-labelledby={`chapter-${chapter.number}`}
              data-reveal
            >
              <div className="sheet-content">
                <p className="eyebrow">Chapter {chapter.number}</p>
                <h2 id={`chapter-${chapter.number}`} className="display-2 about-chapter-title">
                  {chapter.title}
                </h2>

                {/*
                  NO reveal animation on the prose itself. Text that fades in as
                  you scroll breaks find-in-page and reading flow, and is the
                  most common way editorial pages become unreadable.
                */}
                <div className="prose body-large about-body">
                  <p>{chapter.body}</p>
                </div>
              </div>

              {/* Rendered after its chapter in the DOM so screen-reader order
                  stays coherent, even though it sits alongside on wide
                  viewports. */}
              <aside className="sheet-margin about-margin" aria-label={`${chapter.title} — at a glance`}>
                <ul>
                  {chapter.margin.map((note) => (
                    <li key={note} className="margin-note">
                      {note}
                    </li>
                  ))}
                </ul>
              </aside>
            </section>
          ))}
        </div>
      </article>

      <section className="band band-raised band-ruled" data-register="view">
        <div className="container container-wide about-next">
          <Link href="/career" className="link-forward">
            Career in detail
          </Link>
          <Link href="/leadership" className="link-forward">
            Leadership in practice
          </Link>
          <Link href="/contact" className="link-forward">
            Get in touch
          </Link>
        </div>
      </section>
    </>
  )
}
