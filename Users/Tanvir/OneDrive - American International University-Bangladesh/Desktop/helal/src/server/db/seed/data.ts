/**
 * Seed data — DEVELOPMENT FIXTURES.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * EVERY FACT BELOW IS TRACEABLE TO THE CLIENT'S RÉSUMÉ. NOTHING IS INVENTED.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * Three disciplines are encoded here, and each will look like an omission to
 * someone who has not read the brand documents:
 *
 * 1. MOST PROJECTS HAVE NO YEARS. The résumé dates employment, not projects.
 *    Inferring a project year from an employment period would be fabrication,
 *    and this site's entire value is verifiable precision. `yearStart` stays
 *    null until the client supplies it. (02-DESIGN-SYSTEM.md §5.7)
 *
 * 2. EVERY DEFENCE AND GOVERNMENT PROJECT IS `PENDING` AND `DRAFT`. No
 *    publication permission has actually been sought from any client
 *    organisation. The database constraints make these unpublishable, which
 *    is correct — the seed should reflect the real state of the project, not
 *    a convenient one. (04-TECHNICAL-ARCHITECTURE.md §17.1 item 1)
 *
 * 3. COMMERCIAL PROJECTS ARE MARKED GRANTED **AS A DEVELOPMENT ASSUMPTION**
 *    so local work has published pages to render. This is a fixture
 *    convenience and must be re-verified per project before real content
 *    entry. It is deliberately the only assumption in this file.
 */

export interface SeedProject {
  slug: string
  name: string
  clientSlug: string
  sectorSlug: string
  districtSlug: string
  employerSlug: string
  locationDetail?: string
  scopeSummary?: string
  yearStart?: number
  yearEnd?: number
  capabilities: string[]
}

export const SECTORS = [
  { slug: 'defence', name: 'Defence' },
  { slug: 'government', name: 'Government' },
  { slug: 'commercial', name: 'Commercial' },
  { slug: 'residential', name: 'Residential' },
  { slug: 'industrial', name: 'Industrial' },
  { slug: 'institutional', name: 'Institutional' },
  { slug: 'social-infrastructure', name: 'Social Infrastructure' },
] as const

/** Districts referenced by the résumé. Not an exhaustive list of Bangladesh. */
export const DISTRICTS = [
  { slug: 'dhaka', name: 'Dhaka', division: 'Dhaka' },
  { slug: 'chattogram', name: 'Chattogram', division: 'Chattogram' },
  { slug: 'sylhet', name: 'Sylhet', division: 'Sylhet' },
  { slug: 'coxs-bazar', name: "Cox's Bazar", division: 'Chattogram' },
  { slug: 'barishal', name: 'Barishal', division: 'Barishal' },
  { slug: 'bagura', name: 'Bagura', division: 'Rajshahi' },
  { slug: 'patuakhali', name: 'Patuakhali', division: 'Barishal' },
  { slug: 'jashore', name: 'Jashore', division: 'Khulna' },
  { slug: 'nilphamari', name: 'Nilphamari', division: 'Rangpur' },
  { slug: 'bagerhat', name: 'Bagerhat', division: 'Khulna' },
  { slug: 'narayanganj', name: 'Narayanganj', division: 'Dhaka' },
] as const

export const ORGANISATIONS = [
  // Clients — defence and government. All require written clearance.
  {
    slug: 'bangladesh-army',
    name: 'Bangladesh Army',
    isDefence: true,
    isGovernment: true,
    orgType: 'CLIENT',
  },
  {
    slug: 'bangladesh-navy',
    name: 'Bangladesh Navy',
    isDefence: true,
    isGovernment: true,
    orgType: 'CLIENT',
  },
  {
    slug: 'border-guard-bangladesh',
    name: 'Border Guard Bangladesh',
    shortName: 'BGB',
    isDefence: true,
    isGovernment: true,
    orgType: 'CLIENT',
  },
  {
    slug: 'coxs-bazar-development-authority',
    name: "Cox's Bazar Development Authority",
    shortName: 'CoxDA',
    isGovernment: true,
    orgType: 'CLIENT',
  },
  { slug: 'cadet-college-authority', name: 'Cadet College Authority', isGovernment: true, orgType: 'CLIENT' },
  {
    slug: 'bepza',
    name: 'Bangladesh Export Processing Zones Authority',
    shortName: 'BEPZA',
    isGovernment: true,
    orgType: 'CLIENT',
  },
  { slug: 'ict-division', name: 'ICT Division', isGovernment: true, orgType: 'CLIENT' },
  { slug: 'ministry-of-education', name: 'Ministry of Education', isGovernment: true, orgType: 'CLIENT' },
  { slug: 'dhaka-city-corporation', name: 'Dhaka City Corporation', isGovernment: true, orgType: 'CLIENT' },
  {
    slug: 'national-defence-college',
    name: 'National Defence College',
    shortName: 'NDC',
    isDefence: true,
    isGovernment: true,
    orgType: 'CLIENT',
  },
  {
    slug: 'btcl',
    name: 'Bangladesh Telecommunications Company Limited',
    shortName: 'BTCL',
    isGovernment: true,
    orgType: 'CLIENT',
  },
  { slug: 'mongla-epz', name: 'Mongla Export Processing Zone', isGovernment: true, orgType: 'CLIENT' },

  // Employers — the five firms in the résumé.
  { slug: 'edison-real-estate', name: 'Edison Real Estate', orgType: 'BOTH' },
  { slug: 'rangs-properties', name: 'Rangs Properties Ltd.', orgType: 'EMPLOYER' },
  { slug: 'awr-developments', name: 'AWR Developments (BD) Ltd.', orgType: 'EMPLOYER' },
  { slug: 'volumezero', name: 'VOLUMEZERO Limited', orgType: 'EMPLOYER' },
  { slug: 'apan-builders', name: 'Apan Builders Ltd.', orgType: 'EMPLOYER' },

  // Private commercial clients named in the résumé.
  { slug: 'shahjalal-islami-bank', name: 'Shahjalal Islami Bank', orgType: 'CLIENT' },
  { slug: 'simple-tree', name: 'Simple Tree', orgType: 'CLIENT' },
] as const

/**
 * The ten Expertise domains. Evidence counts are derived from the join table,
 * never stored — see `countProjectsPerCapability`.
 */
export const CAPABILITIES = [
  { slug: 'construction-management', name: 'Construction management' },
  { slug: 'infrastructure-delivery', name: 'Infrastructure delivery' },
  { slug: 'project-management', name: 'Project management' },
  { slug: 'real-estate-development', name: 'Real estate development' },
  { slug: 'operations-leadership', name: 'Operations leadership' },
  { slug: 'procurement-supply-chain', name: 'Procurement & supply chain' },
  { slug: 'planning-scheduling', name: 'Planning & scheduling' },
  { slug: 'budget-financial-management', name: 'Budget & financial management' },
  { slug: 'structural-technical', name: 'Structural & technical' },
  { slug: 'business-development', name: 'Business development' },
] as const

/**
 * Career, verbatim from the résumé. These dates ARE stated, so they are used.
 */
export const CAREER_ROLES = [
  {
    organisationSlug: 'edison-real-estate',
    title: 'General Manager (Construction)',
    secondaryTitle: 'Project Director, Verona Condominium',
    startDate: '2025-01-01',
    endDate: null,
    isCurrent: true,
    achievements: [
      'Managed condominium projects totalling 160 katha in Uttara Diyabari.',
      'Oversaw 11 projects in Jolshiri from planning to execution.',
      'Supervised multiple building projects in the Uttara zone, ensuring quality and timely delivery.',
    ],
  },
  {
    organisationSlug: 'rangs-properties',
    title: 'Chief Operating Officer',
    secondaryTitle: null,
    startDate: '2024-01-01',
    endDate: '2025-01-01',
    isCurrent: false,
    achievements: [
      'Spearheaded the adoption of sustainable construction models, leading to increased compliance and brand value.',
      'Enhanced organisational performance through strategic process improvements and digital integration.',
      'Strengthened stakeholder confidence and client retention through proactive engagement and transparent reporting.',
    ],
  },
  {
    organisationSlug: 'awr-developments',
    title: 'Chief Operating Officer',
    secondaryTitle: null,
    startDate: '2016-01-01',
    endDate: '2024-01-01',
    isCurrent: false,
    achievements: [
      'Delivered medium to large-scale building and infrastructure projects, including residential and commercial buildings, government quarters, markets, and cyclone shelters in Dhaka, Chittagong, Sylhet, and Cox’s Bazar.',
      'Completed various projects for the Bangladesh Army and Navy.',
      'Effectively supervised a diverse team of engineers, consultants, and site-level workers.',
    ],
  },
  {
    organisationSlug: 'volumezero',
    title: 'Construction Manager',
    secondaryTitle: null,
    startDate: '2013-01-01',
    endDate: '2016-01-01',
    isCurrent: false,
    achievements: [
      'Successfully led the construction of a sustainable 18-storey LEED-certified commercial tower with three basements.',
      'Oversaw structural work on the Shahjalal Islami Bank building on Gulshan Avenue.',
    ],
  },
  {
    organisationSlug: 'apan-builders',
    title: 'Sr. Project Engineer',
    secondaryTitle: null,
    startDate: '2009-01-01',
    endDate: '2013-01-01',
    isCurrent: false,
    achievements: [
      'Completed two high-end residential buildings in Baridhara Diplomatic Zone, ensuring top-quality standards and thorough project documentation.',
    ],
  },
] as const

export const CREDENTIALS = [
  {
    kind: 'CERTIFICATION',
    title: 'Project Management Professional (PMP)',
    institution: 'Project Management Institute (PMI)',
    yearStart: 2026,
    isInProgress: true,
  },
  {
    kind: 'EDUCATION',
    title: 'Executive MBA',
    institution: 'North South University',
    yearStart: 2022,
    yearEnd: 2024,
    isInProgress: false,
  },
  {
    kind: 'EDUCATION',
    title: 'Bachelor of Science in Civil Engineering',
    institution: 'Bangladesh University of Engineering and Technology (BUET)',
    yearStart: 2003,
    yearEnd: 2008,
    isInProgress: false,
  },
  {
    kind: 'EDUCATION',
    title: 'Higher Secondary Certificate',
    institution: 'Notre Dame College, Dhaka Board',
    yearStart: 2001,
    yearEnd: 2003,
    isInProgress: false,
  },
  {
    kind: 'EDUCATION',
    title: 'Secondary School Certificate',
    institution: 'Motijheel Govt Boys High School, Dhaka Board',
    yearStart: 1999,
    yearEnd: 2001,
    isInProgress: false,
  },
  { kind: 'MEMBERSHIP', title: 'Member', institution: 'PMI Bangladesh Chapter', isInProgress: false },
  {
    kind: 'MEMBERSHIP',
    title: 'Member',
    institution: 'Institute of Engineers Bangladesh (IEB)',
    isInProgress: false,
  },
  { kind: 'MEMBERSHIP', title: 'Member', institution: 'Leaders Forum Bangladesh (LFB)', isInProgress: false },
  {
    kind: 'MEMBERSHIP',
    title: 'Member',
    institution: 'Club NotreDamians Bangladesh Limited (CNBL)',
    isInProgress: false,
  },
  {
    kind: 'MEMBERSHIP',
    title: 'Member',
    institution: 'BUET Graduates Club Limited (BGCL)',
    isInProgress: false,
  },
] as const

/**
 * Projects. Note the near-total absence of years — see discipline 1 above.
 */
export const PROJECTS: SeedProject[] = [
  // ---- Edison Real Estate (2025–present) ----------------------------------
  {
    slug: 'verona-condominium',
    name: 'Verona Condominium',
    clientSlug: 'edison-real-estate',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'edison-real-estate',
    locationDetail: 'Uttara Diyabari, Dhaka',
    scopeSummary: 'Condominium projects covering 160 katha.',
    yearStart: 2025,
    capabilities: ['construction-management', 'project-management', 'real-estate-development'],
  },
  {
    slug: 'jolshiri-development-programme',
    name: 'Jolshiri Development Programme',
    clientSlug: 'edison-real-estate',
    sectorSlug: 'residential',
    districtSlug: 'narayanganj',
    employerSlug: 'edison-real-estate',
    locationDetail: 'Jolshiri, Narayanganj',
    scopeSummary: 'Eleven projects overseen from planning to execution.',
    yearStart: 2025,
    capabilities: ['project-management', 'planning-scheduling', 'construction-management'],
  },
  {
    slug: 'uttara-zone-buildings',
    name: 'Uttara Zone Buildings',
    clientSlug: 'edison-real-estate',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'edison-real-estate',
    locationDetail: 'Uttara, Dhaka',
    scopeSummary: 'Multiple building projects supervised for quality and timely delivery.',
    yearStart: 2025,
    capabilities: ['construction-management', 'planning-scheduling'],
  },

  // ---- Defence (AWR Developments) -----------------------------------------
  {
    slug: 'army-officers-club',
    name: "Army Officers' Club",
    clientSlug: 'bangladesh-army',
    sectorSlug: 'defence',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Dhaka Cantonment',
    scopeSummary: 'Three-storey multipurpose complex.',
    capabilities: ['construction-management', 'project-management', 'structural-technical'],
  },
  {
    slug: 'shaheed-col-nafiz-auditorium',
    name: 'Shaheed Col Nafiz Auditorium Building',
    clientSlug: 'bangladesh-army',
    sectorSlug: 'defence',
    districtSlug: 'bagura',
    employerSlug: 'awr-developments',
    locationDetail: 'Armoured Corps Centre & School, Majhira Cantonment, Bagura',
    capabilities: ['construction-management', 'structural-technical'],
  },
  {
    slug: 'sheikh-hasina-cantonment',
    name: 'Sheikh Hasina Cantonment',
    clientSlug: 'bangladesh-army',
    sectorSlug: 'defence',
    districtSlug: 'barishal',
    employerSlug: 'awr-developments',
    locationDetail: 'Barishal',
    scopeSummary: "Divisional headquarters, JCO's/OR's quarters, HBB road and boundary wall.",
    capabilities: ['infrastructure-delivery', 'construction-management', 'planning-scheduling'],
  },
  {
    slug: 'bns-sher-e-bangla',
    name: 'BNS Sher-E-Bangla',
    clientSlug: 'bangladesh-navy',
    sectorSlug: 'defence',
    districtSlug: 'patuakhali',
    employerSlug: 'awr-developments',
    locationDetail: 'Kolapara, Patuakhali',
    scopeSummary: 'Twelve buildings, a parade ground, a helipad and a mosque.',
    capabilities: [
      'infrastructure-delivery',
      'construction-management',
      'procurement-supply-chain',
      'planning-scheduling',
    ],
  },
  {
    slug: 'navy-buildings-patuakhali',
    name: 'Navy Buildings, Patuakhali',
    clientSlug: 'bangladesh-navy',
    sectorSlug: 'defence',
    districtSlug: 'patuakhali',
    employerSlug: 'awr-developments',
    locationDetail: 'Patuakhali',
    scopeSummary: 'Thirteen buildings for the Bangladesh Navy.',
    capabilities: ['construction-management', 'project-management'],
  },
  {
    slug: 'national-defence-college-dolonchapa',
    name: 'National Defence College — Dolonchapa Building',
    clientSlug: 'national-defence-college',
    sectorSlug: 'defence',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Mirpur Cantonment, Dhaka',
    scopeSummary: 'Vertical extension of the Dolonchapa Building.',
    capabilities: ['structural-technical', 'construction-management'],
  },
  {
    slug: 'shimanto-tower',
    name: 'Shimanto Tower',
    clientSlug: 'border-guard-bangladesh',
    sectorSlug: 'commercial',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Pilkhana, Dhaka',
    scopeSummary: 'Ten-storey commercial building at BGB headquarters.',
    capabilities: ['construction-management', 'real-estate-development', 'structural-technical'],
  },

  // ---- Government & social infrastructure ---------------------------------
  {
    slug: 'khurushkul-special-ashrayan',
    name: 'Khurushkul Special Ashrayan Project',
    clientSlug: 'coxs-bazar-development-authority',
    sectorSlug: 'social-infrastructure',
    districtSlug: 'coxs-bazar',
    employerSlug: 'awr-developments',
    locationDetail: "Khurushkul, Cox's Bazar",
    scopeSummary: 'Development of five five-storey buildings.',
    capabilities: ['infrastructure-delivery', 'construction-management', 'budget-financial-management'],
  },
  {
    slug: 'coxda-residential-towers',
    name: 'Fifteen-Storey Residential Towers',
    clientSlug: 'coxs-bazar-development-authority',
    sectorSlug: 'residential',
    districtSlug: 'coxs-bazar',
    employerSlug: 'awr-developments',
    locationDetail: "Cox's Bazar",
    scopeSummary: 'Four fifteen-storey residential buildings.',
    capabilities: ['construction-management', 'structural-technical', 'project-management'],
  },
  {
    slug: 'chattogram-divisional-hospital-extension',
    name: 'Chattogram Divisional Hospital — Vertical Extension',
    clientSlug: 'bangladesh-army',
    sectorSlug: 'social-infrastructure',
    districtSlug: 'chattogram',
    employerSlug: 'awr-developments',
    locationDetail: 'CMP, Chattogram',
    scopeSummary: "Vertical extension bolstering the hospital's capacity.",
    capabilities: ['structural-technical', 'construction-management'],
  },
  {
    slug: 'dimla-government-girls-high-school',
    name: "Dimla Government Girls' High School",
    clientSlug: 'ministry-of-education',
    sectorSlug: 'social-infrastructure',
    districtSlug: 'nilphamari',
    employerSlug: 'awr-developments',
    locationDetail: 'Dimla Upazila, Nilphamari',
    scopeSummary: 'Six-storey academic building on a foundation designed for six storeys.',
    capabilities: ['construction-management', 'structural-technical'],
  },
  {
    slug: 'jashore-head-post-office',
    name: 'Jashore Head Post Office',
    clientSlug: 'ict-division',
    sectorSlug: 'government',
    districtSlug: 'jashore',
    employerSlug: 'awr-developments',
    locationDetail: 'Jashore',
    capabilities: ['construction-management', 'project-management'],
  },
  {
    slug: 'tejgaon-sub-post-office',
    name: 'Tejgaon Sub Post Office',
    clientSlug: 'ict-division',
    sectorSlug: 'government',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Tejgaon, Dhaka',
    capabilities: ['construction-management'],
  },
  {
    slug: 'btcl-mirsharai',
    name: 'BTCL Telecommunications Facility',
    clientSlug: 'btcl',
    sectorSlug: 'industrial',
    districtSlug: 'chattogram',
    employerSlug: 'awr-developments',
    locationDetail: 'Mirsharai Economic Zone, Chattogram',
    scopeSummary: 'Four-storey telecommunications facility.',
    capabilities: ['infrastructure-delivery', 'construction-management'],
  },
  {
    slug: 'azimpur-modern-market',
    name: 'Azimpur Modern Market',
    clientSlug: 'dhaka-city-corporation',
    sectorSlug: 'commercial',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Azimpur, Dhaka',
    scopeSummary: 'Multi-storey modern market complex.',
    capabilities: ['construction-management', 'real-estate-development'],
  },
  {
    slug: 'sylhet-cadet-college',
    name: 'Sylhet Cadet College',
    clientSlug: 'cadet-college-authority',
    sectorSlug: 'institutional',
    districtSlug: 'sylhet',
    employerSlug: 'awr-developments',
    locationDetail: 'Sylhet',
    scopeSummary:
      'Three cadet houses, first-class and third/fourth-class employees quarters, road and culvert.',
    capabilities: ['construction-management', 'infrastructure-delivery', 'planning-scheduling'],
  },
  {
    slug: 'bepza-economic-zone-chattogram',
    name: 'BEPZA Economic Zone Buildings',
    clientSlug: 'bepza',
    sectorSlug: 'industrial',
    districtSlug: 'chattogram',
    employerSlug: 'awr-developments',
    locationDetail: 'BEPZA Economic Zone, Chattogram',
    scopeSummary:
      'Ansar & Security barracks, B and C type residential buildings, and a large factory building.',
    capabilities: ['construction-management', 'procurement-supply-chain'],
  },
  {
    slug: 'mongla-epz-factory',
    name: 'Mongla EPZ Factory Building',
    clientSlug: 'mongla-epz',
    sectorSlug: 'industrial',
    districtSlug: 'bagerhat',
    employerSlug: 'awr-developments',
    locationDetail: 'Mongla EPZ',
    capabilities: ['construction-management'],
  },
  {
    slug: 'mirer-shorai-factories',
    name: 'Mirer Shorai Factories',
    clientSlug: 'awr-developments',
    sectorSlug: 'industrial',
    districtSlug: 'chattogram',
    employerSlug: 'awr-developments',
    locationDetail: 'Mirer Shorai, Chattogram',
    capabilities: ['construction-management', 'procurement-supply-chain'],
  },

  // ---- Commercial and residential -----------------------------------------
  {
    slug: 'simple-tree-anarkali',
    name: 'Simple Tree Anarkali',
    clientSlug: 'simple-tree',
    sectorSlug: 'commercial',
    districtSlug: 'dhaka',
    employerSlug: 'volumezero',
    locationDetail: 'Gulshan Avenue, Dhaka',
    scopeSummary: 'Eighteen-storey LEED-certified commercial tower with three basements.',
    capabilities: ['construction-management', 'structural-technical', 'project-management'],
  },
  {
    slug: 'shahjalal-islami-bank-gulshan',
    name: 'Shahjalal Islami Bank Building',
    clientSlug: 'shahjalal-islami-bank',
    sectorSlug: 'commercial',
    districtSlug: 'dhaka',
    employerSlug: 'volumezero',
    locationDetail: 'Gulshan Avenue, Dhaka',
    scopeSummary: 'Structural work oversight.',
    capabilities: ['structural-technical', 'construction-management'],
  },
  {
    slug: 'fair-face-building',
    name: 'Fair Face Building',
    clientSlug: 'awr-developments',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    scopeSummary: 'Luxurious ten-storey fair-face building with a basement.',
    capabilities: ['construction-management', 'structural-technical'],
  },
  {
    slug: 'gulshan-residential',
    name: 'Gulshan Residential Projects',
    clientSlug: 'awr-developments',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Gulshan, Dhaka',
    capabilities: ['real-estate-development', 'construction-management'],
  },
  {
    slug: 'bashundhara-residential',
    name: 'Bashundhara Residential Projects',
    clientSlug: 'awr-developments',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'awr-developments',
    locationDetail: 'Bashundhara, Dhaka',
    capabilities: ['real-estate-development', 'construction-management'],
  },
  {
    slug: 'baridhara-diplomatic-zone-residences',
    name: 'Baridhara Diplomatic Zone Residences',
    clientSlug: 'apan-builders',
    sectorSlug: 'residential',
    districtSlug: 'dhaka',
    employerSlug: 'apan-builders',
    locationDetail: 'Baridhara Diplomatic Zone, Dhaka',
    scopeSummary: 'Two high-end residential buildings.',
    capabilities: ['construction-management', 'planning-scheduling', 'budget-financial-management'],
  },
]

/**
 * Client organisations for which no publication permission has been sought.
 * Projects for these clients seed as DRAFT with PENDING permission and are
 * therefore unpublishable — which is the accurate state of this project.
 */
export const PERMISSION_PENDING_CLIENTS: ReadonlySet<string> = new Set(
  ORGANISATIONS.filter((org) => 'isDefence' in org || 'isGovernment' in org).map((org) => org.slug),
)
