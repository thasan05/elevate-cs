import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ProjectForm } from '@/features/admin/components/ProjectForm'
import { publishProjectFormAction, unpublishProjectFormAction } from '@/server/actions/project.action'
import { requireAdminPage } from '@/server/auth/guard'
import { toViewerScope } from '@/server/auth/session'
import { getProjectForAdmin } from '@/server/repositories/project.repository'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const session = await requireAdminPage()
  const project = await getProjectForAdmin(toViewerScope(session), (await params).id)
  return { title: project?.name ?? 'Project' }
}

/**
 * Project edit screen.
 *
 * The publish panel deliberately sits BELOW the form and states every
 * outstanding blocker before offering the button. The database will refuse a
 * non-compliant publish regardless — but being told why in advance is a task
 * list, and being refused after clicking is an error. Same rules, and the
 * difference decides whether the client keeps using the CMS.
 */
export default async function ProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage()
  const scope = toViewerScope(session)
  const { id } = await params

  const project = await getProjectForAdmin(scope, id)
  if (project === null) notFound()

  const blockers = collectBlockers(project)
  const canPublish = session.role === 'OWNER' || session.role === 'EDITOR'

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/admin/projects">Projects</Link> <span aria-hidden="true">/</span>{' '}
        <span aria-current="page">{project.name}</span>
      </nav>

      <header className="page-header">
        <h1>{project.name}</h1>
        <p className="page-intro">
          {project.clientOrg.name} · {project.sector.name} · {statusLabel(project.status)}
          {project.deletedAt !== null && <> · in Trash</>}
        </p>
      </header>

      <ProjectForm
        role={session.role}
        project={{
          id: project.id,
          updatedAt: project.updatedAt.toISOString(),
          name: project.name,
          scopeSummary: project.scopeSummary,
          locationDetail: project.locationDetail,
          roleHeld: project.roleHeld,
          yearStart: project.yearStart,
          yearEnd: project.yearEnd,
          sheetTier: project.sheetTier,
          textPermission: project.textPermission,
          imageryPermission: project.imageryPermission,
          permissionNote: project.permissionNote,
          clearanceMediaId: project.clearanceMediaId,
        }}
        client={project.clientOrg}
      />

      <section aria-labelledby="publish-heading" className="panel">
        <h2 id="publish-heading">Publishing</h2>

        {blockers.length > 0 ? (
          <>
            <p>
              This project cannot be published yet. Each item below is a step that hasn&rsquo;t happened —
              nothing is wrong.
            </p>
            <ul className="blocker-list">
              {blockers.map((blocker) => (
                <li key={blocker}>{blocker}</li>
              ))}
            </ul>
          </>
        ) : project.status === 'PUBLISHED' ? (
          // Server Action reference, not a URL. `/admin/projects/publish` would
          // collide with the `[id]` segment — the router would resolve it as a
          // project whose id is the literal string "publish", and the handler
          // would never run.
          <form action={unpublishProjectFormAction} className="inline-form">
            <input type="hidden" name="id" value={project.id} />
            <p>
              Live since{' '}
              <time dateTime={project.publishedAt?.toISOString()}>
                {project.publishedAt?.toISOString().slice(0, 10)}
              </time>
              .
            </p>
            <div className="field">
              <label htmlFor="reason">Reason for taking it down</label>
              <input id="reason" name="reason" type="text" required maxLength={300} />
              <p className="field-hint">
                Recorded permanently. If a client ever asks why something came down, this is the answer.
              </p>
            </div>
            <button type="submit" className="button-secondary">
              Unpublish
            </button>
          </form>
        ) : canPublish ? (
          <form action={publishProjectFormAction} className="inline-form">
            <input type="hidden" name="id" value={project.id} />
            <input type="hidden" name="expectedUpdatedAt" value={project.updatedAt.toISOString()} />
            <p>Everything needed is in place.</p>
            <button type="submit" className="button-primary">
              Publish
            </button>
          </form>
        ) : (
          <p>
            Ready to publish. Ask the site owner or an editor to make it live — your role can create and edit,
            but not publish.
          </p>
        )}
      </section>

      <section aria-labelledby="related-heading" className="panel">
        <h2 id="related-heading">Attached</h2>
        <ul className="plain-list">
          <li>{project._count.media} image(s)</li>
          <li>{project._count.documents} document(s)</li>
          <li>{project._count.capabilities} capability link(s)</li>
          <li>{project.stats.length} statistic(s)</li>
        </ul>
      </section>
    </>
  )
}

/**
 * Mirrors the database constraints exactly.
 *
 * If a constraint is added to the schema, an entry belongs here too — otherwise
 * the editor meets it as a refusal instead of as a task. Duplication that must
 * be kept in sync is a cost, and it is worth paying: the alternative is an
 * editor who is told "no" without being told "why" or "what next".
 */
function collectBlockers(project: {
  status: string
  sheetTier: string
  textPermission: string
  imageryPermission: string
  permissionNote: string | null
  clearanceMediaId: string | null
  briefBody: unknown
  constraintBody: unknown
  deliveryBody: unknown
  clientOrg: { name: string; isDefence: boolean; isGovernment: boolean }
  stats: { label: string; source: string }[]
}): string[] {
  if (project.status === 'PUBLISHED') return []

  const blockers: string[] = []

  if (project.textPermission !== 'GRANTED') {
    blockers.push(
      `Written permission from ${project.clientOrg.name} to describe this project has not been recorded.`,
    )
  }

  if (project.sheetTier === 'FLAGSHIP') {
    const missing = [
      project.briefBody === null ? 'The Brief' : null,
      project.constraintBody === null ? 'The Constraint' : null,
      project.deliveryBody === null ? 'The Delivery' : null,
    ].filter((section): section is string => section !== null)

    if (missing.length > 0) {
      blockers.push(
        `This is a flagship page and ${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} not written yet. Complete ${missing.length === 1 ? 'it' : 'them'}, or change the page depth to Record.`,
      )
    }
  }

  const estimated = project.stats.filter((stat) => stat.source === 'ESTIMATED')
  if (estimated.length > 0) {
    blockers.push(
      `${estimated.map((stat) => `“${stat.label}”`).join(', ')} ${estimated.length === 1 ? 'is' : 'are'} marked as estimated. Verify with the client or remove.`,
    )
  }

  if (
    project.imageryPermission === 'GRANTED' &&
    (project.clientOrg.isDefence || project.clientOrg.isGovernment) &&
    project.clearanceMediaId === null
  ) {
    blockers.push(
      `Imagery is marked as granted for ${project.clientOrg.name}, but the written clearance document has not been attached.`,
    )
  }

  if (
    project.imageryPermission === 'RESTRICTED' &&
    (project.permissionNote === null || project.permissionNote.trim() === '')
  ) {
    blockers.push('Imagery is restricted, so a short public note explaining why is required.')
  }

  return blockers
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
