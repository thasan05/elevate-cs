import type { Metadata } from 'next'
import Link from 'next/link'

import { buildMetadata } from '@/features/seo/metadata'
import { listPublishedProjectSlugs } from '@/server/repositories/project.repository'
import { getProjectBySlug } from '@/server/repositories/project.repository'

import './sitemap-page.css'

/**
 * SITEMAP — "The Drawing Index".
 *
 * Usually an afterthought. Here it becomes the sheet in a drawing set that
 * lists every other sheet — the most on-concept page on the site, and it costs
 * almost nothing to build.
 *
 * Hierarchical sheet numbering (01.01) mirrors real drawing-set convention and
 * makes the hierarchy legible at a glance.
 *
 * It earns its place three ways: wayfinding for power users, a genuine
 * accessibility aid (screen-reader users often navigate a site's overview
 * first), and an internal-linking asset that distributes link equity to every
 * project sheet.
 */

export const metadata: Metadata = buildMetadata({
  title: 'Sitemap',
  description: 'Every page on this site, indexed.',
  path: '/sitemap',
})

const PRIMARY = [
  { code: '00', label: 'Home', href: '/', type: 'Primary' },
  { code: '01', label: 'Selected work', href: '/work', type: 'Primary' },
  { code: '02', label: 'Career', href: '/career', type: 'Primary' },
  { code: '03', label: 'Leadership', href: '/leadership', type: 'Primary' },
  { code: '04', label: 'Expertise', href: '/expertise', type: 'Primary' },
  { code: '05', label: 'About', href: '/about', type: 'Primary' },
  { code: '06', label: 'Credentials', href: '/credentials', type: 'Secondary' },
  { code: '07', label: 'Contact', href: '/contact', type: 'Primary' },
] as const

const UTILITY = [
  { code: '90', label: 'Search', href: '/search', type: 'Utility' },
  { code: '91', label: 'Privacy', href: '/privacy', type: 'Utility' },
  { code: '92', label: 'Terms', href: '/terms', type: 'Utility' },
] as const

export default async function SitemapPage() {
  const slugs = await listPublishedProjectSlugs()

  // Names are resolved through the repository so the permission filter applies
  // here exactly as it does everywhere else. A sitemap that lists a project the
  // public cannot open would disclose its existence.
  const projects = await Promise.all(
    slugs.map(async (entry) => {
      const project = await getProjectBySlug(entry.slug)
      return { slug: entry.slug, name: project.name, updatedAt: entry.updatedAt }
    }),
  )

  const total = PRIMARY.length + UTILITY.length + projects.length

  return (
    <section className="band" data-register="view">
      <div className="container container-wide">
        <p className="section-marker">Sitemap</p>
        <h1 className="display-1">Drawing index</h1>
        <p className="caption sitemap-count">
          {total} pages · last updated {new Date().toISOString().slice(0, 10)}
        </p>

        <table className="sitemap-table">
          <caption className="visually-hidden">
            Every page on this site. Columns: sheet number, page, type.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="sitemap-code">
                Sheet
              </th>
              <th scope="col">Page</th>
              <th scope="col" className="sitemap-type">
                Type
              </th>
            </tr>
          </thead>
          <tbody>
            {PRIMARY.map((row) => (
              <tr key={row.href}>
                <td className="data sitemap-code">{row.code}</td>
                <th scope="row">
                  <Link href={row.href}>{row.label}</Link>
                </th>
                <td className="sitemap-type">{row.type}</td>
              </tr>
            ))}

            {/* Sub-numbered beneath Work — 01.01, 01.02 — so the hierarchy is
                readable without indentation, exactly as a drawing set does it. */}
            {projects.map((project, index) => (
              <tr key={project.slug}>
                <td className="data sitemap-code">01.{String(index + 1).padStart(2, '0')}</td>
                <th scope="row" className="sitemap-child">
                  <Link href={`/work/${project.slug}`}>{project.name}</Link>
                </th>
                <td className="sitemap-type">Project</td>
              </tr>
            ))}

            {UTILITY.map((row) => (
              <tr key={row.href}>
                <td className="data sitemap-code">{row.code}</td>
                <th scope="row">
                  <Link href={row.href}>{row.label}</Link>
                </th>
                <td className="sitemap-type">{row.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
