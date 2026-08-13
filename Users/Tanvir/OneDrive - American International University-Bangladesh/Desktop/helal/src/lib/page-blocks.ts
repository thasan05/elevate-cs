/**
 * The editable prose on each public page.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHAT BELONGS HERE AND WHAT BELONGS IN THE DATABASE
 *
 * The SHAPE of a page is a design decision: that About has five chapters, in
 * that order, each with a margin note of résumé-traceable facts beside it.
 * That is not content and the client must not be able to change it by typing
 * — it is the argument the page makes, and it was settled in Phase 3.
 *
 * The WORDS are content. They are his, they will change, and needing a
 * developer to change them is exactly the failure a CMS exists to prevent.
 *
 * So the blocks are declared in code and their text is stored in
 * `page_content`. The admin renders one labelled textarea per block, which is
 * a form somebody can actually use — as opposed to a list of thirty opaque
 * keys, which is what storing the structure in the database would produce.
 *
 * Lives in `lib` rather than beside the pages that use it because both the
 * admin and the public routes need it, and the import-boundary rule forbids
 * one feature reaching into another. It qualifies: this is declarative data
 * with no dependencies, which is exactly what `lib` is for.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * ── THE FALLBACKS ARE LOAD-BEARING ───────────────────────────────────────
 * Every block carries the text currently hard-coded into the page. A page must
 * render if its row is missing, if a key is renamed, or if the database is
 * restored from before a block existed — a public page that goes blank because
 * a CMS row is absent is a far worse failure than one showing slightly old
 * copy.
 *
 * The placeholders are marked, and they are marked in the admin too, so the
 * client can see at a glance which passages are still waiting on him.
 */

export interface PageBlock {
  id: string
  label: string
  /** Shown under the field. What this passage is FOR, not how to type it. */
  help: string
  /** Rendered when nothing is stored. See above. */
  fallback: string
  /** Long-form gets a taller field. */
  multiline?: boolean
}

export interface PageDefinition {
  key: string
  title: string
  /** Where this appears, so the editor can go and look at it. */
  path: string
  description: string
  blocks: PageBlock[]
}

const PLACEHOLDER = '[PLACEHOLDER — interview]'

export const PAGE_DEFINITIONS: PageDefinition[] = [
  {
    key: 'about',
    title: 'About',
    path: '/about',
    description:
      'Five chapters, in order. The margin notes beside each are drawn from the résumé and are edited with the career and project records, not here.',
    blocks: [
      {
        id: 'headline',
        label: 'Opening line',
        help: 'The first thing on the page, set very large. One sentence — it has to carry on its own.',
        fallback: 'I build things that have to last.',
      },
      {
        id: 'chapter-01',
        label: 'Chapter 01 — Formation',
        help: 'BUET, and the first sites. What the classroom does not teach.',
        fallback: `${PLACEHOLDER} BUET, and the first sites. What the classroom does not teach.`,
        multiline: true,
      },
      {
        id: 'chapter-02',
        label: 'Chapter 02 — The trade',
        help: 'Learning to build — Apan Builders, then VOLUMEZERO.',
        fallback: `${PLACEHOLDER} Learning to build — Apan Builders, then VOLUMEZERO.`,
        multiline: true,
      },
      {
        id: 'chapter-03',
        label: 'Chapter 03 — Learning to operate',
        help: 'The COO transition at AWR, and the Executive MBA taken alongside it.',
        fallback: `${PLACEHOLDER} The COO transition at AWR, and the Executive MBA taken alongside it.`,
        multiline: true,
      },
      {
        id: 'chapter-04',
        label: 'Chapter 04 — What I believe',
        help: 'Sustainable construction, servant leadership, and what he holds himself to.',
        fallback: `${PLACEHOLDER} Sustainable construction, servant leadership, and what he holds himself to.`,
        multiline: true,
      },
      {
        id: 'chapter-05',
        label: 'Chapter 05 — What comes next',
        help: 'Edison Real Estate, and where this is going.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
    ],
  },
  {
    key: 'leadership',
    title: 'Leadership',
    path: '/leadership',
    description:
      'Each clause is a position, with a line of evidence beneath it. The evidence lines come from the résumé and are not edited here.',
    blocks: [
      {
        id: 'philosophy',
        label: 'Philosophy',
        help: 'His position on servant and authentic leadership, in his own words.',
        fallback: `${PLACEHOLDER} His stated position on servant and authentic leadership, in his own words.`,
        multiline: true,
      },
      {
        id: 'decision-making',
        label: 'Decision-making',
        help: 'How a call gets made when the information is incomplete.',
        fallback: `${PLACEHOLDER} How a call gets made when the information is incomplete.`,
        multiline: true,
      },
      {
        id: 'management-style',
        label: 'Management style',
        help: 'How he runs a team day to day.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
      {
        id: 'project-governance',
        label: 'Project governance',
        help: 'How progress is tracked and reported.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
      {
        id: 'stakeholder-management',
        label: 'Stakeholder management',
        help: 'Landowners, ministries and private firms.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
      {
        id: 'risk-management',
        label: 'Risk management',
        help: 'Quality assurance, testing and safety on site.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
      {
        id: 'team-leadership',
        label: 'Team leadership',
        help: 'Building and keeping a team.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
      {
        id: 'professional-values',
        label: 'Professional values',
        help: 'Sustainable construction, and what he holds to regardless of the contract.',
        fallback: PLACEHOLDER,
        multiline: true,
      },
    ],
  },
]

export function findPageDefinition(key: string): PageDefinition | undefined {
  return PAGE_DEFINITIONS.find((definition) => definition.key === key)
}

/** Whether a passage is still the placeholder, so the admin can flag it. */
export function isPlaceholder(text: string): boolean {
  return text.includes(PLACEHOLDER)
}
