import type { Metadata } from 'next'
import Link from 'next/link'

import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { listProjectsForAdmin, type AdminProjectRow } from '@/server/repositories/project.repository'

export const metadata: Metadata = { title: 'Projects' }
export const dynamic = 'force-dynamic'

/**
 * Project list.
 *
 * A real `<table>`, not a grid of divs. This is tabular data — a screen-reader
 * user needs to navigate it by column and row, and `role="table"` bolted onto
 * divs is a reimplementation that is always slightly wrong.
 *
 * No pagination. Thirty-two rows are more useful in one scannable view than
 * split across pages, and the client's mental model of his own portfolio is a
 * list, not a paginated result set.
 */
export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; permission?: string; q?: string }>
}) {
  const session = await requireAdminPage({ returnTo: '/admin/projects' })
  const scope = toViewerScope(session)
  const params = await searchParams

  const projects = await listProjectsForAdmin(scope, {
    status: isStatus(params.status) ? params.status : undefined,
    permission: isPermission(params.permission) ? params.permission : undefined,
    search: params.q,
  })

  const blocked = projects.filter((project) => project.textPermission === 'PENDING').length

  return (
    <>
      <header className="page-header">
        <h1>Projects</h1>
        <p className="page-intro">
          {projects.length} project{projects.length === 1 ? '' : 's'}
          {blocked > 0 && <> · {blocked} awaiting client permission</>}
        </p>
      </header>

      <p className="admin-actions">
        <Link href="/admin/projects/new" className="button-primary">
          New project
        </Link>
      </p>

      {/* GET form: filter state ends up in the URL, so a filtered view is
          shareable and survives a refresh. No client JavaScript needed. */}
      <form method="get" className="filter-bar" role="search">
        <div className="field field-inline">
          <label htmlFor="q">Search projects</label>
          <input id="q" name="q" type="search" defaultValue={params.q ?? ''} />
        </div>

        <div className="field field-inline">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={params.status ?? ''}>
            <option value="">All</option>
            <option value="DRAFT">Draft</option>
            <option value="IN_REVIEW">In review</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <div className="field field-inline">
          <label htmlFor="permission">Permission</label>
          <select id="permission" name="permission" defaultValue={params.permission ?? ''}>
            <option value="">All</option>
            <option value="PENDING">Not yet requested</option>
            <option value="GRANTED">Granted</option>
            <option value="RESTRICTED">Restricted</option>
          </select>
        </div>

        <button type="submit" className="button-secondary">
          Apply
        </button>
      </form>

      {projects.length === 0 ? (
        <p className="empty-state">
          No projects match these filters. <Link href="/admin/projects">Clear filters</Link>
        </p>
      ) : (
        <table className="data-table">
          {/* Screen-reader users navigate by caption. "Table" is not a caption. */}
          <caption className="visually-hidden">
            Projects, sorted by most recently edited. Columns: name, client, status, permission, last edited.
          </caption>
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Client</th>
              <th scope="col">Status</th>
              <th scope="col">Permission</th>
              <th scope="col">Edited</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

function ProjectRow({ project }: { project: AdminProjectRow }) {
  const needsClearanceDocument = project.clientOrg.isDefence || project.clientOrg.isGovernment

  return (
    <tr>
      {/* `scope="row"` so a screen reader announces the project name when
          reading any cell in this row — otherwise cells arrive contextless. */}
      <th scope="row">
        <Link href={`/admin/projects/${project.id}`}>{project.name}</Link>
        {project.sheetTier === 'FLAGSHIP' && <span className="tag"> Flagship</span>}
      </th>
      <td>
        {project.clientOrg.name}
        {needsClearanceDocument && <span className="muted"> · written clearance required</span>}
      </td>
      <td>{statusLabel(project.status)}</td>
      <td>
        {/* Words, not colour. A colour-coded pill would carry the meaning
            nowhere for a colour-blind or screen-reader user. (WCAG 1.4.1) */}
        {permissionLabel(project.textPermission)}
      </td>
      <td>
        <time dateTime={project.updatedAt.toISOString()}>{project.updatedAt.toISOString().slice(0, 10)}</time>
      </td>
    </tr>
  )
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    DRAFT: 'Draft',
    IN_REVIEW: 'In review',
    SCHEDULED: 'Scheduled',
    PUBLISHED: 'Published',
    ARCHIVED: 'Archived',
  }
  return labels[status] ?? status
}

function permissionLabel(permission: string): string {
  const labels: Record<string, string> = {
    // Deliberately not "Pending", which reads as though someone else is
    // working on it. Nobody has asked yet, and the label should say so.
    PENDING: 'Not yet requested',
    GRANTED: 'Granted',
    RESTRICTED: 'Restricted',
  }
  return labels[permission] ?? permission
}

function isStatus(value: string | undefined): value is AdminProjectRow['status'] {
  return (
    value === 'DRAFT' ||
    value === 'IN_REVIEW' ||
    value === 'SCHEDULED' ||
    value === 'PUBLISHED' ||
    value === 'ARCHIVED'
  )
}

function isPermission(value: string | undefined): value is 'PENDING' | 'GRANTED' | 'RESTRICTED' {
  return value === 'PENDING' || value === 'GRANTED' || value === 'RESTRICTED'
}
