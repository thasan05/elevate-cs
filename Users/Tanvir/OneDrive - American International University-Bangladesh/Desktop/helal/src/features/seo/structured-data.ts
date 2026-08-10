import { clientEnv } from '@/lib/env'

import { IDENTITY, personId, websiteId } from '@/lib/identity'

/**
 * JSON-LD builders.
 *
 * GENERATED FROM DATA, NEVER HAND-AUTHORED PER PAGE. Hand-maintained
 * structured data drifts from the visible content within months, and
 * structured data that contradicts the page is a penalty risk rather than a
 * neutral one. Validity is asserted in CI — a build that emits invalid JSON-LD
 * fails.
 *
 * The graph is built around ONE canonical `Person` node with a stable `@id`.
 * Every other node references it rather than restating it, so there is exactly
 * one place the person is described.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §8.1, §8.3
 */

const SITE_URL = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')

type JsonLd = Record<string, unknown>

/**
 * The canonical Person node. Emitted once, on the home page.
 *
 * Every corroborating claim here — alumniOf, memberOf, knowsAbout, sameAs —
 * exists to separate this individual from the namesake architect. The
 * institutions are the load-bearing part: a name is a weak signal, a name
 * connected to BUET and PMI is a strong one.
 */
export function personNode(): JsonLd {
  return {
    '@type': 'Person',
    '@id': personId(SITE_URL),
    name: IDENTITY.name,
    jobTitle: IDENTITY.jobTitle,
    description: `${IDENTITY.discipline} based in ${IDENTITY.locality}, ${IDENTITY.country}.`,
    url: `${SITE_URL}/`,
    worksFor: { '@type': 'Organization', name: IDENTITY.worksFor },
    alumniOf: IDENTITY.alumniOf.map((institution) => ({
      '@type': 'CollegeOrUniversity',
      name: institution.name,
      ...('shortName' in institution ? { alternateName: institution.shortName } : {}),
    })),
    memberOf: IDENTITY.memberOf.map((organisation) => ({
      '@type': 'Organization',
      name: organisation.name,
    })),
    knowsAbout: [...IDENTITY.knowsAbout],
    address: {
      '@type': 'PostalAddress',
      // Locality and country only. The résumé's address is residential and is
      // never published. (02-DESIGN-SYSTEM.md §13.6)
      addressLocality: IDENTITY.locality,
      addressCountry: 'BD',
    },
    sameAs: [...IDENTITY.sameAs],
  }
}

export function websiteNode(): JsonLd {
  return {
    '@type': 'WebSite',
    '@id': websiteId(SITE_URL),
    url: `${SITE_URL}/`,
    name: `${IDENTITY.name} — ${IDENTITY.discipline}`,
    inLanguage: 'en-GB',
    publisher: { '@id': personId(SITE_URL) },
    // Enables a sitelinks search box.
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

export interface ProjectNodeInput {
  slug: string
  name: string
  scopeSummary: string | null
  locationDetail: string | null
  yearStart: number | null
  yearEnd: number | null
  clientName: string
  districtName: string
  updatedAt: Date
  /** Only supplied when imagery permission has been cleared. */
  imageUrl?: string
  imageAlt?: string
}

/**
 * A delivered project.
 *
 * `CreativeWork` rather than a more specific type: he DELIVERED these
 * buildings for clients, he does not own or design them. Marking them up as
 * owned works, or as an architect's portfolio, would be an overclaim — and
 * overclaiming to a procurement officer is the one thing this site cannot
 * afford. The role is expressed through `contributor`, not `creator`.
 */
export function projectNode(input: ProjectNodeInput): JsonLd {
  const node: JsonLd = {
    '@type': 'CreativeWork',
    '@id': `${SITE_URL}/work/${input.slug}#project`,
    name: input.name,
    url: `${SITE_URL}/work/${input.slug}`,
    contributor: { '@id': personId(SITE_URL) },
    dateModified: input.updatedAt.toISOString(),
    inLanguage: 'en-GB',
    ...(input.scopeSummary === null ? {} : { description: input.scopeSummary }),
    ...(input.locationDetail === null
      ? {}
      : {
          locationCreated: {
            '@type': 'Place',
            name: input.locationDetail,
            address: {
              '@type': 'PostalAddress',
              addressRegion: input.districtName,
              addressCountry: 'BD',
            },
          },
        }),
  }

  // Years are omitted when unknown rather than guessed. The résumé dates
  // employment, not projects; a fabricated `dateCreated` in machine-readable
  // markup is a fabrication that is trivially checkable.
  if (input.yearStart !== null) {
    node.dateCreated = String(input.yearStart)
    if (input.yearEnd !== null) node.temporalCoverage = `${String(input.yearStart)}/${String(input.yearEnd)}`
  }

  // Only when clearance exists — the same permission gate as the page itself.
  if (input.imageUrl !== undefined) {
    node.image = {
      '@type': 'ImageObject',
      url: input.imageUrl,
      ...(input.imageAlt === undefined ? {} : { caption: input.imageAlt }),
    }
  }

  return node
}

export interface CareerRoleInput {
  title: string
  organisationName: string
  startDate: Date
  endDate: Date | null
}

/** Employment history, attached to the canonical Person. */
export function occupationNodes(roles: CareerRoleInput[]): JsonLd[] {
  return roles.map((role) => ({
    '@type': 'OrganizationRole',
    roleName: role.title,
    startDate: role.startDate.toISOString().slice(0, 10),
    ...(role.endDate === null ? {} : { endDate: role.endDate.toISOString().slice(0, 10) }),
    memberOf: { '@type': 'Organization', name: role.organisationName },
  }))
}

export interface BreadcrumbSegment {
  name: string
  path: string
}

export function breadcrumbNode(segments: BreadcrumbSegment[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: segments.map((segment, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: segment.name,
      item: `${SITE_URL}${segment.path}`,
    })),
  }
}

export interface FaqEntry {
  question: string
  answer: string
}

/**
 * Contact-page FAQ.
 *
 * The highest-ROI structured data on this site: genuinely eligible for rich
 * results, and the questions it answers — scope of engagement, geography,
 * confidentiality — are exactly what a procurement officer searches for.
 */
export function faqNode(entries: FaqEntry[]): JsonLd {
  return {
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  }
}

/**
 * Assembles nodes into a single `@graph`.
 *
 * One script tag per page rather than several: multiple disconnected blocks
 * cannot cross-reference by `@id`, which is the whole mechanism holding the
 * identity together.
 */
export function buildGraph(nodes: JsonLd[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes })
}

/**
 * Escapes the JSON for safe embedding in a `<script>` element.
 *
 * A `</script>` sequence inside any string value — a project name, an FAQ
 * answer — would terminate the element early and everything after it becomes
 * live markup. This is a genuine XSS vector in JSON-LD and it is routinely
 * missed, because the payload arrives through content rather than through a
 * request.
 */
export function serialiseForScript(json: string): string {
  return json.replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
}
