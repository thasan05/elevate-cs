import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { buildMetadata, summarise } from '@/features/seo/metadata'
import {
  breadcrumbNode,
  buildGraph,
  projectNode,
  serialiseForScript,
} from '@/features/seo/structured-data'
import { NotFoundError } from '@/lib/errors'
import {
  getProjectBySlug,
  listPublishedProjectSlugs,
  listRelatedProjects,
} from '@/server/repositories/project.repository'

import './sheet.css'

/**
 * PROJECT SHEET — the site's centrepiece.
 *
 * ── THE CONCEPT: A PROJECT PAGE IS A DRAWING SET ─────────────────────────
 * Not a case-study scroll. A numbered set of sheets with a persistent index in
 * the right margin: A-01 Facts, A-02 The Brief, A-03 The Constraint,
 * A-04 The Delivery, A-05 The Set.
 *
 * This is the fair-face concept at its fullest expression, and it costs
 * nothing but discipline.
 *
 * A-03 THE CONSTRAINT is the differentiator. Anyone can list buildings.
 * Describing the specific difficulty — an occupied cantonment with live
 * security protocols, a monsoon window that dictated the pour sequence, a
 * vertical extension over a functioning hospital ward — is what proves
 * competence to a peer, and it is why a procurement officer will believe the
 * rest of the page.
 *
 * ⚠ NARRATIVE COPY REQUIRES CLIENT INTERVIEW. The sheet is complete without
 * it: A-01 alone is an honest record entry, and a record entry that does not
 * pretend to be a case study reads better than a half-written one.
 */

export const dynamicParams = true

/**
 * Pre-renders every published project at build time.
 *
 * Each sheet is then an edge-cache hit rather than a function invocation —
 * which is what makes the LCP budget achievable, and what lets the site absorb
 * a press-coverage spike at no cost.
 */
export async function generateStaticParams() {
  const projects = await listPublishedProjectSlugs()
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  try {
    const project = await getProjectBySlug(slug)

    return buildMetadata({
      // Client and location in the title, not just the project name. A
      // procurement officer searches for the installation, not the slug.
      title: `${project.name}, ${project.district.name} — ${project.clientOrg.name}`,
      description:
        project.scopeSummary === null
          ? `${project.name}, delivered for ${project.clientOrg.name} in ${project.district.name}, Bangladesh.`
          : summarise(project.scopeSummary),
      path: `/work/${project.slug}`,
      type: 'article',
      modifiedTime: project.updatedAt,
    })
  } catch {
    return buildMetadata({
      title: 'Project not found',
      description: 'This project could not be found.',
      path: `/work/${slug}`,
      noindex: true,
    })
  }
}

const SHEETS = [
  { id: 'a-01', code: 'A-01', label: 'Facts' },
  { id: 'a-02', code: 'A-02', label: 'The brief' },
  { id: 'a-03', code: 'A-03', label: 'The constraint' },
  { id: 'a-04', code: 'A-04', label: 'The delivery' },
] as const

export default async function ProjectSheetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  let project
  try {
    project = await getProjectBySlug(slug)
  } catch (error) {
    if (error instanceof NotFoundError) notFound()
    throw error
  }

  const related = await listRelatedProjects(project.id, project.sectorId, project.clientOrgId)

  // Imagery is stripped by the repository when permission is absent, so its
  // emptiness here is already the authoritative answer — the page never
  // re-derives the decision.
  const imageryWithheld = project.media.length === 0 && project.heroMedia === null

  const graph = buildGraph([
    projectNode({
      slug: project.slug,
      name: project.name,
      scopeSummary: project.scopeSummary,
      locationDetail: project.locationDetail,
      yearStart: project.yearStart,
      yearEnd: project.yearEnd,
      clientName: project.clientOrg.name,
      districtName: project.district.name,
      updatedAt: project.updatedAt,
    }),
    breadcrumbNode([
      { name: 'Work', path: '/work' },
      { name: project.sector.name, path: `/work?sector=${project.sector.slug}` },
      { name: project.name, path: `/work/${project.slug}` },
    ]),
  ])

  return (
    <>
      {/* eslint-disable-next-line react/no-danger -- escaped JSON-LD; see page.tsx */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiseForScript(graph) }} />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="sheet-hero field-drawing" data-register="record">
        <div className="container container-wide">
          <nav aria-label="Breadcrumb" className="sheet-breadcrumb">
            <Link href="/work">Work</Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/work?sector=${project.sector.slug}`}>{project.sector.name}</Link>
          </nav>

          <p className="eyebrow sheet-client">
            {project.clientOrg.name}
            {project.yearStart !== null && <> · {project.yearStart}</>}
          </p>

          <h1 className="display-1 sheet-title">{project.name}</h1>

          {project.locationDetail !== null && (
            <p className="body-lead sheet-location">{project.locationDetail}</p>
          )}
        </div>
      </section>

      {/* ── Sheets ───────────────────────────────────────────────────────── */}
      <div className="band" data-register="view">
        <div className="container container-wide sheet-layout">
          <div className="sheet-body">
            {/* A-01 — FACTS. Always present. This alone is a complete, honest
                record entry. */}
            <section id="a-01" aria-labelledby="a-01-heading" className="sheet-section">
              <p className="section-marker">A-01</p>
              <h2 id="a-01-heading" className="display-3">
                Facts
              </h2>

              <dl className="fact-table">
                <div>
                  <dt>Client</dt>
                  <dd>{project.clientOrg.name}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{project.locationDetail ?? project.district.name}</dd>
                </div>
                <div>
                  <dt>Sector</dt>
                  <dd>{project.sector.name}</dd>
                </div>
                {project.scopeSummary !== null && (
                  <div>
                    <dt>Scope</dt>
                    <dd>{project.scopeSummary}</dd>
                  </div>
                )}
                {project.roleHeld !== null && (
                  <div>
                    <dt>Role</dt>
                    <dd>{project.roleHeld}</dd>
                  </div>
                )}
                {project.careerRole !== null && (
                  <div>
                    <dt>Delivered with</dt>
                    <dd>{project.careerRole.organisation.name}</dd>
                  </div>
                )}
                {project.yearStart !== null && (
                  <div>
                    <dt>Period</dt>
                    <dd className="data">
                      {project.yearStart}
                      {project.yearEnd !== null && ` – ${String(project.yearEnd)}`}
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Status</dt>
                  <dd>Delivered</dd>
                </div>
              </dl>
            </section>

            {/* Narrative sheets render only when written. An empty heading
                would advertise the gap rather than close it. */}
            {project.briefBody !== null && (
              <section id="a-02" aria-labelledby="a-02-heading" className="sheet-section">
                <p className="section-marker">A-02</p>
                <h2 id="a-02-heading" className="display-3">
                  The brief
                </h2>
                <div className="prose body-large">
                  <p>{renderBody(project.briefBody)}</p>
                </div>
              </section>
            )}

            {project.constraintBody !== null && (
              <section id="a-03" aria-labelledby="a-03-heading" className="sheet-section sheet-constraint">
                <p className="section-marker">A-03</p>
                <h2 id="a-03-heading" className="display-3">
                  The constraint
                </h2>
                <div className="prose body-large">
                  <p>{renderBody(project.constraintBody)}</p>
                </div>
              </section>
            )}

            {project.deliveryBody !== null && (
              <section id="a-04" aria-labelledby="a-04-heading" className="sheet-section">
                <p className="section-marker">A-04</p>
                <h2 id="a-04-heading" className="display-3">
                  The delivery
                </h2>
                <div className="prose body-large">
                  <p>{renderBody(project.deliveryBody)}</p>
                </div>
              </section>
            )}

            {/* Statistics — every figure carries a source, and `ESTIMATED`
                cannot reach a published project at all (database trigger). */}
            {project.stats.length > 0 && (
              <section aria-labelledby="stats-heading" className="sheet-section">
                <h2 id="stats-heading" className="visually-hidden">
                  Project scale
                </h2>
                <ul className="sheet-stats">
                  {project.stats.map((stat) => (
                    <li key={stat.id}>
                      <p className="figure-l">
                        {stat.value}
                        {stat.unit !== null && <span className="sheet-stat-unit"> {stat.unit}</span>}
                      </p>
                      <hr className="rule-brass" />
                      <p className="eyebrow">{stat.label}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/*
              THE RESTRICTION NOTICE IS A FEATURE, NOT AN APOLOGY.
              Telling a visitor that imagery is withheld under client agreement
              signals respect for confidentiality — which is precisely the
              qualification a defence or government client is assessing.
            */}
            {imageryWithheld && (
              <section aria-labelledby="restricted-heading" className="sheet-section sheet-restricted">
                <p className="section-marker">A-05</p>
                <h2 id="restricted-heading" className="display-3">
                  The set
                </h2>
                <p className="body-large">
                  {project.permissionNote ??
                    'Photography for this project is not published. Imagery of client installations is released only with written permission.'}
                </p>
              </section>
            )}
          </div>

          {/*
            SHEET INDEX — persistent numbered navigation in the right margin.
            Orientation, the drawing-sheet metaphor made functional, and it
            makes a long page feel navigable rather than endless.
          */}
          <nav className="sheet-index" aria-label="Sheet index">
            <p className="eyebrow sheet-index-title">Sheets</p>
            <ol>
              {SHEETS.map((sheet) => {
                const present =
                  sheet.id === 'a-01' ||
                  (sheet.id === 'a-02' && project.briefBody !== null) ||
                  (sheet.id === 'a-03' && project.constraintBody !== null) ||
                  (sheet.id === 'a-04' && project.deliveryBody !== null)

                if (!present) return null

                return (
                  <li key={sheet.id}>
                    <a href={`#${sheet.id}`}>
                      <span className="data">{sheet.code}</span> {sheet.label}
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </div>

      {/* ── Related ──────────────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="band band-raised band-ruled" data-register="view" aria-labelledby="related-heading">
          <div className="container container-wide">
            <p className="section-marker">Related</p>
            <h2 id="related-heading" className="display-3">
              Related work
            </h2>
            <ul className="related-list">
              {related.map((item) => (
                <li key={item.id}>
                  <Link href={`/work/${item.slug}`} className="related-link">
                    <span className="eyebrow">{item.clientOrg.shortName ?? item.clientOrg.name}</span>
                    <span className="heading-4">{item.name}</span>
                    <span className="data">{item.district.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Pre-routes the enquiry with this project as context — a qualified
          enquiry for the client, one fewer decision for the visitor. */}
      <section className="band" data-register="record">
        <div className="container container-text sheet-cta">
          <h2 className="display-3">Discuss a project like this</h2>
          <Link
            href={`/contact?type=DELIVERY&project=${project.slug}`}
            className="button button-primary"
          >
            Enquire about similar delivery
          </Link>
        </div>
      </section>
    </>
  )
}

/**
 * Placeholder rich-text renderer.
 *
 * Bodies are stored as Lexical JSON, never HTML — portable across renderers,
 * immune to stored XSS by construction, and it survives a front-end rewrite.
 * The typed node serializer lands with the editor; until then this extracts
 * plain text and NEVER injects markup.
 */
function renderBody(body: unknown): string {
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
