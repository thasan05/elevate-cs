import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'
import { listCapabilitiesWithEvidence } from '@/server/repositories/capability.repository'

import './expertise.css'

/**
 * EXPERTISE — "The Capability Matrix".
 *
 * ── WHY THERE ARE NO PROGRESS BARS ───────────────────────────────────────
 * A bar reading "Procurement — 85%" is self-graded, unverifiable and
 * meaningless (85% of what?), and it invites the exact doubt this site exists
 * to remove. Worse, it makes an executive look like a junior portfolio.
 *
 * The replacement is evidence. Ten capabilities, each showing the PROJECTS
 * that demonstrate it. The visitor is never told how good he is — they are
 * shown where he did it. Unfalsifiable, verifiable, and structurally
 * impossible for a competitor to copy unless they also have thirty-two named
 * projects.
 *
 * Counts are `COUNT(*)` over the evidence join, filtered by the same
 * visibility rules as the project pages. No stored counter, so no
 * cache-invalidation bug and no way for the number to diverge from the
 * projects a visitor can actually click through to. THE HONESTY OF THIS PAGE
 * IS A PROPERTY OF THE QUERY.
 *
 * Sparse cells are shown, not hidden. A matrix with no gaps looks fabricated;
 * visible gaps are what make the dense cells believable.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Expertise',
  description:
    'Construction management, infrastructure delivery, project management, procurement, planning, budget control and operations leadership — each evidenced by delivered projects.',
  path: '/expertise',
})

export default async function ExpertisePage() {
  const capabilities = await listCapabilitiesWithEvidence()

  // Ordered by depth, so the page opens on strength rather than alphabetically.
  const ordered = [...capabilities].sort((a, b) => b.projects.length - a.projects.length)

  return (
    <>
      <section className="band expertise-header" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Expertise</p>
          <h1 className="display-1">Ten capabilities. Every one evidenced.</h1>
          <p className="body-lead expertise-lead">
            Each capability below lists the delivered projects that demonstrate it. No
            self-assessment, no scores — the projects are the claim.
          </p>
        </div>
      </section>

      <section className="band" data-register="view" aria-labelledby="matrix-heading">
        <div className="container container-wide">
          <h2 id="matrix-heading" className="visually-hidden">
            Capabilities and their evidence
          </h2>

          <ol className="capability-list">
            {ordered.map((capability) => (
              <li key={capability.id} className="capability" data-reveal>
                <div className="capability-head">
                  <h3 className="display-3">{capability.name}</h3>
                  {/*
                    The live count. `Operations leadership <2>` is a small
                    number and that is FINE — it refers to two COO roles, which
                    the visitor understands as significant. Honest numbers,
                    honestly presented, read as confidence.
                  */}
                  <p className="data capability-count">
                    <span aria-hidden="true">{capability.projects.length}</span>
                    <span className="visually-hidden">
                      {capability.projects.length} project
                      {capability.projects.length === 1 ? '' : 's'}
                    </span>
                  </p>
                </div>

                {capability.methodBody !== null && (
                  <p className="body-large capability-method">{renderText(capability.methodBody)}</p>
                )}

                {capability.projects.length === 0 ? (
                  <p className="caption capability-empty">
                    Evidence for this capability is awaiting client permission to publish.
                  </p>
                ) : (
                  <>
                    <p className="eyebrow capability-evidence-label">Proven on</p>
                    <ul className="capability-evidence">
                      {capability.projects.map((project) => (
                        <li key={project.id}>
                          <Link href={`/work/${project.slug}`}>
                            <span>{project.name}</span>
                            <span className="data capability-evidence-meta">
                              {project.clientOrg.shortName ?? project.clientOrg.name}
                              {project.yearStart !== null && ` · ${String(project.yearStart)}`}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <Link
                  href={`/contact?type=CONSULTING&capability=${capability.slug}`}
                  className="link-forward"
                >
                  Discuss this capability
                  <span className="visually-hidden"> — {capability.name}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

/** Placeholder body renderer — see the project sheet. Never injects markup. */
function renderText(body: unknown): string {
  if (typeof body === 'string') return body
  if (body !== null && typeof body === 'object' && 'text' in body) {
    // `'text' in body` already narrows the property to `unknown`, so no
    // assertion is needed — the compiler knows more than the original cast
    // claimed.
    const { text } = body
    if (typeof text === 'string') return text
  }
  return ''
}
