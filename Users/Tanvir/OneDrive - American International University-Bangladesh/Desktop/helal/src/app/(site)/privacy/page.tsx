import type { Metadata } from 'next'

import { buildMetadata } from '@/features/seo/metadata'
import { LegalClauses, type LegalClause } from '@/features/site/components/LegalClauses'

import '../legal.css'

/**
 * PRIVACY.
 *
 * EVERY CLAIM BELOW IS GUARANTEED BY AN ARCHITECTURAL DECISION, not by a
 * policy sentence — self-hosted fonts, no third-party map tiles, no
 * advertising or social pixels, no session recording, hashed IP addresses,
 * a 24-month retention purge that actually runs.
 *
 * That is the only honest way to publish a privacy page: the architecture came
 * first, and this page describes it rather than promising it.
 *
 * ⚠ REQUIRES REVIEW BY A QUALIFIED BANGLADESHI LEGAL PROFESSIONAL. This is
 * structure and design; it makes no claim of legal sufficiency.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Privacy',
  description:
    'How this site handles data. No advertising trackers, no session recording, no third-party fonts or map tiles. Enquiries are deleted after twenty-four months.',
  path: '/privacy',
})

const CLAUSES: LegalClause[] = [
  {
    number: '01',
    title: 'Information collected',
    body: 'This site collects only the information you type into the enquiry form: your name, organisation, role, email address, an optional phone number, and your message. No account is required and none can be created.',
    plain: 'Only what you type into the enquiry form.',
  },
  {
    number: '02',
    title: 'How it is used',
    body: 'Enquiry details are used solely to respond to your enquiry. They are not shared with third parties, sold, or used for marketing.',
    plain: 'To reply to you. Nothing else.',
  },
  {
    number: '03',
    title: 'Analytics',
    body: 'Visits are measured with a privacy-respecting analytics service that sets no cookies and does not track individuals across sites. No advertising or social-network pixels are present, and no session recording takes place.',
    plain: 'No advertising trackers. No session recording. No analytics cookies.',
  },
  {
    number: '04',
    title: 'Third parties',
    body: 'Fonts are served from this site rather than from a font network. Maps are drawn locally rather than embedded from a tile provider. Video, where present, loads only after you choose to play it.',
    plain: 'Almost nothing on this page loads from anyone else.',
  },
  {
    number: '05',
    title: 'Retention',
    body: 'Enquiries are retained for twenty-four months and then deleted automatically. IP addresses are stored only as a salted hash — sufficient to investigate abuse, insufficient to identify or track you.',
    plain: 'Enquiries deleted after two years. Your IP address is never stored in readable form.',
  },
  {
    number: '06',
    title: 'Your rights',
    body: 'You may request a copy of the information held about you, ask for it to be corrected, or ask for it to be deleted before the retention period ends.',
    plain: 'Ask, and it will be sent, corrected or deleted.',
  },
  {
    number: '07',
    title: 'Contact',
    body: 'Requests relating to this policy can be sent through the contact page.',
    plain: 'Use the contact page.',
  },
]

export default function PrivacyPage() {
  return (
    <>
      <section className="band" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">Privacy</p>
          <h1 className="display-1">How this site handles data.</h1>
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
