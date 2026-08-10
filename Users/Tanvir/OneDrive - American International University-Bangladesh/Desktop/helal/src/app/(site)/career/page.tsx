import type { Metadata } from 'next'
import Link from 'next/link'

import { buildGraph, occupationNodes, personNode, serialiseForScript } from '@/features/seo/structured-data'
import { buildMetadata } from '@/features/seo/metadata'
import { listCareerRoles } from '@/server/repositories/career.repository'
import { listCredentials } from '@/server/repositories/credential.repository'

import './career.css'

/**
 * CAREER — "The Ascent".
 *
 * ── THE PAGE'S ONE IDEA: TENURE IS ENCODED AS PHYSICAL LENGTH ────────────
 * Each role's block height is proportional to its duration. Eight years at
 * AWR Developments therefore renders as visibly the longest thing on the page
 * — roughly 2.7× the Rangs block.
 *
 * The strongest fact in the résumé becomes the strongest VISUAL fact, and no
 * copywriting is required to make the point. A recruiter scanning for eight
 * seconds sees it before reading a single bullet.
 *
 * That argument is purely visual, so every block ALSO states its duration in
 * words. A screen-reader user must receive the same fact the geometry conveys;
 * without it they get a list of jobs and lose the entire point of the page.
 * (P3 §4K — the page's most important accessibility decision.)
 *
 * The spine is CONTINUOUS from 2008 to today. Continuity is the message; a
 * segmented spine would imply gaps that do not exist.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Career',
  description:
    'Seventeen years from site engineer to owner-side project director. Chief Operating Officer at AWR Developments for eight years, then Rangs Properties, now Edison Real Estate.',
  path: '/career',
})

export default async function CareerPage() {
  const [roles, credentials] = await Promise.all([listCareerRoles(), listCredentials()])

  const education = credentials.filter((credential) => credential.kind === 'EDUCATION')
  const certifications = credentials.filter((credential) => credential.kind === 'CERTIFICATION')
  const memberships = credentials.filter((credential) => credential.kind === 'MEMBERSHIP')

  const graph = buildGraph([
    personNode(),
    ...occupationNodes(
      roles.map((role) => ({
        title: role.title,
        organisationName: role.organisation.name,
        startDate: role.startDate,
        endDate: role.endDate,
      })),
    ),
  ])

  return (
    <>
      {/* eslint-disable-next-line react/no-danger -- escaped JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseForScript(graph) }} />

      <section className="band career-header" data-register="record">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Career</p>
          <h1 className="display-1">Seventeen years, five firms, one line.</h1>

          <ul className="fact-strip">
            <li className="data">2009 – present</li>
            <li className="data">5 firms</li>
            <li className="data">2× Chief Operating Officer</li>
          </ul>
        </div>
      </section>

      <section className="band" data-register="record" aria-labelledby="timeline-heading">
        <div className="container container-wide">
          <h2 id="timeline-heading" className="visually-hidden">
            Career timeline
          </h2>

          {/* Reverse-chronological: a career is read from now backwards. */}
          <ol className="timeline" reversed>
            {roles.map((role) => (
              <li key={role.id} className="timeline-entry" data-reveal>
                {/*
                  The proportional bar. Floored so a short role stays legible,
                  capped so the page stays scrollable — the RATIO is preserved
                  either way, and the ratio is the argument.
                */}
                <span
                  className="timeline-spine"
                  style={{ '--months': role.durationMonths ?? 12 } as React.CSSProperties}
                  aria-hidden="true"
                />

                <div className="timeline-years">
                  <span className="data">
                    {role.startDate.getUTCFullYear()}
                    <br />
                    {role.endDate === null ? 'present' : role.endDate.getUTCFullYear()}
                  </span>
                </div>

                <div className="timeline-content">
                  <h3 className="heading-4">{role.organisation.name}</h3>

                  {/*
                    Concurrent titles stack with a hairline between them. Built
                    specifically for the current General Manager (Construction)
                    AND Project Director situation, which a conventional
                    timeline renders as either a lie or a mess.
                  */}
                  <p className="timeline-title">{role.title}</p>
                  {role.secondaryTitle !== null && (
                    <p className="timeline-title timeline-title-secondary">{role.secondaryTitle}</p>
                  )}

                  {/* The duration in words — the accessible equivalent of the
                      bar height above. */}
                  <p className="caption timeline-duration">{describeDuration(role.durationMonths)}</p>

                  {role.achievements.length > 0 && (
                    <ul className="timeline-achievements">
                      {role.achievements.map((achievement) => (
                        <li key={achievement.id} className="body-small">
                          {achievement.body}
                        </li>
                      ))}
                    </ul>
                  )}

                  {role._count.projects > 0 && (
                    <Link href="/work" className="link-forward timeline-projects">
                      {role._count.projects} project{role._count.projects === 1 ? '' : 's'}
                      <span className="visually-hidden"> delivered at {role.organisation.name}</span>
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/*
        Education and certification run as a PARALLEL track.

        The EMBA (2022–2024) sits inside the AWR COO tenure (2016–2024) — an
        Executive MBA completed while running operations for a 361-person
        developer. That overlap is a genuinely impressive fact and no linear
        list can express it; showing the two tracks side by side is the only
        way it reads.
      */}
      <section className="band band-raised band-ruled" data-register="view" aria-labelledby="education-heading">
        <div className="container container-wide">
          <p className="section-marker">§ 02 — Education &amp; credentials</p>
          <h2 id="education-heading" className="display-2">
            Education and credentials
          </h2>

          <p className="body-large career-note">
            The Executive MBA was completed while serving as Chief Operating Officer.
          </p>

          <div className="credential-columns">
            <div>
              <h3 className="eyebrow">Education</h3>
              <ul className="credential-list">
                {education.map((credential) => (
                  <li key={credential.id}>
                    <span className="data credential-years">{formatYears(credential)}</span>
                    <span className="heading-5">{credential.title}</span>
                    <span className="body-small credential-institution">{credential.institution}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="eyebrow">Certification</h3>
              <ul className="credential-list">
                {certifications.map((credential) => (
                  <li key={credential.id}>
                    <span className="data credential-years">{formatYears(credential)}</span>
                    <span className="heading-5">{credential.title}</span>
                    <span className="body-small credential-institution">
                      {credential.institution}
                      {/*
                        An in-progress credential says so, plainly. A single
                        overstated credential — discovered during procurement
                        due diligence — invalidates every other claim on the
                        site, so the schema forbids an end year here and the
                        page states the status.
                      */}
                      {credential.isInProgress && <> · in progress</>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="eyebrow">Memberships</h3>
              <ul className="credential-list">
                {memberships.map((credential) => (
                  <li key={credential.id}>
                    <span className="heading-5">{credential.institution}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function describeDuration(months: number | null): string {
  if (months === null) return ''
  if (months < 12) return `${String(months)} months`

  const years = Math.floor(months / 12)
  const remainder = months % 12

  if (remainder === 0) return `${String(years)} year${years === 1 ? '' : 's'}`
  return `${String(years)} year${years === 1 ? '' : 's'}, ${String(remainder)} months`
}

function formatYears(credential: { yearStart: number | null; yearEnd: number | null }): string {
  if (credential.yearStart === null) return ''
  if (credential.yearEnd === null) return String(credential.yearStart)
  return `${String(credential.yearStart)}–${String(credential.yearEnd)}`
}
