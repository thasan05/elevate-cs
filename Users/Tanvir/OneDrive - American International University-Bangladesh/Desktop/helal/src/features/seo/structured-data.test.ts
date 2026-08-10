import { beforeAll, describe, expect, it } from 'vitest'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_URL ??= 'https://test.example.com'
})

const { IDENTITY, personId } = await import('@/lib/identity')
const {
  breadcrumbNode,
  buildGraph,
  faqNode,
  occupationNodes,
  personNode,
  projectNode,
  serialiseForScript,
  websiteNode,
} = await import('./structured-data')

// Read from the environment rather than hardcoded. The unit-setup file
// supplies this value, and duplicating it here made the test assert against a
// constant the code no longer used — a test failing for a reason unrelated to
// what it was written to check.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')

describe('canonical person node', () => {
  it('carries the identity claims that disambiguate from the namesake', () => {
    const node = personNode()

    expect(node['@id']).toBe(`${SITE}/#person`)
    expect(node.name).toBe(IDENTITY.name)
    // The institutions do the disambiguation work; a name alone is a weak signal.
    expect(JSON.stringify(node.alumniOf)).toContain('BUET')
    expect(JSON.stringify(node.memberOf)).toContain('Institute of Engineers')
    expect(node.sameAs).toContain('https://www.linkedin.com/in/abu-helal-rashid-reza-01062057/')
  })

  it('NEVER exposes a street address', () => {
    // The résumé's address is residential. Publishing it is a personal-security
    // matter, and structured data is exactly the place it would leak unnoticed.
    const serialised = JSON.stringify(personNode())

    expect(serialised).not.toContain('streetAddress')
    expect(serialised).not.toContain('Shantibag')
    expect(serialised).not.toMatch(/\d{3,}\s+\w+\s+(road|street|lane)/i)
  })

  it('does not publish a personal email or phone number', () => {
    const serialised = JSON.stringify(personNode())
    expect(serialised).not.toMatch(/@gmail\.com/i)
    expect(serialised).not.toMatch(/\+?880\d{6,}/)
  })
})

describe('project node', () => {
  const base = {
    slug: 'bns-sher-e-bangla',
    name: 'BNS Sher-E-Bangla',
    scopeSummary: 'Twelve buildings, a parade ground, a helipad and a mosque.',
    locationDetail: 'Kolapara, Patuakhali',
    yearStart: null,
    yearEnd: null,
    clientName: 'Bangladesh Navy',
    districtName: 'Patuakhali',
    updatedAt: new Date('2026-08-01T00:00:00Z'),
  }

  it('marks him as contributor, never creator', () => {
    // He DELIVERED these buildings for clients. Marking them as owned or
    // designed works would be an overclaim, and overclaiming to a procurement
    // officer is the one thing this site cannot afford.
    const node = projectNode(base)

    expect(node.contributor).toEqual({ '@id': personId(SITE) })
    expect(node.creator).toBeUndefined()
    expect(node.author).toBeUndefined()
  })

  it('OMITS dates rather than guessing them', () => {
    // The résumé dates employment, not projects. A fabricated `dateCreated` in
    // machine-readable markup is a fabrication that is trivially checkable.
    const node = projectNode(base)

    expect(node.dateCreated).toBeUndefined()
    expect(node.temporalCoverage).toBeUndefined()
  })

  it('includes dates when they are actually known', () => {
    const node = projectNode({ ...base, yearStart: 2021, yearEnd: 2023 })

    expect(node.dateCreated).toBe('2021')
    expect(node.temporalCoverage).toBe('2021/2023')
  })

  it('omits imagery unless a cleared URL is supplied', () => {
    expect(projectNode(base).image).toBeUndefined()
    expect(projectNode({ ...base, imageUrl: `${SITE}/a.avif` }).image).toBeDefined()
  })
})

describe('graph assembly', () => {
  it('emits a single graph whose nodes cross-reference by @id', () => {
    const graph = JSON.parse(buildGraph([personNode(), websiteNode()])) as {
      '@context': string
      '@graph': Record<string, unknown>[]
    }

    expect(graph['@context']).toBe('https://schema.org')
    expect(graph['@graph']).toHaveLength(2)

    const website = graph['@graph'][1]
    expect(website?.publisher).toEqual({ '@id': `${SITE}/#person` })
  })

  it('builds ordered breadcrumbs', () => {
    const node = breadcrumbNode([
      { name: 'Work', path: '/work' },
      { name: 'Defence', path: '/work?sector=defence' },
    ])
    const items = node.itemListElement as { position: number; name: string }[]

    expect(items.map((item) => item.position)).toEqual([1, 2])
    expect(items[0]?.name).toBe('Work')
  })

  it('builds occupation nodes with an open end date for the current role', () => {
    const nodes = occupationNodes([
      {
        title: 'General Manager',
        organisationName: 'Edison Real Estate',
        startDate: new Date('2025-01-01'),
        endDate: null,
      },
    ])

    expect(nodes[0]?.startDate).toBe('2025-01-01')
    expect(nodes[0]?.endDate).toBeUndefined()
  })
})

describe('script embedding safety', () => {
  it('NEUTRALISES A SCRIPT-CLOSING SEQUENCE INSIDE CONTENT', () => {
    // A project name or FAQ answer containing `</script>` would otherwise
    // terminate the element early and turn everything after it into live
    // markup. A genuine XSS vector that arrives through content, not through a
    // request — which is why it is so routinely missed.
    const graph = buildGraph([
      faqNode([{ question: 'Do you work outside Dhaka?', answer: '</script><img src=x onerror=alert(1)>' }]),
    ])

    const safe = serialiseForScript(graph)

    expect(safe).not.toContain('</script>')
    expect(safe).not.toContain('<img')
    expect(safe).toContain('\\u003c')
  })

  it('survives a round trip through JSON.parse', () => {
    const graph = buildGraph([faqNode([{ question: 'A & B?', answer: 'Yes <today>' }])])
    const safe = serialiseForScript(graph)

    // The escapes are JSON string escapes, so the payload stays valid JSON —
    // consumers parse it identically.
    expect(() => JSON.parse(safe) as unknown).not.toThrow()
  })
})
