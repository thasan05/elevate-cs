import 'server-only'

import type { Prisma, UserRole } from '@prisma/client'

/**
 * Visibility scoping — the read-side half of the governance system.
 *
 * The database constraints (prisma/migrations/…_governance_constraints)
 * guarantee that forbidden content can never be *written* in a publishable
 * state. This module guarantees that non-publishable content is never *read*
 * into a public page.
 *
 * Both halves are necessary. A row can be perfectly legal to store and still
 * be wrong to render: a draft, a soft-deleted item, a project whose imagery
 * clearance was later withdrawn.
 *
 * EVERY repository read passes its `where` clause through a function in this
 * file. That is the entire reason the ESLint boundary forbids importing the
 * Prisma client outside `src/server/repositories` — so this step is not
 * something an engineer can forget while shipping a feature at 6pm.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §2.4, §3.4
 */

/**
 * Who is asking. Discriminated union rather than a boolean, because
 * `isAdmin: true` invites exactly the mistake this module exists to prevent:
 * a default parameter that silently grants elevated visibility.
 */
export type ViewerScope =
  { readonly kind: 'public' } | { readonly kind: 'admin'; readonly userId: string; readonly role: UserRole }

export const PUBLIC_SCOPE: ViewerScope = { kind: 'public' }

export function isAdminScope(scope: ViewerScope): scope is Extract<ViewerScope, { kind: 'admin' }> {
  return scope.kind === 'admin'
}

/** Excludes soft-deleted rows. Applies to every scope, including admin reads. */
const NOT_DELETED = { deletedAt: null } as const

/**
 * Base visibility for any publishable entity.
 *
 * Public callers see published rows only. Admin callers see everything that is
 * not soft-deleted — the Trash view opts back in explicitly via
 * `deletedOnlyWhere`, so seeing deleted content is always a deliberate act.
 */
export function visibleWhere(scope: ViewerScope): {
  deletedAt: null
  status?: 'PUBLISHED'
  publishedAt?: { lte: Date }
} {
  if (isAdminScope(scope)) return { ...NOT_DELETED }

  return {
    ...NOT_DELETED,
    status: 'PUBLISHED',
    // A scheduled item carries status PUBLISHED with a future `publishedAt`
    // only if the scheduler has already promoted it; this guard means a
    // clock skew or an early promotion cannot leak content before its date.
    publishedAt: { lte: new Date() },
  }
}

/** Trash view. Admin-only by construction — there is no public equivalent. */
export function deletedOnlyWhere(scope: ViewerScope): { deletedAt: { not: null } } {
  if (!isAdminScope(scope)) {
    throw new Error('deletedOnlyWhere is not available to public callers')
  }
  return { deletedAt: { not: null } }
}

/**
 * Project visibility, including the publication-permission filter.
 *
 * `textPermission` is already guarded by a CHECK constraint at write time, so
 * repeating it here is redundant — deliberately. Permission can be *withdrawn*
 * after publication, and the constraint only fires on write. Without this
 * clause, revoking clearance would leave the project live until someone
 * remembered to unpublish it.
 *
 * That gap is exactly the kind that costs a client relationship, so the read
 * path re-checks rather than trusting the write path.
 */
export function visibleProjectWhere(scope: ViewerScope): Prisma.ProjectWhereInput {
  if (isAdminScope(scope)) return { ...NOT_DELETED }

  return {
    ...visibleWhere(scope),
    textPermission: 'GRANTED',
  }
}

/**
 * Whether a project's imagery may be rendered.
 *
 * Separate from whether the project itself is visible: a restricted project
 * still appears in full as text, with `permissionNote` shown in place of the
 * gallery. Admitting the limit is a trust signal for a sovereign client, not
 * an omission. (03-UI-UX-BLUEPRINT §5.2)
 */
export function canRenderImagery(project: {
  imageryPermission: string
  /**
   * REQUIRED. Not optional, and not nullable.
   *
   * An earlier draft accepted `clientOrg?: … | null` and treated its absence
   * as "no clearance needed" — which fails OPEN precisely when the caller
   * forgot to join the client relation. For a portfolio containing a naval
   * base and a border-guard headquarters, a forgotten `include` must never be
   * the difference between withholding and publishing imagery.
   */
  clientOrg: { isDefence: boolean; isGovernment: boolean } | null | undefined
  clearanceMediaId?: string | null
}): boolean {
  if (project.imageryPermission !== 'GRANTED') return false

  // Fail closed: without the client relation we cannot know whether the
  // stricter defence rule applies, so we assume it does.
  if (project.clientOrg === null || project.clientOrg === undefined) return false

  const needsClearance = project.clientOrg.isDefence || project.clientOrg.isGovernment
  if (needsClearance && (project.clearanceMediaId ?? null) === null) return false

  return true
}

/**
 * Whether an organisation's mark may be displayed.
 *
 * Displaying Bangladesh Army, Navy or BGB insignia without written permission
 * is a real risk. The safe state is the default state at every layer.
 */
export function canRenderLogo(org: { logoMediaId: string | null; logoUsageRights: string }): boolean {
  return org.logoMediaId !== null && org.logoUsageRights === 'GRANTED'
}

/**
 * Fields an admin caller may write, by role.
 *
 * Deliberate asymmetry: only OWNER may change the four fields that encode
 * legal and ethical commitments. An EDITOR helping with content entry must not
 * be able to mark a defence project's imagery as cleared — that is a
 * real-world decision with real-world consequences, not a content decision.
 *
 * Least privilege applied to the fields that carry consequence, rather than
 * only to the CRUD verbs. (§4.3)
 */
export const OWNER_ONLY_FIELDS = [
  'textPermission',
  'imageryPermission',
  'clearanceMediaId',
  'consentStatus',
  'consentDocumentId',
  'logoUsageRights',
] as const

export type OwnerOnlyField = (typeof OWNER_ONLY_FIELDS)[number]

export function assertMayWriteFields(scope: ViewerScope, fields: readonly string[]): void {
  if (!isAdminScope(scope)) {
    throw new Error('Write attempted with a public scope')
  }
  if (scope.role === 'OWNER') return

  const restricted = fields.filter((field) => (OWNER_ONLY_FIELDS as readonly string[]).includes(field))

  if (restricted.length > 0) {
    throw new Error(
      `Role ${scope.role} may not modify permission or consent fields: ${restricted.join(', ')}`,
    )
  }
}

export function canPublish(scope: ViewerScope): boolean {
  return isAdminScope(scope) && (scope.role === 'OWNER' || scope.role === 'EDITOR')
}
