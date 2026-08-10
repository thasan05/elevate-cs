/**
 * Canonical professional identity.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * THE PRIMARY SEO OBJECTIVE OF THIS SITE IS ENTITY DISAMBIGUATION, NOT
 * KEYWORD RANKING.
 *
 * A second professional shares this exact name — an architect associated with
 * a different firm. A visitor arriving from a search result may not be certain
 * they have the right person, and a search engine has no reason to distinguish
 * them unless we assert it.
 *
 * Every mechanism below serves that one goal: a single `Person` node with a
 * stable `@id`, referenced by every page rather than repeated inconsistently,
 * corroborated by institutions the audience already recognises (BUET, North
 * South University, PMI, IEB), and accompanied everywhere by the discipline
 * and current role rather than the bare name.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * SINGLE SOURCE OF TRUTH. Nothing here is duplicated into a page, a template
 * or a social card. If a fact changes, it changes once.
 *
 * LIVES IN `lib/`, NOT `features/seo/`. It began in the SEO feature, and the
 * import-boundary rule caught it the moment the site footer needed the same
 * facts: a cross-feature import. That was the rule working correctly — this is
 * a shared constant with no domain behaviour, so it belongs in the pure layer
 * where every feature may reach it. (§2.3 rule 2)
 *
 * Reference: 02-DESIGN-SYSTEM.md §9.9, 04-TECHNICAL-ARCHITECTURE.md §8.1
 */

export const IDENTITY = {
  name: 'Abu Helal Rashid Reza',

  /**
   * Appended to the name in titles, social cards and structured data.
   * Never ship the bare name — it is the ambiguous form.
   */
  discipline: 'Civil Engineering & Construction Executive',

  jobTitle: 'General Manager (Construction) & Project Director',
  worksFor: 'Edison Real Estate',

  locality: 'Dhaka',
  country: 'Bangladesh',

  /**
   * Corroborating entities. These do most of the disambiguation work: a search
   * engine that has connected this Person to BUET and PMI has a far stronger
   * signal than one relying on a name string.
   */
  alumniOf: [
    { name: 'Bangladesh University of Engineering and Technology', shortName: 'BUET' },
    { name: 'North South University' },
  ],

  memberOf: [
    { name: 'Project Management Institute — Bangladesh Chapter' },
    { name: 'Institute of Engineers, Bangladesh' },
    { name: 'Leaders Forum Bangladesh' },
  ],

  knowsAbout: [
    'Construction management',
    'Infrastructure delivery',
    'Project management',
    'Real estate development',
    'Operations leadership',
    'Procurement and supply chain',
    'Sustainable construction',
    'Project governance',
    'Stakeholder management',
  ],

  /**
   * `sameAs` is the strongest disambiguation signal available.
   *
   * ONLY verified profiles belonging to THIS individual. Adding the namesake's
   * profile — or any unverified URL — would actively merge the two entities
   * and make the problem worse.
   */
  sameAs: ['https://www.linkedin.com/in/abu-helal-rashid-reza-01062057/'],

  /**
   * Contact details are intentionally absent from this file.
   *
   * The résumé's address is residential and the email is a personal Gmail.
   * Neither is publishable — Phase 2 §13.6 flags both, and publishing a home
   * address is a personal-security matter, not a branding one. Contact
   * information is served from the `settings` table once a professional
   * address and custom-domain email exist.
   */
} as const

/** `%s | Abu Helal Rashid Reza` */
export const TITLE_TEMPLATE = `%s | ${IDENTITY.name}` as const

/** Used on the home page, where the name leads. */
export const DEFAULT_TITLE = `${IDENTITY.name} — ${IDENTITY.discipline}, ${IDENTITY.locality}` as const

/**
 * Stable fragment identifier for the canonical Person node.
 *
 * Every page's JSON-LD references this `@id` rather than restating the person.
 * Repeating a Person object across 55 pages guarantees the copies drift, and
 * drifting structured data is worse than none.
 */
export function personId(siteUrl: string): string {
  return `${siteUrl.replace(/\/$/, '')}/#person`
}

export function websiteId(siteUrl: string): string {
  return `${siteUrl.replace(/\/$/, '')}/#website`
}
