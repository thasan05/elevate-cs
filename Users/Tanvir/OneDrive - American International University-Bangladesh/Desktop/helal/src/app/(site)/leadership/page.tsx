import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'

import './leadership.css'

/**
 * LEADERSHIP — "The Operating System".
 *
 * ── LEADERSHIP PRESENTED AS A SPECIFICATION DOCUMENT ─────────────────────
 * Numbered clauses, hanging mono numerals, hairline separators. Not a grid of
 * soft-focus values with icons.
 *
 * This is the register where "engineering excellence" and "leadership" become
 * the same gesture, and it is completely unlike how every other executive site
 * presents this content.
 *
 * ── THE EVIDENCE MARGIN IS WHAT SAVES THIS PAGE ──────────────────────────
 * Every claim carries a factual anchor drawn from the résumé.
 * "Stakeholder management" alone is a platitude. "Stakeholder management —
 * landowners, ministries, private firms; VIP site visits; contract
 * negotiation" is a credential.
 *
 * HARD RULE: no domain ships without a résumé-traceable anchor. If no evidence
 * exists, the domain is cut. Eight strong clauses beat ten with two hollow
 * ones — and this is the highest platitude-risk page on any executive site.
 *
 * ⚠ CLAUSE BODIES REQUIRE A CLIENT INTERVIEW. The evidence is résumé-derived
 * and real; the prose is not yet written and must not be invented.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Leadership',
  description:
    'How projects are run: decision-making, governance, stakeholder management, risk and team leadership — each anchored to delivered work.',
  path: '/leadership',
})

import { getPageBlocks } from '@/server/repositories/page-content.repository'

interface Clause {
  title: string
  /** Looked up in `lib/page-blocks.ts`; falls back to the placeholder. */
  blockId: string
  /** Résumé-traceable. Never invented. */
  evidence: string
}

const CLAUSES: Clause[] = [
  {
    title: 'Philosophy',
    blockId: 'philosophy',
    evidence: 'Operations across a 361-person developer, AWR Developments, 2016–2024',
  },
  {
    title: 'Decision-making',
    blockId: 'decision-making',
    evidence: 'Feasibility studies, budgets and forecasts for contract awards and disbursements',
  },
  {
    title: 'Management style',
    blockId: 'management-style',
    evidence: 'Cross-functional operations: supply chain, sales & marketing, land & logistics',
  },
  {
    title: 'Project governance',
    blockId: 'project-governance',
    evidence: 'Progress monitored via detailed schedules; performance reported to senior leadership',
  },
  {
    title: 'Stakeholder management',
    blockId: 'stakeholder-management',
    evidence: 'Landowners, ministries and private firms; VIP site visits; contract negotiation',
  },
  {
    title: 'Risk management',
    blockId: 'risk-management',
    evidence: 'Quality assurance, material testing and safety protocol enforcement on site',
  },
  {
    title: 'Team leadership',
    blockId: 'team-leadership',
    evidence: 'Mentoring project managers, engineers and site staff across five firms',
  },
  {
    title: 'Professional values',
    blockId: 'professional-values',
    evidence: 'Sustainable construction models adopted at Rangs Properties; LEED delivery at VOLUMEZERO',
  },
]

export default async function LeadershipPage() {
  const blocks = await getPageBlocks('leadership')

  return (
    <>
      <section className="band leadership-header field-drawing" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Leadership</p>
          <h1 className="display-1">How I run projects, and why.</h1>
        </div>
      </section>

      <section className="band" data-register="view" aria-labelledby="clauses-heading">
        <div className="container container-wide">
          <h2 id="clauses-heading" className="visually-hidden">
            Operating principles
          </h2>

          <ol className="clause-list">
            {CLAUSES.map((clause, index) => (
              <li key={clause.title} className="clause" data-reveal>
                <p className="clause-number data" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </p>

                <div className="clause-body">
                  {/* The number is in the accessible name too, so a screen
                      reader receives the same clause numbering the layout
                      conveys visually. */}
                  <h3 className="display-3">
                    <span className="visually-hidden">{String(index + 1).padStart(2, '0')} — </span>
                    {clause.title}
                  </h3>
                  <p className="body-large clause-text">{blocks[clause.blockId]}</p>
                </div>

                {/*
                  Placed after the statement in the DOM, rendered beside it on
                  wide viewports and inline below it otherwise — so the reading
                  order stays coherent at every breakpoint.
                */}
                <aside className="clause-evidence">
                  <p className="eyebrow">Evidence</p>
                  <p className="body-small">{clause.evidence}</p>
                </aside>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band band-raised band-ruled" data-register="record">
        <div className="container container-text leadership-cta">
          <h2 className="display-3">Speaking</h2>
          <p className="body-large">
            {/* [PLACEHOLDER] Three named talks — requires client confirmation. */}
            Topics on sustainable construction delivery, servant leadership in high-hierarchy
            industries, and owner-side project governance.
          </p>
          <Link href="/contact?type=SPEAKING" className="button button-primary">
            Invite to speak
          </Link>
        </div>
      </section>
    </>
  )
}
