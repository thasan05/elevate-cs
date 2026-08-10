import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'
import { listProjects, type ProjectFilters } from '@/server/repositories/project.repository'
import { listSectors } from '@/server/repositories/taxonomy.repository'

import './work.css'

/**
 * WORK — the index.
 *
 * ── THE INDEX IS THE DEFAULT VIEW, NOT A PHOTO GRID ──────────────────────
 * Counter-intuitive, and it is the most consequential decision on this page.
 *
 * The client's advantage is VOLUME AND RANGE. A text index communicates
 * thirty-two projects in one viewport; a three-across image grid communicates
 * six — and would need thirty-two photographs that do not exist. The index is
 * also faster, more accessible, more legible to a crawler, and set in a
 * disciplined table with tabular figures it is genuinely more distinctive than
 * another masonry gallery.
 *
 * DENSITY HERE IS THE LUXURY (P2 §4.6). A sparse project list reads as a thin
 * portfolio; this is the deliberate inversion of "premium = empty".
 *
 * No pagination. Thirty-two rows are more useful in one scannable view, and
 * pagination would split the SEO value for no gain.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Selected work',
  description:
    'Delivered projects across defence, government, commercial, residential, industrial, institutional and social infrastructure — for the Bangladesh Army, Navy, Border Guard, BEPZA and government ministries.',
  path: '/work',
})

interface WorkPageProps {
  searchParams: Promise<{ sector?: string; client?: string; district?: string }>
}

export default async function WorkPage({ searchParams }: WorkPageProps) {
  const params = await searchParams

  // Filter state lives in the URL — the single most important functional
  // requirement on this page. A procurement officer must be able to send
  // `/work?sector=defence` to a colleague. (P3 §5.1)
  const filters: ProjectFilters = {
    ...(params.sector === undefined ? {} : { sectorSlug: params.sector }),
    ...(params.client === undefined ? {} : { clientSlug: params.client }),
    ...(params.district === undefined ? {} : { districtSlug: params.district }),
  }

  const [projects, sectors] = await Promise.all([listProjects(undefined, filters), listSectors()])

  const activeSector = sectors.find((sector) => sector.slug === params.sector)

  return (
    <>
      <section className="band work-header" data-register="view">
        <div className="container container-wide">
          <p className="section-marker">§ 01 — Selected work</p>
          <h1 className="display-1">Selected work</h1>

          <p className="body-lead work-count">
            {projects.length} project{projects.length === 1 ? '' : 's'}
            {activeSector !== undefined && <> in {activeSector.name.toLowerCase()}</>}
          </p>
        </div>
      </section>

      <section className="band band-raised" data-register="view" aria-labelledby="filters-heading">
        <div className="container container-wide">
          <h2 id="filters-heading" className="visually-hidden">
            Filter by sector
          </h2>

          {/*
            Plain links, not a JavaScript filter. Each is a real, shareable,
            crawlable URL — and the page stays statically rendered, which a
            client-side filter would forfeit.
          */}
          <ul className="filter-chips">
            <li>
              <Link
                href="/work"
                className="filter-chip"
                aria-current={params.sector === undefined ? 'true' : undefined}
              >
                All
              </Link>
            </li>
            {sectors.map((sector) => (
              <li key={sector.id}>
                <Link
                  href={`/work?sector=${sector.slug}`}
                  className="filter-chip"
                  aria-current={params.sector === sector.slug ? 'true' : undefined}
                >
                  {sector.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" data-register="view" aria-labelledby="index-heading">
        <div className="container container-wide">
          <h2 id="index-heading" className="visually-hidden">
            Project index
          </h2>

          {projects.length === 0 ? (
            <p className="empty-state">
              No projects match this filter.{' '}
              <Link href="/work" className="link-forward">
                Show all
              </Link>
            </p>
          ) : (
            <table className="project-index">
              {/* Screen-reader users navigate by caption. "Table" is not one. */}
              <caption className="visually-hidden">
                Delivered projects. Columns: year, project, client, location, scale.
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="col-year">
                    Year
                  </th>
                  <th scope="col">Project</th>
                  <th scope="col" className="col-client">
                    Client
                  </th>
                  <th scope="col" className="col-location">
                    Location
                  </th>
                  <th scope="col" className="col-scale">
                    Scale
                  </th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td className="data col-year">
                      {/* Blank, never guessed. The résumé dates employment,
                          not projects — and an invented year is the one thing
                          a procurement officer might actually check. */}
                      {project.yearStart ?? (
                        <span className="visually-hidden">Year not recorded</span>
                      )}
                    </td>

                    {/* `scope="row"` so a screen reader announces the project
                        name when reading any cell — otherwise the cells
                        arrive contextless. */}
                    <th scope="row">
                      <Link href={`/work/${project.slug}`} className="project-index-link">
                        {project.name}
                      </Link>
                      {project.sheetTier === 'FLAGSHIP' && (
                        <span className="eyebrow project-tier"> Flagship</span>
                      )}
                    </th>

                    <td className="col-client">
                      {project.clientOrg.shortName ?? project.clientOrg.name}
                    </td>
                    <td className="col-location">
                      {project.locationDetail ?? project.district.name}
                    </td>
                    <td className="data col-scale">
                      {project.imageryPermission === 'RESTRICTED' ? (
                        // Admitting the limit INCREASES trust with a sovereign
                        // client. It signals respect for confidentiality,
                        // which is exactly what they need to see.
                        <span className="restricted">Restricted</span>
                      ) : (
                        (project.scopeSummary ?? '—')
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </>
  )
}
