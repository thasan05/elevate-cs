import 'server-only'

import type { Prisma } from '@prisma/client'
import { unstable_cache as nextCache, revalidateTag } from 'next/cache'

import { NotFoundError } from '@/lib/errors'
import { db } from '@/server/db/client'

import { PUBLIC_SCOPE, canRenderImagery, isAdminScope, visibleProjectWhere, type ViewerScope } from './scope'

/**
 * Project repository.
 *
 * The only module permitted to query projects. It owns four responsibilities
 * that must not be duplicated or forgotten elsewhere:
 *
 *   1. Visibility scoping (soft delete, publication status, text permission).
 *   2. Imagery-permission stripping — a restricted project is returned in full
 *      as text, with its media removed and its restriction note surfaced.
 *   3. Cache tagging, so a publish invalidates exactly the right entries.
 *   4. Shape selection, so a list query never over-fetches rich-text bodies.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §2.4, §1.13
 */

// ---------------------------------------------------------------------------
// Cache tags
// ---------------------------------------------------------------------------

export const projectTags = {
  list: () => 'projects:list',
  detail: (slug: string) => `project:${slug}`,
  bySector: (sectorSlug: string) => `projects:sector:${sectorSlug}`,
} as const

/**
 * Invalidates every entry a single project participates in.
 *
 * Called from the publish path. Getting this wrong is invisible in testing and
 * very visible to the client, who reports it as "the site is broken".
 */
export function revalidateProject(slug: string, sectorSlug?: string): void {
  revalidateTag(projectTags.detail(slug))
  revalidateTag(projectTags.list())
  if (sectorSlug !== undefined) revalidateTag(projectTags.bySector(sectorSlug))
}

// ---------------------------------------------------------------------------
// Selection shapes
// ---------------------------------------------------------------------------

/**
 * The Work index renders all 32 rows at once — no pagination, because
 * pagination on a 32-row table adds friction and splits SEO for no gain
 * (03-UI-UX-BLUEPRINT §5.1). That makes it essential that this shape excludes
 * the rich-text bodies, which would otherwise transfer megabytes to render a
 * table of names.
 */
const indexSelect = {
  id: true,
  slug: true,
  name: true,
  locationDetail: true,
  yearStart: true,
  yearEnd: true,
  scopeSummary: true,
  sheetTier: true,
  imageryPermission: true,
  permissionNote: true,
  sector: { select: { slug: true, name: true } },
  clientOrg: { select: { slug: true, name: true, shortName: true, isDefence: true, isGovernment: true } },
  district: { select: { slug: true, name: true } },
} satisfies Prisma.ProjectSelect

const detailInclude = {
  sector: true,
  district: true,
  clientOrg: true,
  careerRole: { include: { organisation: true } },
  heroMedia: true,
  stats: { orderBy: { sortRank: 'asc' } },
  phases: { orderBy: { sortRank: 'asc' } },
  media: {
    orderBy: { sortRank: 'asc' },
    include: { media: true },
  },
  documents: { orderBy: { sortRank: 'asc' }, include: { media: true } },
  capabilities: { include: { capability: { select: { slug: true, name: true } } } },
} satisfies Prisma.ProjectInclude

export type ProjectIndexRow = Prisma.ProjectGetPayload<{ select: typeof indexSelect }>
export type ProjectDetail = Prisma.ProjectGetPayload<{ include: typeof detailInclude }>

export interface ProjectFilters {
  sectorSlug?: string
  clientSlug?: string
  districtSlug?: string
  yearFrom?: number
  yearTo?: number
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

function buildFilterWhere(filters: ProjectFilters): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {}

  if (filters.sectorSlug !== undefined) where.sector = { slug: filters.sectorSlug }
  if (filters.clientSlug !== undefined) where.clientOrg = { slug: filters.clientSlug }
  if (filters.districtSlug !== undefined) where.district = { slug: filters.districtSlug }

  if (filters.yearFrom !== undefined || filters.yearTo !== undefined) {
    where.yearStart = {
      ...(filters.yearFrom === undefined ? {} : { gte: filters.yearFrom }),
      ...(filters.yearTo === undefined ? {} : { lte: filters.yearTo }),
    }
  }

  return where
}

async function queryIndex(scope: ViewerScope, filters: ProjectFilters): Promise<ProjectIndexRow[]> {
  return db.project.findMany({
    where: { AND: [visibleProjectWhere(scope), buildFilterWhere(filters)] },
    select: indexSelect,
    orderBy: [{ yearStart: 'desc' }, { sortRank: 'asc' }],
  })
}

/**
 * Work index.
 *
 * Only the public, unfiltered variant is cached. Caching every filter
 * combination would produce an unbounded key space for a query that costs
 * single-digit milliseconds against 32 indexed rows — a cache that is more
 * expensive to maintain than the work it saves.
 *
 * Admin reads are never cached: an editor must see their own draft immediately.
 */
export async function listProjects(
  scope: ViewerScope = PUBLIC_SCOPE,
  filters: ProjectFilters = {},
): Promise<ProjectIndexRow[]> {
  if (isAdminScope(scope) || Object.keys(filters).length > 0) {
    return queryIndex(scope, filters)
  }

  const cached = nextCache(async () => queryIndex(PUBLIC_SCOPE, {}), ['projects', 'index', 'public'], {
    tags: [projectTags.list()],
  })

  return cached()
}

/**
 * Strips media from a project whose imagery is not cleared for publication.
 *
 * The project itself remains fully present as text. This is the single most
 * consequential transformation in the read path: without it, revoking a
 * defence client's imagery clearance would leave their photographs live.
 *
 * Applied to public reads only — an admin must be able to see and manage the
 * restricted assets in order to act on them.
 */
function applyImageryPermission(project: ProjectDetail, scope: ViewerScope): ProjectDetail {
  if (isAdminScope(scope)) return project
  if (canRenderImagery(project)) return project

  return {
    ...project,
    heroMedia: null,
    heroMediaId: null,
    media: [],
    documents: project.documents.filter((document) => document.isPublic),
  }
}

/**
 * Revives `Date` fields after a cached read.
 *
 * ── A TYPE LIE AT THE CACHE BOUNDARY ─────────────────────────────────────
 * `unstable_cache` JSON-serialises whatever it stores, so a `Date` comes back
 * as an ISO STRING while TypeScript still believes it is a `Date`. Nothing
 * fails at compile time; it fails at runtime, in production, the first time
 * something calls `.toISOString()` on a cache hit.
 *
 * This surfaced as a prerender crash — `a.updatedAt.toISOString is not a
 * function` — on the second project sheet built, because the first populated
 * the cache for the rest.
 *
 * Reviving here keeps the repository honest about its own return type: what
 * the signature promises is what the caller receives, cached or not.
 */
function reviveDates(project: ProjectDetail): ProjectDetail {
  const asDate = (value: Date | string): Date => (value instanceof Date ? value : new Date(value))

  return {
    ...project,
    createdAt: asDate(project.createdAt),
    updatedAt: asDate(project.updatedAt),
    publishedAt: project.publishedAt === null ? null : asDate(project.publishedAt),
    scheduledAt: project.scheduledAt === null ? null : asDate(project.scheduledAt),
    deletedAt: project.deletedAt === null ? null : asDate(project.deletedAt),
    phases: project.phases.map((phase) => ({
      ...phase,
      startDate: phase.startDate === null ? null : asDate(phase.startDate),
      endDate: phase.endDate === null ? null : asDate(phase.endDate),
    })),
    ...(project.careerRole === null
      ? {}
      : {
          careerRole: {
            ...project.careerRole,
            startDate: asDate(project.careerRole.startDate),
            endDate: project.careerRole.endDate === null ? null : asDate(project.careerRole.endDate),
          },
        }),
  }
}

export async function getProjectBySlug(
  slug: string,
  scope: ViewerScope = PUBLIC_SCOPE,
  locale = 'en',
): Promise<ProjectDetail> {
  const load = async (): Promise<ProjectDetail | null> =>
    db.project.findFirst({
      where: { AND: [visibleProjectWhere(scope), { slug, locale }] },
      include: detailInclude,
    })

  const project = isAdminScope(scope)
    ? await load()
    : await nextCache(load, ['project', 'detail', locale, slug], {
        tags: [projectTags.detail(slug)],
      })()

  if (project === null) throw new NotFoundError('Project', slug)

  return applyImageryPermission(reviveDates(project), scope)
}

/**
 * Related projects for the end of a sheet: same sector first, then same client.
 *
 * Excludes the current project, and inherits the same visibility rules — a
 * "related" strip is a classic place for unpublished content to leak, because
 * it is easy to write as a quick query outside the repository.
 */
export async function listRelatedProjects(
  projectId: string,
  sectorId: string,
  clientOrgId: string,
  scope: ViewerScope = PUBLIC_SCOPE,
  limit = 3,
): Promise<ProjectIndexRow[]> {
  return db.project.findMany({
    where: {
      AND: [visibleProjectWhere(scope), { id: { not: projectId } }, { OR: [{ sectorId }, { clientOrgId }] }],
    },
    select: indexSelect,
    orderBy: [{ yearStart: 'desc' }],
    take: limit,
  })
}

/**
 * Static params for build-time generation of every project sheet.
 *
 * Deliberately bypasses the cache: it runs at build, where the cache is cold
 * by definition, and a stale entry here would omit a whole page from the site.
 */
export async function listPublishedProjectSlugs(): Promise<
  { slug: string; locale: string; updatedAt: Date }[]
> {
  return db.project.findMany({
    where: visibleProjectWhere(PUBLIC_SCOPE),
    // `updatedAt` is included so the sitemap can report a TRUE `lastModified`.
    // Stamping every entry with today's date trains crawlers to ignore the
    // field, which costs genuinely-updated pages their recrawl priority.
    select: { slug: true, locale: true, updatedAt: true },
  })
}

/**
 * Admin list.
 *
 * A separate shape from `indexSelect` because the admin needs the fields the
 * public index deliberately omits — status, permission state, last edited.
 * Reusing the public shape here would have meant either over-fetching on every
 * public request or displaying an incomplete admin table; separate selects are
 * cheaper than either compromise.
 */
const adminListSelect = {
  id: true,
  slug: true,
  name: true,
  status: true,
  sheetTier: true,
  textPermission: true,
  imageryPermission: true,
  publishedAt: true,
  updatedAt: true,
  sector: { select: { name: true } },
  clientOrg: { select: { name: true, isDefence: true, isGovernment: true } },
} satisfies Prisma.ProjectSelect

export type AdminProjectRow = Prisma.ProjectGetPayload<{ select: typeof adminListSelect }>

export interface AdminProjectFilters {
  status?: 'DRAFT' | 'IN_REVIEW' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED' | undefined
  permission?: 'PENDING' | 'GRANTED' | 'RESTRICTED' | undefined
  search?: string | undefined
  /** Trash view. Admin-only, and never combined with the default list. */
  deleted?: boolean | undefined
}

export async function listProjectsForAdmin(
  scope: ViewerScope,
  filters: AdminProjectFilters = {},
): Promise<AdminProjectRow[]> {
  if (!isAdminScope(scope)) {
    // Not a redirect and not an empty list — a public caller reaching this
    // function is a programming error, and it should be loud.
    throw new Error('listProjectsForAdmin requires an admin scope')
  }

  return db.project.findMany({
    where: {
      deletedAt: filters.deleted === true ? { not: null } : null,
      ...(filters.status === undefined ? {} : { status: filters.status }),
      ...(filters.permission === undefined ? {} : { textPermission: filters.permission }),
      // No `mode: 'insensitive'`: that is a Postgres-only option, and SQLite's
      // LIKE is already case-insensitive for ASCII, which covers every project
      // name here. Bengali text would compare case-sensitively, but Bengali
      // script has no concept of case, so nothing is lost.
      ...(filters.search === undefined || filters.search === ''
        ? {}
        : { name: { contains: filters.search } }),
    },
    select: adminListSelect,
    orderBy: { updatedAt: 'desc' },
  })
}

/**
 * Single project for the edit screen.
 *
 * Includes the counts that make the publish panel honest — an editor needs to
 * know an estimated statistic exists BEFORE they click Publish and are
 * refused, not after.
 */
export async function getProjectForAdmin(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getProjectForAdmin requires an admin scope')

  return db.project.findFirst({
    where: { id },
    include: {
      sector: { select: { id: true, name: true } },
      district: { select: { id: true, name: true } },
      clientOrg: { select: { id: true, name: true, isDefence: true, isGovernment: true } },
      stats: { orderBy: { sortRank: 'asc' } },
      _count: { select: { media: true, documents: true, capabilities: true } },
    },
  })
}

/**
 * Capability evidence counts for the Expertise page.
 *
 * `COUNT(*)` over the join, filtered by the same visibility rules — never a
 * stored counter. There is no cache-invalidation bug available here, and no
 * way for the displayed number to diverge from the projects a visitor can
 * actually click through to. The honesty of that page is a property of this
 * query. (03-UI-UX-BLUEPRINT §7E)
 */
export async function countProjectsPerCapability(
  scope: ViewerScope = PUBLIC_SCOPE,
): Promise<Map<string, number>> {
  const rows = await db.capabilityProject.findMany({
    where: { project: visibleProjectWhere(scope) },
    select: { capabilityId: true },
  })

  const counts = new Map<string, number>()
  for (const row of rows) {
    counts.set(row.capabilityId, (counts.get(row.capabilityId) ?? 0) + 1)
  }
  return counts
}
