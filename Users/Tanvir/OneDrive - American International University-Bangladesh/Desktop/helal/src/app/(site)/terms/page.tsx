import type { Metadata } from 'next'

import { buildMetadata } from '@/features/seo/metadata'
import { LegalClauses, type LegalClause } from '@/features/site/components/LegalClauses'
import { IDENTITY } from '@/lib/identity'

import '../legal.css'

/**
 * TERMS.
 *
 * Clause 02 is the one that matters. Project photographs, drawings and
 * technical documents are frequently owned by the CLIENT rather than by him,
 * and saying so plainly is both accurate and another signal that client
 * relationships are respected — the same trust mechanism as the restriction
 * notices on the project sheets.
 *
 * ⚠ REQUIRES REVIEW BY A QUALIFIED BANGLADESHI LEGAL PROFESSIONAL.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Terms',
  description: 'Terms of use for this site, including intellectual property in project imagery.',
  path: '/terms',
})

const CLAUSES: LegalClause[] = [
  {
    number: '01',
    title: 'Scope',
    body: `This site presents professional information about the work and experience of ${IDENTITY.name}. It is informational and does not constitute an offer, a proposal, or professional advice.`,
    plain: 'Information, not a contract.',
  },
  {
    number: '02',
    title: 'Intellectual property',
    body: 'Text and design on this site belong to their author. Photographs, drawings and technical documents relating to delivered projects are frequently the property of the client organisation and appear here only where written permission has been granted. Several projects are published as text alone for that reason.',
    plain: 'Project imagery often belongs to the client, and appears only with their written permission.',
  },
  {
    number: '03',
    title: 'Accuracy',
    body: 'Project information is drawn from professional records and presented without embellishment. Where a figure could not be verified it has been omitted rather than estimated. If you believe something here is inaccurate, please say so through the contact page.',
    plain: 'Nothing here is estimated. If something is wrong, tell us and it will be corrected.',
  },
  {
    number: '04',
    title: 'External links',
    body: 'Links to third-party sites are provided for reference. No responsibility is taken for their content or availability.',
    plain: 'Other sites are not ours.',
  },
  {
    number: '05',
    title: 'Governing law',
    body: 'These terms are governed by the laws of Bangladesh.',
    plain: 'Bangladeshi law applies.',
  },
]

export default function TermsPage() {
  return (
    <>
      <section className="band" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">Terms</p>
          <h1 className="display-1">Terms of use</h1>
          <p className="caption legal-updated">Last updated 6 August 2026</p>
        </div>
      </section>

      <section className="band" data-register="view">
        <div className="container container-wide">
          <LegalClauses clauses={CLAUSES} />
        </div>
      </section>
    </>
  )
}
