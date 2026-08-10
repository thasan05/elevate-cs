import type { Metadata } from 'next'

import { buildMetadata } from '@/features/seo/metadata'
import { listCredentials } from '@/server/repositories/credential.repository'

/**
 * CREDENTIALS — "The Register".
 *
 * Absorbs what Phase 3 called "Awards". No awards exist in the provided
 * documents, and a dedicated Awards page with nothing on it damages
 * credibility more than its absence. The Recognition block below activates the
 * moment a single award exists — the section is designed, just not shown.
 *
 * A deliberately SHORT visit. Procurement lands here from search or the
 * footer, verifies in about twenty seconds, and leaves. No attempt is made to
 * extend it.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Credentials',
  description:
    'BSc Civil Engineering (BUET), Executive MBA (North South University), PMP (Project Management Institute), and memberships of PMI Bangladesh, IEB and Leaders Forum Bangladesh.',
  path: '/credentials',
})

export default async function CredentialsPage() {
  const credentials = await listCredentials()

  const groups = [
    { kind: 'EDUCATION', title: 'Education' },
    { kind: 'CERTIFICATION', title: 'Certification' },
    { kind: 'MEMBERSHIP', title: 'Professional memberships' },
  ] as const

  return (
    <>
      <section className="band" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Credentials</p>
          <h1 className="display-1">Verifiable record</h1>
        </div>
      </section>

      {groups.map((group) => {
        const rows = credentials.filter((credential) => credential.kind === group.kind)
        if (rows.length === 0) return null

        return (
          <section
            key={group.kind}
            className="band band-ruled"
            data-register="view"
            aria-labelledby={`group-${group.kind}`}
          >
            <div className="container container-wide">
              <h2 id={`group-${group.kind}`} className="display-3">
                {group.title}
              </h2>

              <dl className="fact-table">
                {rows.map((credential) => (
                  <div key={credential.id}>
                    <dt>
                      {credential.yearStart === null
                        ? '—'
                        : credential.yearEnd === null
                          ? String(credential.yearStart)
                          : `${String(credential.yearStart)}–${String(credential.yearEnd)}`}
                    </dt>
                    <dd>
                      <strong>{credential.title}</strong>
                      <br />
                      {credential.institution}
                      {/*
                        An in-progress credential says so. The résumé lists the
                        PMP as "(2026)"; if it is not yet held it must not read
                        as held. A single overstated credential, checked during
                        procurement due diligence, invalidates everything else.
                      */}
                      {credential.isInProgress && (
                        <span className="caption"> · in progress</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )
      })}
    </>
  )
}
