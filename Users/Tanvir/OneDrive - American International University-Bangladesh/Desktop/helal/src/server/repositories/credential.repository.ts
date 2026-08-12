import 'server-only'

import { db } from '@/server/db/client'

import { isAdminScope, PUBLIC_SCOPE, visibleWhere, type ViewerScope } from './scope'

/**
 * Credentials — education, certification, memberships.
 *
 * BUET, North South University, PMI and IEB do most of the entity-
 * disambiguation work for this site: a name is a weak signal, a name connected
 * to those institutions is a strong one, and a second professional shares this
 * exact name. (P2 §9.9)
 *
 * `isInProgress` travels with the row because the renderer must be able to say
 * so. The PMP is listed on the résumé as "(2026)"; if it is not yet held it
 * must not read as held, and the schema already refuses an end year on an
 * in-progress credential.
 */
export async function listCredentials(scope: ViewerScope = PUBLIC_SCOPE) {
  return db.credential.findMany({
    where: visibleWhere(scope),
    select: {
      id: true,
      kind: true,
      title: true,
      institution: true,
      yearStart: true,
      yearEnd: true,
      isInProgress: true,
    },
    orderBy: { sortRank: 'asc' },
  })
}

export type Credential = Awaited<ReturnType<typeof listCredentials>>[number]

/**
 * Admin listing — every credential, including drafts and the ones the public
 * filter hides.
 *
 * Ordered by `sortRank` like the public list, so what the editor drags into
 * order is what a visitor sees. A separate ordering here would make the
 * arrangement they can see untestable against the arrangement that ships.
 */
export async function listCredentialsForAdmin(scope: ViewerScope) {
  if (!isAdminScope(scope)) throw new Error('listCredentialsForAdmin requires an admin scope')

  return db.credential.findMany({
    where: { deletedAt: null },
    orderBy: [{ kind: 'asc' }, { sortRank: 'asc' }],
  })
}

export async function getCredentialForAdmin(scope: ViewerScope, id: string) {
  if (!isAdminScope(scope)) throw new Error('getCredentialForAdmin requires an admin scope')

  return db.credential.findFirst({ where: { id, deletedAt: null } })
}

export type AdminCredential = NonNullable<Awaited<ReturnType<typeof getCredentialForAdmin>>>
