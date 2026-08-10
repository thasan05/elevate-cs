import type { Metadata } from 'next'
import Link from 'next/link'

import { IDENTITY } from '@/lib/identity'
import { buildMetadata } from '@/features/seo/metadata'
import { buildGraph, personNode, serialiseForScript, websiteNode } from '@/features/seo/structured-data'
import { Statistic } from '@/features/site/components/Statistic'
import { listProjects } from '@/server/repositories/project.repository'
import { listCareerRoles } from '@/server/repositories/career.repository'

import './landing.css'

/**
 * LANDING — a nine-movement argument, not a summary of the site.
 *
 * The controlling insight (P3 §9.1): a government official or board member
 * needs to reach a confidence judgement in under 90 seconds, and needs a
 * shareable artefact to justify that judgement to a committee.
 *
 * Register alternation is R-R-V-R-R-R-V-V-R. No two consecutive movements
 * share a register — the Record earns the View, the View gives the Record
 * meaning. Movement 7 sits AFTER the timeline deliberately: by the time a
 * visitor reads about cyclone shelters they already accept his authority, so
 * the fact lands as character rather than as a claim.
 *
 * ⚠ COPY MARKED `[PLACEHOLDER]` REQUIRES A CLIENT INTERVIEW. It cannot be
 * derived from a résumé and must not be invented. Every FACT on this page is
 * résumé-traceable.
 */

export const metadata: Metadata = buildMetadata({
  title: `${IDENTITY.name} — ${IDENTITY.discipline}, ${IDENTITY.locality}`,
  description:
    'Seventeen years delivering medium to large-scale building and infrastructure projects for the Bangladesh Army, Navy, Border Guard, government ministries and the country’s leading developers.',
  path: '/',
})

export default async function LandingPage() {
  const [projects, roles] = await Promise.all([listProjects(), listCareerRoles()])

  // Six flagships chosen for RANGE, not size (P3 §2E movement 5). Six towers
  // would say less than six sectors.
  const featured = projects.slice(0, 6)
  const timelinePreview = roles.slice(0, 3)

  const graph = buildGraph([personNode(), websiteNode()])

  return (
    <>
      {/*
        The ONE legitimate use of raw injection in this codebase: JSON-LD has
        no React-native representation. The payload is escaped by
        `serialiseForScript`, which is unit-tested against a `</script>`
        breakout carrying an `onerror` handler.
      */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: serialiseForScript(graph) }}
      />

      {/* ═══ 1 — HERO ═══ Record. Composure. No animation on first paint. */}
      <section className="hero field-drawing" data-register="record" aria-labelledby="hero-heading">
        <div className="container container-wide hero-inner">
          <div className="hero-content">
            <p className="eyebrow">{IDENTITY.name}</p>

            <h1 id="hero-heading" className="display-hero hero-headline">
              {/* [PLACEHOLDER] The single most important sentence on the site.
                  Requires a client interview — P2 §14.2 marks it blocking.

                  NO non-breaking spaces. Phase 2 §3.6 asks for one before the
                  final word to prevent a widow — but at 320px that creates an
                  unbreakable 15-character string at 44px and the page scrolls
                  horizontally, which is a WCAG 1.4.10 failure. `text-wrap:
                  balance` on the display classes already handles widows, and
                  handles them at every width. */}
              Seventeen years delivering the buildings the country runs on.
            </h1>

            <p className="body-lead hero-lead">
              Civil engineer and construction executive. Defence, government, commercial and
              residential delivery across eleven districts of Bangladesh.
            </p>

            <div className="hero-actions">
              <Link href="/work" className="button button-primary">
                View selected work
              </Link>
              <Link href="/career" className="button button-secondary">
                Career in detail
              </Link>
            </div>
          </div>

          {/* Dimension-line annotations against a hairline — the drawing-sheet
              title block. NOT interactive: it is annotation, not navigation,
              and resisting the urge to make it clickable is the correct call. */}
          <aside className="hero-data" aria-label="At a glance">
            <dl>
              <div>
                <dt className="eyebrow">Years</dt>
                <dd className="data">17</dd>
              </div>
              <div>
                <dt className="eyebrow">Executive roles</dt>
                <dd className="data">5</dd>
              </div>
              <div>
                <dt className="eyebrow">Projects</dt>
                <dd className="data">30+</dd>
              </div>
              <div>
                <dt className="eyebrow">Districts</dt>
                <dd className="data">11</dd>
              </div>
            </dl>
          </aside>
        </div>

        <p className="hero-scroll eyebrow" aria-hidden="true">
          {/* Static. Not bouncing — a confident presence does not perform. */}
          Scroll
        </p>
      </section>

      {/* ═══ 2 — PROOF ═══ Record, continuous with the hero. */}
      <section className="band proof" data-register="record" aria-labelledby="proof-heading">
        <div className="container container-wide">
          <h2 id="proof-heading" className="visually-hidden">
            Scale of work
          </h2>
          <ul className="statistic-group">
            <li>
              <Statistic value="17" label="Years" qualifier="Since 2009" />
            </li>
            <li>
              <Statistic value="5" label="Executive roles" qualifier="Two as COO" />
            </li>
            <li>
              <Statistic value="30+" label="Projects" qualifier="Delivered" />
            </li>
            <li>
              <Statistic value="11" label="Districts" qualifier="Nationwide" />
            </li>
          </ul>
        </div>
      </section>

      {/* ═══ 3 — POSITION ═══ View. The first time the site speaks in his
          voice, and the contrast against the dark hero is the point. */}
      <section className="band" data-register="view" aria-labelledby="position-heading">
        <div className="container container-wide sheet" data-reveal>
          <div className="sheet-content">
            <h2 id="position-heading" className="display-2">
              {/* [PLACEHOLDER — interview] */}
              I build for clients who cannot afford to be let down.
            </h2>
            <div className="prose body-large position-body">
              <p>
                {/* [PLACEHOLDER — interview] */}
                Placeholder. One paragraph, first person: what he does, for whom, and the standard
                he holds. Restrained design amplifies good writing and exposes bad — this must be
                written before high-fidelity design review, not after.
              </p>
            </div>
          </div>
          <p className="sheet-margin section-marker">§ 02 — Position</p>
        </div>
      </section>

      {/* ═══ 4 — INSTITUTIONS ═══ Record. The moment scepticism resolves. */}
      <section
        className="band band-raised band-ruled"
        data-register="view"
        aria-labelledby="clients-heading"
      >
        <div className="container container-wide" data-reveal>
          <p className="section-marker">§ 03 — Institutions</p>
          <h2 id="clients-heading" className="display-3 institutions-heading">
            Delivered for
          </h2>

          {/*
            TYPOGRAPHIC NAMES, NOT INSIGNIA — the recommended default (P2 §13.3).
            It eliminates all logo-rights risk, avoids recolouring defence
            insignia, and is more elegant than mixed-provenance logo soup. If
            written permission is secured, marks drop into the same grid with
            no layout change.
          */}
          <ul className="institutions">
            {[
              'Bangladesh Army',
              'Bangladesh Navy',
              'Border Guard Bangladesh',
              'BEPZA',
              "Cox's Bazar Development Authority",
              'Ministry of Education',
              'ICT Division',
              'Cadet College Authority',
              'Dhaka City Corporation',
            ].map((name) => (
              <li key={name} className="heading-5">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═══ 5 — SELECTED WORK ═══ Record. */}
      <section className="band" data-register="view" aria-labelledby="work-heading">
        <div className="container container-wide" data-reveal>
          <p className="section-marker">§ 04 — Selected work</p>
          <h2 id="work-heading" className="display-2">
            Selected work
          </h2>

          {featured.length === 0 ? (
            <p className="body-large empty-note">
              Projects are being prepared for publication. Each requires written permission from the
              client before it can appear.
            </p>
          ) : (
            <ul className="project-grid">
              {featured.map((project) => (
                <li key={project.id}>
                  <Link href={`/work/${project.slug}`} className="project-card">
                    {/* NO-ASSET STATE. Zero photography exists, and the design
                        must be complete without it — so the media area is a
                        drawing field carrying the sector, reading as a
                        specification sheet rather than a broken image. */}
                    <span className="project-card-media field-drawing" aria-hidden="true">
                      <span className="eyebrow">{project.sector.name}</span>
                    </span>

                    <span className="eyebrow project-card-client">
                      {project.clientOrg.shortName ?? project.clientOrg.name}
                    </span>
                    <span className="heading-4 project-card-name">{project.name}</span>
                    <span className="data project-card-facts">
                      {[project.district.name, project.yearStart === null ? null : String(project.yearStart)]
                        .filter((part): part is string => part !== null)
                        .join(' · ')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link href="/work" className="link-forward work-all">
            All projects
          </Link>
        </div>
      </section>

      {/* ═══ 6 — CAREER ═══ Record. Tenure encoded as physical length. */}
      <section className="band" data-register="record" aria-labelledby="career-heading">
        <div className="container container-wide" data-reveal>
          <p className="section-marker">§ 05 — Career</p>
          <h2 id="career-heading" className="display-2">
            Seventeen years, five firms, one line.
          </h2>

          <ol className="timeline-preview">
            {timelinePreview.map((role) => (
              <li key={role.id} className="timeline-role">
                {/*
                  Block height is proportional to duration. Eight years at AWR
                  renders as visibly the longest thing here — the strongest fact
                  in the résumé becomes the strongest VISUAL fact, with no
                  copywriting required.

                  The duration is ALSO stated in text, because that argument is
                  otherwise purely visual and a screen-reader user would receive
                  a list of jobs and lose it entirely. (P3 §4K)
                */}
                <span
                  className="timeline-bar"
                  style={{ '--duration': role.durationMonths ?? 12 } as React.CSSProperties}
                  aria-hidden="true"
                />
                <span className="data timeline-years">
                  {role.startDate.getUTCFullYear()}–
                  {role.endDate === null ? 'present' : role.endDate.getUTCFullYear()}
                </span>
                <span className="heading-4">{role.organisation.name}</span>
                <span className="body-small timeline-title">{role.title}</span>
                {role.secondaryTitle !== null && (
                  <span className="body-small timeline-title">{role.secondaryTitle}</span>
                )}
                <span className="caption">
                  {formatDuration(role.durationMonths)}
                </span>
              </li>
            ))}
          </ol>

          <Link href="/career" className="link-forward">
            Full career
          </Link>
        </div>
      </section>

      {/* ═══ 7 — NATION BUILDING ═══ View. The emotional climax.
          Placed after the timeline so the visitor already accepts his
          authority. Maximum whitespace, minimum copy — the project names
          carry it. No adjectives. */}
      <section className="band band-chapter nation" data-register="view" aria-labelledby="nation-heading">
        <div className="container container-text" data-reveal>
          <h2 id="nation-heading" className="display-1">
            Not every project is a tower.
          </h2>
          <p className="body-lead nation-body">
            Cyclone shelters. Five hundred homes for climate-displaced families at Khurushkul. A
            girls&rsquo; high school in Dimla. A hospital extension in Chattogram.
          </p>
        </div>
      </section>

      {/* ═══ 8 — PRINCIPLES ═══ View. Stacked, not a 3-across grid: a grid
          would make them read as feature bullets. */}
      <section className="band" data-register="view" aria-labelledby="principles-heading">
        <div className="container container-wide" data-reveal>
          <p className="section-marker">§ 07 — Operating principles</p>
          <h2 id="principles-heading" className="display-2">
            How I work
          </h2>

          <ol className="principles">
            {[
              'Placeholder principle one. [PLACEHOLDER — interview]',
              'Placeholder principle two. [PLACEHOLDER — interview]',
              'Placeholder principle three. [PLACEHOLDER — interview]',
            ].map((principle, index) => (
              <li key={principle} className="principle">
                <span className="eyebrow principle-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="display-3 principle-body">{principle}</p>
              </li>
            ))}
          </ol>

          <Link href="/leadership" className="link-forward">
            Leadership in practice
          </Link>
        </div>
      </section>

      {/* ═══ 9 — ENGAGEMENT ═══ Record. Three paths, because these audiences
          have genuinely different intents and one generic "Contact" collapses
          them into a lower-quality enquiry pool. */}
      <section className="band" data-register="record" aria-labelledby="engage-heading">
        <div className="container container-wide" data-reveal>
          <p className="section-marker">§ 08 — Engagement</p>
          <h2 id="engage-heading" className="display-2">
            Three ways to work together
          </h2>

          <ul className="engagement">
            {[
              {
                type: 'CONSULTING',
                title: 'Consulting',
                body: 'Advisory on feasibility, governance and delivery.',
              },
              {
                type: 'DELIVERY',
                title: 'Project delivery',
                body: 'Owner-side project direction, end to end.',
              },
              {
                type: 'SPEAKING',
                title: 'Speaking',
                body: 'Leadership and sustainable construction.',
              },
            ].map((path, index) => (
              <li key={path.type} className="engagement-card">
                <span className="eyebrow">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="heading-4">{path.title}</h3>
                <p className="body-small">{path.body}</p>
                {/* Pre-routes the enquiry type. Fewer decisions for the
                    visitor, a qualified enquiry for the client, and a signal of
                    which paths actually generate demand. */}
                <Link href={`/contact?type=${path.type}`} className="link-forward">
                  Enquire
                  <span className="visually-hidden"> about {path.title.toLowerCase()}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function formatDuration(months: number | null): string {
  if (months === null) return ''
  const years = Math.round(months / 12)
  if (years < 1) return `${String(months)} months`
  return `${String(years)} year${years === 1 ? '' : 's'}`
}
