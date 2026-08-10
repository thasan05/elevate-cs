# PHASE 4 — ENTERPRISE SOFTWARE ARCHITECTURE & TECHNICAL BLUEPRINT

## Abu Helal Rashid Reza — Executive Digital Presence

**Document status:** Engineering blueprint. No production code.
**Version:** 4.0
**Date:** 6 August 2026
**Depends on:** Phase 1 (Discovery/IA) · Phase 2 ([02-DESIGN-SYSTEM.md](02-DESIGN-SYSTEM.md)) · Phase 3 ([03-UI-UX-BLUEPRINT.md](03-UI-UX-BLUEPRINT.md))
**Audience:** Engineering leadership, implementation team, client technical sign-off

---

# SECTION 0 — ARCHITECTURAL POSTURE & RIGHT-SIZING

## 0.1 The honest sizing of this system

Before any technology is chosen, the system must be measured accurately. Architecture that ignores scale is how projects die.

| Dimension          | Actual value                                                                         | Source                                                |
| ------------------ | ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Public routes      | ~15 templates, ~55 generated URLs (32 project sheets + 15 pages + future articles)   | P3 §0.3                                               |
| Content editors    | **1–3.** Realistically the client plus one assistant                                 | P1                                                    |
| Write frequency    | Single-digit edits per month after launch                                            | P3 §21                                                |
| Read traffic       | Est. 500–5,000 sessions/month; press coverage could spike to 50k in a day            | Estimated — _not available in the provided documents_ |
| Content volume     | ~55 documents, ~500 images, ~10 videos at maturity                                   | P3 §21                                                |
| Uptime requirement | High reputational, low operational. No revenue depends on a given minute.            | Derived                                               |
| Data sensitivity   | **High** — defence/government project metadata, publication permissions, enquiry PII | P2 §13                                                |

**Conclusion: this is a low-traffic, low-write, high-stakes, high-sensitivity content system.** The engineering risk is not scale. It is **correctness, governance, security and 10-year maintainability by a team that will change.**

## 0.2 What "enterprise-grade" correctly means here

The brief asks for enterprise architecture. Enterprise-grade is a set of _disciplines_, not a set of _distributed-systems patterns_. Applied honestly:

| Enterprise discipline                              | Warranted? | Why                                                           |
| -------------------------------------------------- | ---------- | ------------------------------------------------------------- |
| RBAC + least privilege                             | **Yes**    | Multiple editors, defence-adjacent content                    |
| Immutable audit log                                | **Yes**    | Publication-permission disputes need provenance               |
| Content versioning + restore                       | **Yes**    | Client will break things; recovery must be self-service       |
| Tested backup & DR with RPO/RTO                    | **Yes**    | Content is irreplaceable; it exists nowhere else              |
| Hardened security posture, CSP, secrets management | **Yes**    | Audience makes this a real threat model                       |
| CI/CD with quality gates                           | **Yes**    | The design system's alignment claims must be machine-enforced |
| Structured observability                           | **Yes**    | One maintainer cannot watch manually                          |
| Documented ADRs                                    | **Yes**    | The single highest-leverage 10-year investment                |
| Accessibility & performance as CI gates            | **Yes**    | They are brand requirements, not preferences                  |

## 0.3 Deliberately rejected — and why

An architect is judged as much by what they decline. Each of these would be defensible on a different project and is wrong on this one.

| Rejected                                 | Why it is wrong here                                                                                                                                                                                                 |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Microservices / service mesh**         | One deployable unit, one team, one database. Microservices would add network partitions, distributed tracing burden and deployment coordination to a system with **no scaling axis that needs independent scaling**. |
| **Kubernetes**                           | Operational cost with no benefit at this traffic. A managed platform removes an entire discipline from the maintenance surface.                                                                                      |
| **GraphQL as the public API**            | The site is server-rendered; the browser fetches almost no data. GraphQL would add a schema layer, N+1 risk, query-depth attack surface and a client cache for **zero** consumer benefit.                            |
| **Separate API gateway / BFF**           | The Next.js server _is_ the BFF. A second hop adds latency and a second thing to secure.                                                                                                                             |
| **Event bus / CQRS / event sourcing**    | Single-digit writes per month. Event sourcing for a biography page is architecture theatre.                                                                                                                          |
| **Elasticsearch / OpenSearch cluster**   | ~55 documents. Postgres full-text search is faster to operate and adequate by two orders of magnitude (§1.7).                                                                                                        |
| **Redis cluster / dedicated cache tier** | The CDN and Next.js data cache absorb reads. One serverless Redis is used _only_ for distributed rate limiting (§1.13).                                                                                              |
| **Multi-region active-active**           | Introduces replication lag and conflict resolution for a site whose content is static and CDN-cached globally anyway.                                                                                                |
| **Custom-built CMS**                     | The single largest 10-year liability available. 6–10 weeks to build, then permanent maintenance of auth, versioning, media, permissions — all solved problems (§5.1).                                                |
| **Micro-frontends**                      | One team, one surface.                                                                                                                                                                                               |
| **Feature-flag platform**                | Two environments and preview deploys make flags unnecessary until there are concurrent long-lived features.                                                                                                          |

**Recorded as ADR-000: "Prefer boring, consolidated architecture."** The 10-year risk to this system is abandonment, not overload. Every rejected item above would raise the probability that in year four nobody knows how to deploy it.

## 0.4 The three architectural drivers

Every decision in this document traces to one of these:

1. **Static-first.** Content changes monthly; reads must be instant and survive a press spike. → Pre-render everything possible; revalidate on publish, not on request.
2. **Governance in the schema, not in a wiki.** Phase 2 established hard ethical rules (no unconsented testimonials, no unverified metrics, no unpermitted defence imagery). Rules enforced only by documentation _will_ be broken by a tired editor at 11pm. → Encode them as database constraints and publish-blocking validation (§3.4).
3. **Fewest moving parts that satisfy the requirements.** Each vendor and each dependency is a 10-year maintenance obligation and a supply-chain surface.

---

# SECTION 1 — TECHNOLOGY STACK & DECISION REPORT

Each decision states the choice, the reasoning, the rejected alternatives, and the reversal cost.

## 1.1 Frontend & backend framework

**Choice: Next.js (App Router), React Server Components, TypeScript strict.**

| Factor               | Reasoning                                                                                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rendering model      | RSC lets the entire Record register (tables, indexes, timelines — P3 §5.1, §4) render server-side with **zero client JavaScript**. Phase 2's ≤120 KB initial-JS budget is otherwise very hard to hit with a site this content-dense. |
| Static generation    | The site is a content site. Pre-rendering all ~55 routes makes LCP an edge-cache lookup.                                                                                                                                             |
| Partial Prerendering | Lets a static shell stream a dynamic hole (e.g. a live project count) without making the whole route dynamic.                                                                                                                        |
| Metadata API         | Phase 3 requires per-route titles, OG cards, and JSON-LD on 55 routes. First-class support.                                                                                                                                          |
| Server Actions       | Mutations without hand-rolling endpoints — smaller public attack surface (§7.2).                                                                                                                                                     |
| Ecosystem longevity  | The dominant React meta-framework. In a 10-year horizon, hiring and documentation matter more than benchmark deltas.                                                                                                                 |

**Version policy:** pin the exact minor; upgrade deliberately on a scheduled cadence, never automatically. Next.js majors have historically carried migration cost; budget one upgrade sprint per year (§15.4).

**Rejected:** _Astro_ — excellent for content sites and would produce less JS, but the admin surface (§5) and Server Actions story are weaker, and Payload co-location (§1.4) is Next-native. _Remix/React Router_ — fine, smaller static-generation story. _SvelteKit_ — smaller talent pool in this market; hiring risk over 10 years. _Plain static generator (Eleventy/Hugo)_ — would be genuinely excellent for the public site but cannot host the CMS the brief requires.

**Reversal cost:** high. This is the most locked-in decision in the document. It is made deliberately and recorded as ADR-001.

## 1.2 Language & type safety

**TypeScript, `strict: true`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.** Types flow from one source: the database schema → inferred model types → Zod schemas → form types → API contracts. **No hand-written duplicate type definitions anywhere** — every duplicated type is a future divergence bug.

## 1.3 Database

**Choice: PostgreSQL 16+, managed, with database branching.** Recommended provider: **Neon**.

| Factor                        | Reasoning                                                                                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Relational fit                | The content model is deeply relational (projects ↔ clients ↔ sectors ↔ districts ↔ capabilities ↔ media). A document store would force denormalisation and make the Expertise evidence counts (P3 §7) expensive. |
| JSONB where useful            | Rich-text bodies, localised fields, and audit diffs are JSONB — relational spine, document leaves. Best of both.                                                                                                 |
| Full-text search built in     | Removes an entire vendor (§1.7).                                                                                                                                                                                 |
| Constraints                   | The governance rules in §0.4(2) are only enforceable in a database with real CHECK constraints and foreign keys.                                                                                                 |
| **Branching (Neon-specific)** | A throwaway database branch per pull request means preview deploys run against **real schema and seeded data**, and migrations are tested before they touch production. This is the decisive differentiator.     |
| Scale-to-zero                 | Cost proportional to a low-traffic site.                                                                                                                                                                         |

**Region requirement:** the database and the serverless functions **must be co-located**. Target the region nearest Dhaka available on both platforms — verify availability at provisioning time; `ap-southeast-1` (Singapore) is the expected answer, with Mumbai preferred if both platforms offer it. **A US-region database with Asian users adds ~250ms to every uncached query and would silently destroy the INP budget.** This must be verified, not assumed.

**Rejected:** _Supabase_ — strong alternative that bundles auth + storage + realtime; rejected because Payload (§1.4) already provides auth and media, making the bundle redundant, and because branching is more valuable here than realtime. _PlanetScale/MySQL_ — no CHECK-constraint parity historically, weaker JSONB, and the governance strategy depends on constraints. _SQLite/Turso_ — genuinely attractive at this scale, but constrains the managed-CMS choice and complicates concurrent editing. _MongoDB_ — wrong shape for this data.

## 1.4 CMS — the decision that shapes the project

**Choice: Payload CMS 3, self-hosted, co-located inside the Next.js application, Postgres adapter.**

This single decision satisfies most of brief Sections 4, 5 and 6 with battle-tested code instead of bespoke code.

| Brief requirement             | Provided by Payload                             | Custom work needed                     |
| ----------------------------- | ----------------------------------------------- | -------------------------------------- |
| Admin authentication          | ✅ built-in                                     | 2FA (§4.6), brute-force lockout (§4.8) |
| Role-based access control     | ✅ field- and collection-level access functions | Role matrix definition (§4.3)          |
| Drafts & publishing workflow  | ✅                                              | Scheduled publish job (§5.6)           |
| Revision history & restore    | ✅ versions + autosave                          | Retention policy                       |
| Trash / soft delete           | ✅ (or via `deleted_at` pattern)                | 30-day purge job                       |
| Media library                 | ✅ with focal point + variants                  | R2 adapter, EXIF stripping (§6.4)      |
| Bulk actions, search, filters | ✅                                              | —                                      |
| Rich text                     | ✅ Lexical, stored as **JSON**                  | Serializer to the design system        |
| Localisation                  | ✅ field-level                                  | Enable at day one (§3.9)               |
| REST + GraphQL API            | ✅ auto-generated                               | **Lock down / disable GraphQL** (§7.6) |

**Why self-hosted-in-app rather than SaaS:** content lives in _your_ Postgres alongside the relational spine, so the Expertise evidence counts and Work index filters are plain SQL joins rather than cross-service fetches. No per-seat cost. No vendor holding the content. No egress dependency for a build.

**The honest liability:** Payload major upgrades are the largest recurring maintenance obligation this stack accepts. Budget one upgrade window per year (§16, risk 3). Mitigation: keep customisations to configuration and hooks; never fork core.

**Rejected:** _Sanity_ — best-in-class editor experience and would genuinely be more pleasant for the client, but content leaves the database (killing SQL-joined evidence counts), adds per-seat cost, and introduces GROQ lock-in. Documented as the alternative if editor UX proves to be the blocker in user testing. _Contentful/Storyblok_ — cost scales wrongly for a single-client site. _Git-based (Keystatic/TinaCMS)_ — elegant, near-zero infrastructure, but the client is non-technical and a Git-backed editing model will eventually confuse him; also weak for 500 media assets. _Custom-built_ — rejected in §0.3.

## 1.5 ORM / data access

**Choice: Drizzle ORM** for application queries, alongside Payload's own data layer for CMS-managed collections.

Reasoning: SQL-transparent (the generated query is inspectable, which matters when a Performance Engineer is diagnosing a slow index), no separate query engine binary, no codegen step, types inferred directly from schema definitions, small runtime, edge-compatible.

**Rejected:** _Prisma_ — better guided migrations and a free data browser (Studio); rejected on runtime weight and query opacity, but this is a **genuinely close call** and a team that values Studio should overrule it. Recorded as ADR-005 with the trade-off stated. _Raw SQL only_ — loses compile-time safety across 30+ tables. _Kysely_ — excellent; Drizzle chosen for schema-as-source-of-truth ergonomics.

**Boundary rule:** Payload owns writes to CMS collections. Application code reads through a thin repository layer (§2.4). **Application code never writes directly to a Payload-managed table**, because that would bypass hooks, versioning and audit logging.

## 1.6 Media storage & delivery

| Asset class      | Storage                | Delivery                          | Reasoning                                                                                                                                 |
| ---------------- | ---------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Images           | **Cloudflare R2**      | `next/image` with a custom loader | **Zero egress fees.** A drone-photography-heavy site on a per-GB-egress provider has an unbounded cost curve. S3-compatible, so portable. |
| Video            | **Cloudflare Stream**  | HLS adaptive                      | Handles transcoding, adaptive bitrate, thumbnails and captions. Same vendor as R2.                                                        |
| Documents / PDFs | R2, **private bucket** | Signed, expiring URLs             | Restricted project documents must never be publicly enumerable (§10.7).                                                                   |
| Fonts            | Repo → CDN             | Self-hosted                       | Privacy requirement (P2 §9.10) and eliminates a third-party origin from the CSP.                                                          |

**Rejected:** _AWS S3 + CloudFront_ — more configuration surface, egress cost. _Vercel Blob_ — convenient, more expensive at photo-library volume. _Mux for video_ — better DX and captions workflow; revisit if video becomes a primary content type (§15).

**Cost trigger to monitor:** platform image-optimisation transforms are billed per source image. At ~500 images this is immaterial; if the library passes ~5,000, migrate optimisation to Cloudflare Images. Documented threshold, not a guess to be discovered on an invoice.

## 1.7 Search

**Choice: PostgreSQL full-text search — `tsvector` + GIN index, with `pg_trgm` trigram similarity for typo tolerance.**

At ~55 documents this is not a compromise; it is correct. It adds **zero** vendors, zero sync pipelines, zero index-drift bugs, and zero cost. Phase 3 §12 explicitly requires _tight_ matching over fuzzy noise — Postgres FTS with a constrained field set and 1-edit-distance trigram fallback delivers precisely that.

**A real limitation, stated now rather than discovered later:** PostgreSQL ships **no Bengali text-search configuration.** When Bangla localisation arrives (P3 §21.8), Bangla content must use the `simple` configuration plus trigram matching — which loses stemming — or search must migrate to a dedicated engine. **This is the single strongest technical argument for eventually adopting Meilisearch**, and it should be revisited at the localisation decision point, not before.

**Rejected:** _Algolia_ — cost and a third-party script contradicting the privacy posture. _Elasticsearch_ — §0.3. _Pagefind_ — excellent zero-backend static index; rejected only because search must also cover draft-invisible/permission-filtered results consistently with the database.

## 1.8 Forms & validation

**Zod** schemas as the single source of truth, shared verbatim between client and server. **React Hook Form** for the seven-field enquiry form (P3 §11). **Server Actions** for submission.

**Non-negotiable rule: every Server Action re-validates its input with the same Zod schema server-side.** Client validation is a UX affordance and provides **zero** security. This is stated as a rule because it is the most commonly skipped step in Server Action codebases.

## 1.9 Email

**Choice: Resend** for transactional delivery, **React Email** for templates.

Two flows only: (1) enquiry notification to the client, (2) auto-acknowledgement to the enquirer stating the response window (P3 §11 — the acknowledgement is a _conversion_ feature, not a courtesy). React Email lets the acknowledgement carry the design system's typography, which matters because it is the first thing a Ministry official receives from him.

**Deliverability requirements (these determine whether the system works at all):** SPF, DKIM and DMARC configured on the custom domain; a dedicated sending subdomain (`mail.` or `send.`) so a deliverability incident cannot damage the primary domain's reputation; bounce and complaint webhooks logged. **A form that submits successfully but whose notification lands in spam is a silent, total failure of the site's only conversion path** — this is monitored explicitly (§12.7).

**Rejected:** _Postmark_ — arguably the best transactional reputation; a valid substitution. _SendGrid/SES_ — heavier configuration for two email types.

## 1.10 Analytics

**Choice: Plausible (EU-hosted) or self-hosted Umami.** Cookieless, no cross-site tracking, no advertising pixels, no session recording.

This is a **security and trust decision, not a preference.** Phase 2 §9.10 established that a site read by defence-adjacent officials must not leak referrer and behavioural data to advertising networks. Google Analytics is therefore excluded on architectural grounds, and the Privacy page's claims (P3 §14) are only honest because of it.

Events tracked (P3 §20.6): enquiry by type and source page, PDF downloads, copy-email and WhatsApp intents, sector filter usage, project-sheet depth, Landing scroll depth, search queries.

## 1.11 Monitoring, error tracking, logging

| Concern         | Tool                                            | Configuration note                                                                                                                                         |
| --------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Errors + traces | **Sentry**                                      | **Session Replay disabled.** Replay would capture enquiry-form content — PII from Ministry officials. Non-negotiable. PII scrubbing enabled on all events. |
| Uptime          | **Better Stack** or Checkly                     | Checks from a South Asian region, not just US/EU. Homepage + `/api/health` + one project route.                                                            |
| Log retention   | **Axiom** or Better Stack                       | Platform log retention is short; audit-adjacent logs need ≥90 days.                                                                                        |
| Web vitals      | Real-user monitoring via the analytics provider | Field data, not just lab Lighthouse                                                                                                                        |

Alert routing to email plus one push channel. **Alert on: 5xx rate, form-submission failure rate, email bounce rate, certificate expiry, failed backup, failed scheduled job.** Not on CPU.

## 1.12 Deployment & CDN

**Choice: Vercel** for the application; **Cloudflare** for DNS and R2.

Reasoning: first-party Next.js support (PPR, ISR, Server Actions land without configuration lag), preview deployment per pull request, instant rollback, global edge cache. For a one-maintainer system, removing platform operations from the maintenance surface is worth more than the hosting delta.

**Function region: set explicitly to the region nearest Dhaka** (Mumbai `bom1` if available, else Singapore), matched to the database region. Default US regions would add a cross-continent round trip to every uncached request. **Static assets are served from the global edge regardless, so the public site is fast worldwide** — the region choice governs cache misses, admin traffic and form submissions.

**Rejected:** _Cloudflare Workers via OpenNext_ — attractive single-vendor story and excellent economics; rejected on framework-feature lag risk over a 10-year horizon. Revisit at year 3. _Self-hosted VPS/Docker_ — cheapest and fully sovereign; rejected because it adds patching, TLS renewal, scaling and incident response to a project with no dedicated operator. Documented as the fallback if data-residency requirements ever change.

## 1.13 Caching

Four layers, each with a defined invalidation trigger.

| Layer                  | Holds                                                              | Invalidated by                                      |
| ---------------------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| **Browser**            | Immutable hashed assets (1y), HTML (`no-cache`, revalidate)        | Content hash                                        |
| **CDN edge**           | Full pre-rendered HTML, images, fonts                              | On-demand revalidation from the CMS publish webhook |
| **Next.js data cache** | Query results, tagged per entity (`project:{id}`, `projects:list`) | `revalidateTag` on write                            |
| **Postgres**           | —                                                                  | —                                                   |

**The core mechanism: publish-driven revalidation, not time-based.** A Payload `afterChange` hook fires a signed webhook that revalidates the exact tags affected. Content appears within seconds of publishing; nothing is regenerated on a timer; a traffic spike costs nothing because every request is a cache hit. A conservative time-based fallback (`revalidate: 3600`) exists purely as a safety net for a missed webhook.

**Upstash Redis** is introduced for exactly one purpose: **distributed rate-limit counters** (§7.5). Serverless functions have no shared memory, so in-process rate limiting is security theatre. This is the only justification for the dependency, and it is stated so nobody later "finds other uses for the Redis we already have."

## 1.14 Declined dependencies

Recording what is _not_ installed is as important as what is.

| Category                 | Decision                                                                                                            | Reasoning                                                                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Charting library**     | **None.**                                                                                                           | Phase 3 contains no charts. The Section Cut is a table (P3 §7E); statistics are typography (P2 §5.7). Adding Recharts/D3 for zero charts is pure bundle cost.                                                                                 |
| **Map library**          | **None.**                                                                                                           | The map is a hand-authored inline SVG of Bangladesh with data-driven markers (P3 §5.3). Mapbox/Leaflet would add ~150 KB, a third-party origin, and a privacy violation, to draw a shape that never changes.                                  |
| **Animation library**    | **Minimal.** CSS-first; a small library only for the three scroll-linked effects if native APIs prove insufficient. | Phase 2 §8 permits ≤3 scroll-linked effects, ≤24px travel. Framer Motion for that is disproportionate.                                                                                                                                        |
| **UI component library** | **None.**                                                                                                           | The design system is bespoke and precise (P2 §5). A generic library would be fought, not used. Headless primitives (Radix/Ark) **only** for the four components where ARIA correctness is genuinely hard: dialog, tabs, disclosure, combobox. |
| **State management**     | **None.**                                                                                                           | Server state lives on the server (RSC). Client state is URL-serialised by design (P3 §5.1). Redux/Zustand would have almost nothing to hold.                                                                                                  |
| **CSS framework**        | Per Phase 2 tokens; utility framework optional and orthogonal to this document.                                     | Tokens are the contract; the delivery mechanism is an implementation detail.                                                                                                                                                                  |

**Every declined dependency is a decision that pays out for ten years.** Bundle size, supply-chain surface, upgrade burden and onboarding complexity all shrink.

## 1.15 Backup & disaster recovery — summary

Full specification in §12.9. Targets: **RPO ≤ 5 minutes** (database PITR), **RTO ≤ 4 hours** (full restore to a working site). Two independent providers hold recoverable copies. **A restore drill is performed quarterly and its result is recorded** — an untested backup is not a backup, and this is the single most commonly falsified claim in production systems.

---

# SECTION 2 — PROJECT STRUCTURE

## 2.1 Organising principle

**Feature-first, layer-second.** Group by domain (`projects`, `career`, `enquiry`) rather than by technical type (`all-components`, `all-hooks`). Rationale: over ten years, changes arrive as _"update how projects work"_, not _"update all hooks"_. Feature colocation means one change touches one directory.

## 2.2 The tree

```
/
├─ src/
│  ├─ app/
│  │  ├─ (site)/                      public site route group
│  │  │  ├─ layout.tsx                shell: header, footer, providers
│  │  │  ├─ page.tsx                  Landing (P3 §2)
│  │  │  ├─ work/
│  │  │  │  ├─ page.tsx               index (Index | Grid | Field)
│  │  │  │  └─ [slug]/page.tsx        project sheet (P3 §5.2)
│  │  │  ├─ career/                   leadership/  expertise/
│  │  │  ├─ about/                    credentials/ contact/
│  │  │  ├─ media/                    gallery/     search/
│  │  │  ├─ privacy/                  terms/       sitemap/
│  │  │  ├─ not-found.tsx             404 (P3 §13)
│  │  │  └─ error.tsx                 route error boundary
│  │  ├─ (admin)/admin/[[...segments]]/  Payload admin mount
│  │  ├─ api/
│  │  │  ├─ health/                   liveness + dependency probe
│  │  │  ├─ search/                   public read-only search
│  │  │  ├─ revalidate/               signed CMS webhook
│  │  │  └─ webhooks/email/           bounce + complaint ingest
│  │  ├─ sitemap.ts   robots.ts   opengraph-image.tsx   manifest.ts
│  │  └─ global-error.tsx
│  │
│  ├─ features/                       ◄ the domain layer
│  │  ├─ projects/
│  │  │  ├─ components/               ProjectIndex, ProjectSheet, SheetIndex,
│  │  │  │                            AsDrawnAsBuilt, SheetSequence, FieldMap
│  │  │  ├─ queries.ts                read functions (cached, tagged)
│  │  │  ├─ schema.ts                 Zod: filters, params
│  │  │  ├─ types.ts                  derived from db schema — never hand-written
│  │  │  └─ utils.ts
│  │  ├─ career/       leadership/    expertise/    media-coverage/
│  │  ├─ credentials/  gallery/       enquiry/      search/
│  │  └─ seo/                         metadata + JSON-LD builders
│  │
│  ├─ components/                     ◄ design-system primitives only
│  │  ├─ primitives/                  Button, Input, Select, Checkbox, Dialog,
│  │  │                               Tabs, Disclosure, Table, Chip
│  │  ├─ patterns/                    FactStrip, SectionMarker, Marginalia,
│  │  │                               StatisticGroup, Eyebrow, PullQuote
│  │  ├─ layout/                      Container, Grid, Stack, Band, DrawingField
│  │  └─ media/                       Image, Figure, Lightbox, VideoPlayer
│  │
│  ├─ server/                         ◄ never imported by client components
│  │  ├─ db/  schema/  migrations/  client.ts  seed/
│  │  ├─ repositories/                the only module that touches the DB
│  │  ├─ actions/                     Server Actions (mutations)
│  │  ├─ services/                    email, storage, search, revalidation, audit
│  │  └─ auth/                        session, RBAC guards
│  │
│  ├─ payload/
│  │  ├─ collections/                 Projects, Media, Articles, Enquiries, …
│  │  ├─ globals/                     Settings, Navigation, Home, Contact
│  │  ├─ fields/                      shared field groups (seo, permissions, slug)
│  │  ├─ hooks/                       revalidate, audit, exif-strip, validate
│  │  ├─ access/                      RBAC access functions
│  │  └─ payload.config.ts
│  │
│  ├─ lib/                            framework-agnostic pure utilities
│  │  ├─ format/  validation/  constants/  errors/  logger.ts
│  ├─ hooks/                          shared client hooks (few, by design)
│  ├─ styles/                         tokens, base, primitives
│  ├─ emails/                         React Email templates
│  └─ middleware.ts                   security headers, rate limit, redirects
│
├─ tests/
│  ├─ unit/  integration/  e2e/  a11y/  visual/  fixtures/
├─ docs/
│  ├─ adr/                            ◄ numbered decision records
│  ├─ architecture.md  database.md  api.md  deployment.md
│  ├─ cms-manual/                     written for the client, plain language
│  ├─ onboarding.md  runbooks/
├─ scripts/                           migrate, seed, backup-verify, audit-export
├─ public/                            fonts, favicons, static SVG (map outline)
└─ .github/workflows/                 ci, deploy, scheduled-checks
```

## 2.3 Boundary rules (enforced by lint, not by convention)

Conventions decay. These are enforced mechanically via import-boundary lint rules and fail the build:

1. `components/` **must not** import from `features/`. Primitives know nothing about domains.
2. `features/*` **must not** import from another `features/*`. Cross-feature needs go through `server/repositories` or a shared `lib/`. This prevents the feature graph becoming a mesh.
3. `server/**` **must not** be imported by any client component. Enforced by `server-only`.
4. **Only `server/repositories/` imports the database client.** No route, action or component issues a query directly. This is what makes caching, tagging and audit logging consistent rather than accidental.
5. `lib/` is pure — no I/O, no framework imports, fully unit-testable.
6. `payload/` configuration may not import application components; the admin UI is customised via Payload's own extension points only.

## 2.4 The repository layer — why it exists

Every read passes through a repository function that owns: the query, the cache tag, the soft-delete filter, and the **publication-permission filter**. Centralising this means a new developer cannot accidentally render a restricted project's imagery, because the filter is not theirs to forget. **This is governance implemented as a code boundary** — the §0.4(2) driver made concrete.

## 2.5 Naming conventions

| Thing                 | Convention                      | Example                              |
| --------------------- | ------------------------------- | ------------------------------------ |
| Directories           | kebab-case                      | `media-coverage/`                    |
| React components      | PascalCase, file matches export | `ProjectSheet.tsx`                   |
| Non-component modules | camelCase                       | `buildProjectMetadata.ts`            |
| Database tables       | snake_case, plural              | `project_media`                      |
| Database columns      | snake_case                      | `imagery_permission`                 |
| Enum values           | snake_case                      | `client_verified`                    |
| Zod schemas           | `xSchema`                       | `enquirySchema`                      |
| Server Actions        | verb-first, `Action` suffix     | `submitEnquiryAction`                |
| Cache tags            | `entity:id` / `entity:list`     | `project:42`, `projects:list`        |
| Env vars              | SCREAMING_SNAKE, prefixed       | `DATABASE_URL`, `R2_BUCKET`          |
| Test files            | mirror source path              | `tests/unit/lib/format/date.test.ts` |
| Branches              | `type/short-description`        | `feat/project-sheet-index`           |

---

# SECTION 3 — DATABASE ARCHITECTURE

## 3.1 Conventions applied to every table

| Convention        | Specification                                                                             | Reasoning                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Primary key       | `id uuid PRIMARY KEY DEFAULT` time-ordered UUID (v7 where available, else v4)             | Non-enumerable in public URLs; time-ordering preserves index locality on insert |
| Public identifier | `slug citext UNIQUE` where the entity has a URL                                           | Human- and SEO-readable; `citext` prevents case-duplicate slugs                 |
| Timestamps        | `created_at`, `updated_at` (`timestamptz`, trigger-maintained)                            | Always UTC; never `timestamp` without zone                                      |
| Soft delete       | `deleted_at timestamptz NULL`                                                             | Recovery from editor error                                                      |
| Active index      | Partial indexes `WHERE deleted_at IS NULL`                                                | Keeps hot indexes small; the deleted rows never pollute lookups                 |
| Publication       | `status` enum (`draft`, `scheduled`, `published`, `archived`), `published_at timestamptz` | Drives the CMS workflow                                                         |
| Ordering          | `sort_rank text` (fractional/lexicographic rank)                                          | Reordering one item rewrites **one row**, not the whole table                   |
| Localisation      | JSONB per localised field, keyed by locale                                                | Enabled day one with `en` only — see §3.9                                       |
| Audit             | Every mutation writes to `audit_log` via a hook                                           | §4.9                                                                            |

**Foreign-key policy:** `ON DELETE RESTRICT` for meaningful references (deleting a sector must not silently delete projects); `ON DELETE CASCADE` only for pure junction tables and owned children (project → project_media). Stated explicitly because the default choice is usually made carelessly and is very hard to unwind.

## 3.2 Entity map

```
                            ┌──────────────┐
                            │    users     │──┐
                            └──────┬───────┘  │
                                   │          │ actor
                            ┌──────▼───────┐  │
                            │    roles     │  │
                            └──────────────┘  │
                                              │
  ┌────────────┐   ┌──────────────┐   ┌───────▼──────┐
  │  sectors   │◄──┤   projects   ├──►│  audit_log   │
  └────────────┘   └───┬──┬──┬────┘   └──────────────┘
  ┌────────────┐       │  │  │
  │organisations◄──────┘  │  └──────────┐
  │ (clients &  │         │             │
  │  employers) │   ┌─────▼──────┐  ┌───▼─────────┐
  └──────┬──────┘   │project_media│  │project_stats│
         │          └─────┬───────┘  └─────────────┘
         │                │
  ┌──────▼──────┐   ┌─────▼──────┐  ┌──────────────┐
  │career_roles │   │   media    │  │project_phases│
  └──────┬──────┘   └────────────┘  └──────────────┘
         │
  ┌──────▼─────────────┐   ┌───────────────┐  ┌──────────────┐
  │role_achievements   │   │ capabilities  ├─►│capability_   │
  └────────────────────┘   └───────────────┘  │  projects    │
                                               └──────┬───────┘
  ┌────────────┐  ┌──────────────┐  ┌─────────────┐  │
  │ districts  │  │  education   │  │ memberships │  │
  └─────┬──────┘  └──────────────┘  └─────────────┘  │
        │                                            ▼
        └────────────────────────────────────► projects

  ┌──────────┐ ┌───────────┐ ┌────────┐ ┌──────────────┐
  │ articles │ │media_items│ │ awards │ │ testimonials │
  └──────────┘ └───────────┘ └────────┘ └──────────────┘
       ┌───────────┐ ┌──────────┐ ┌───────────┐ ┌──────────┐
       │ enquiries │ │ redirects│ │ settings  │ │ downloads│
       └───────────┘ └──────────┘ └───────────┘ └──────────┘
```

## 3.3 Core content entities

### `projects` — the system's centre of gravity

| Column                                                          | Type                                   | Notes                                                |
| --------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------- |
| `id`                                                            | uuid PK                                |                                                      |
| `slug`                                                          | citext UNIQUE                          | **Immutable after first publish** — see §3.6         |
| `name`                                                          | text NOT NULL                          |                                                      |
| `sector_id`                                                     | uuid FK → sectors                      | RESTRICT                                             |
| `client_org_id`                                                 | uuid FK → organisations                | RESTRICT                                             |
| `district_id`                                                   | uuid FK → districts                    | RESTRICT                                             |
| `location_detail`                                               | text                                   | e.g. "Kolapara, Patuakhali"                          |
| `year_start`, `year_end`                                        | int                                    | Nullable; `CHECK (year_end >= year_start)`           |
| `role_held`                                                     | text                                   | His role on this project                             |
| `career_role_id`                                                | uuid FK → career_roles                 | Which employment period — powers "Key projects → 14" |
| `sheet_tier`                                                    | enum(`flagship`,`record`)              | P3 §22 risk 7 — two visibly different sheet depths   |
| `scope_summary`                                                 | text                                   |                                                      |
| `brief_body`                                                    | jsonb                                  | Lexical A-02                                         |
| `constraint_body`                                               | jsonb                                  | Lexical A-03 — the differentiator                    |
| `delivery_body`                                                 | jsonb                                  | Lexical A-04                                         |
| `hero_media_id`                                                 | uuid FK → media NULL                   |                                                      |
| `text_permission`                                               | enum(`granted`,`restricted`,`pending`) |                                                      |
| `imagery_permission`                                            | enum(`granted`,`restricted`,`pending`) |                                                      |
| `permission_note`                                               | text                                   | Shown as the public restriction caption              |
| `permission_evidence_id`                                        | uuid FK → media NULL                   | The signed clearance document                        |
| `status`, `published_at`, `sort_rank`, `deleted_at`, timestamps |                                        |                                                      |
| `search_vector`                                                 | tsvector GENERATED                     | GIN indexed                                          |

**Indexes:** `UNIQUE(slug) WHERE deleted_at IS NULL` · `(status, published_at DESC) WHERE deleted_at IS NULL` · `(sector_id)` · `(client_org_id)` · `(district_id)` · `(career_role_id)` · GIN`(search_vector)` · GIN`(name gin_trgm_ops)`.

**Constraints — the governance layer:**

```
CHECK (status <> 'published' OR text_permission = 'granted')
CHECK (imagery_permission <> 'granted' OR permission_evidence_id IS NOT NULL
       OR client_org_id NOT IN (defence/government orgs))   -- enforced in a trigger
CHECK (sheet_tier <> 'flagship' OR (brief_body IS NOT NULL
       AND constraint_body IS NOT NULL AND delivery_body IS NOT NULL))
```

The third constraint prevents a half-filled flagship sheet — Phase 3's explicit failure mode — from ever reaching production. **The database refuses to store a lie about content depth.**

### `project_media`, `project_stats`, `project_phases`, `project_documents`

- `project_media` — junction with `sort_rank`, `caption`, `phase_label`, `media_role` enum(`hero`,`sequence`,`as_drawn`,`as_built`,`aerial`,`detail`). The `as_drawn`/`as_built` pair powers P3's signature comparison; a partial unique index guarantees **at most one of each per project**, so the component can never receive an ambiguous pair.
- `project_stats` — `label`, `value`, `unit`, and critically **`source` enum(`resume`,`client_verified`,`estimated`)** with `CHECK (status <> 'published' OR source <> 'estimated')`. Phase 2 §5.7's honesty rule, enforced by Postgres. An editor cannot publish an invented metric.
- `project_phases` — name, start/end, ordered. Feeds the accordion.
- `project_documents` — FK to `media` (private bucket), `is_public boolean`, `restriction_note`.

### `organisations`

One table serves both clients and employers, distinguished by `org_type` enum(`client`,`employer`,`both`). Fields: `name`, `short_name`, `slug`, `is_defence boolean`, `is_government boolean`, `logo_media_id`, `logo_usage_rights` enum(`granted`,`not_sought`,`denied`).

**`logo_usage_rights` is load-bearing:** Phase 2 §13.3 flagged that displaying Army/Navy/BGB insignia may require permission. The rendering layer shows a logo **only** when rights are `granted`, and falls back to the typographic treatment otherwise. **The default is the safe state.** A developer cannot accidentally publish an unlicensed defence insignia.

### `career_roles`, `role_achievements`

`career_roles`: `organisation_id`, `title`, `secondary_title` (the Edison GM + Project Director case, P3 §4), `start_date`, `end_date` NULL for current, `is_current`, `summary`, `sort_rank`. A generated `duration_months` column feeds the proportional-height calculation — computed once in the database rather than recomputed in three components.

`role_achievements`: FK, `body`, `sort_rank`.

### `capabilities`, `capability_projects`

`capabilities`: the ten Expertise domains — `name`, `slug`, `method_body`, `sort_rank`.
`capability_projects`: pure junction. **The Expertise page's live counts (P3 §7) are `COUNT(*)` over this table.** No stored counter, no cache-invalidation bug, no possibility of the displayed number diverging from reality. The honesty of that page is an emergent property of the schema.

### `districts`

`name`, `slug`, `division`, `svg_path_id` (links a district to the hand-authored map SVG), `centroid_x/y`. Powers the Field view without a mapping library.

### `media`

`filename`, `mime_type`, `filesize`, `width`, `height`, `blurhash`/`dominant_color`, `alt_text` **NOT NULL for published**, `caption`, `credit`, `category` enum(`architecture`,`construction`,`aerial`,`detail`,`process`,`portrait`,`drawing`,`document`), `focal_x/y`, `storage_key`, `bucket` enum(`public`,`private`), `consent_status` (for identifiable people), `exif_stripped boolean NOT NULL DEFAULT false`, `variants jsonb`.

**`CHECK (status <> 'published' OR exif_stripped = true)`** — see §6.4 for why this is a security control and not hygiene.

### `articles`, `media_items`, `events`, `awards`, `testimonials`

- `articles` — the future blog; reuses the About template (P3 §3M). Body jsonb, `reading_minutes` generated, tags via junction.
- `media_items` — press coverage: `outlet_name`, `outlet_org_id` NULL, `type` enum(`interview`,`article`,`podcast`,`video`,`event`,`speaking`), `external_url`, `excerpt` with `CHECK (length(excerpt) <= 300)` — a schema-level guard against republishing third-party content (P3 §8).
- `awards` — reserved, empty at launch. The table exists so activation is data entry, not a migration.
- `testimonials` — `author_name`, `author_title`, `author_org`, `quote`, `consent_status` enum(`none`,`requested`,`granted`,`withdrawn`), `consent_document_id`, `consent_date`.

**`CHECK (status <> 'published' OR (consent_status = 'granted' AND consent_document_id IS NOT NULL))`**

This is the most important constraint in the schema. Phase 2 §5.10 identified that the résumé contains two private referees with personal mobile numbers, and that publishing them as testimonials would be an ethical and privacy breach. **That rule is now physically unenforceable to violate through the CMS.** An ethics requirement has become a database constraint. This is what §0.4(2) means in practice.

### `enquiries`

`type` enum(`consulting`,`delivery`,`speaking`,`media`,`other`), `name`, `organisation` NOT NULL (P3 §20.5 — deliberate friction), `role`, `email`, `phone`, `message`, `source_page`, `source_project_id` NULL, `consent_privacy boolean NOT NULL`, `ip_hash`, `user_agent`, `status` enum(`new`,`read`,`responded`,`archived`,`spam`), `responded_at`.

**PII handling:** `ip_hash` stores a salted hash, never the raw address — sufficient for abuse investigation, insufficient for tracking. **Retention: 24 months, then automatic purge** by a scheduled job. Stated in the Privacy page and actually implemented, because a privacy claim the system does not honour is worse than no claim.

### Supporting tables

| Table                    | Purpose                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`, `roles`         | §4                                                                                                                                                   |
| `audit_log`              | Append-only; §4.9                                                                                                                                    |
| `redirects`              | `from_path`, `to_path`, `status_code`, `reason`, `created_at` — auto-populated on slug change (§3.6)                                                 |
| `navigation`             | Ordered nav items with visibility rules; drives the "nav item does not exist until its page has content" rule (P3 §0.2) as **data**, not as a deploy |
| `settings` (global)      | Contact details, response window, social URLs, feature toggles for hidden pages                                                                      |
| `page_content` (globals) | Home movements, About chapters, Leadership clauses, Contact FAQ                                                                                      |
| `downloads`              | Profile PDF, press kit — versioned, with download counts                                                                                             |
| `newsletter_subscribers` | Reserved; `email`, `status`, `confirmed_at` (double opt-in only), `unsubscribe_token`                                                                |
| `scheduled_jobs`         | Job run history, for observability of publish scheduling and purges                                                                                  |

## 3.4 Validation strategy — three layers, no gaps

| Layer                        | Enforces                                           | Example                                     |
| ---------------------------- | -------------------------------------------------- | ------------------------------------------- |
| **Database constraints**     | Invariants that must never be violated by any path | Unconsented testimonial cannot be published |
| **Payload field validation** | Editor-facing rules with helpful messages          | "Alt text is required before publishing"    |
| **Zod at the boundary**      | Untrusted input from the network                   | Enquiry form, search query, webhook payload |

**Rule: every invariant that matters is enforced at the database layer, even when it is also enforced above.** Application layers get rewritten; constraints outlive them.

## 3.5 Soft delete & trash

`deleted_at` set on delete; all repository reads filter it; a Trash view in the CMS lists soft-deleted items with restore; a nightly job hard-deletes rows older than 30 days **and** removes their orphaned media from R2. Hard delete of a project cascades to its junctions but **restricts** if it is referenced by a published capability evidence list — the editor is told what is blocking, rather than silently breaking the Expertise page.

## 3.6 Slugs, immutability and redirects

Slugs are the SEO surface. Changing one silently 404s every external link, every PDF citation and every committee email.

**Policy:** slug is editable while `status = 'draft'`; **frozen after first publish.** An explicit "change URL" action exists, requires a confirmation, and **atomically writes a 301 row into `redirects`** in the same transaction. Middleware serves redirects at the edge. Redirect chains are collapsed by a weekly job.

This directly prevents Phase 3's stale-link scenario (§13) and is the kind of failure that is trivially preventable in design and expensive to fix in production.

## 3.7 Versioning

Payload's versions provide: draft/published separation, autosave, a full revision list per document, side-by-side comparison, and one-click restore. Configuration: retain **20 versions per document** plus all published versions; autosave interval 2s; versions are excluded from backups' hot path but included in nightly dumps.

**Restore is a client-facing feature, not an engineering one** — the client will delete a paragraph and panic. Restore must be discoverable in the CMS manual's first three pages (§14.5).

## 3.8 Indexing summary

Beyond per-table indexes: composite `(status, published_at DESC)` on every publishable table (drives every list query); GIN on all `search_vector` and `jsonb` filter columns; `pg_trgm` GIN on `name` columns for typo-tolerant search; partial unique indexes on slugs excluding soft-deleted rows.

**Index discipline:** every index is justified by a named query. Unused indexes are a write-cost tax. A quarterly `pg_stat_user_indexes` review removes indexes with zero scans.

## 3.9 Internationalisation readiness

**Enable Payload localisation on day one with a single locale (`en`).**

Reasoning: retrofitting localisation converts every text column to a localised structure — a large, risky migration touching every table and every query. Enabling it upfront with one locale costs a JSONB wrapper and near-zero complexity. When Bangla is approved (P3 §21.8), adding `bn` becomes a configuration change plus translation work.

**This is the single most valuable cheap decision in the schema**, and it is exactly the kind that is impossible to make later.

Accompanying readiness: `hreflang` generation stubbed in the SEO layer; the Bangla type rules already specified (P2 §3.7); URL strategy decided now as **path-prefixed** (`/bn/...`) rather than subdomain, for simpler certificate and analytics handling.

## 3.10 Scalability of the data model

| Growth               | Handled by                                                                | Breaks at                     |
| -------------------- | ------------------------------------------------------------------------- | ----------------------------- |
| 32 → 500 projects    | Existing indexes; index view paginates                                    | ~50k rows before query tuning |
| 500 → 50,000 media   | R2 is unbounded; media library needs pagination + faceted filter          | CMS list UX before the DB     |
| Articles → thousands | `(status, published_at DESC)` index; cursor pagination                    | Search quality before the DB  |
| Multi-language       | §3.9                                                                      | Search stemming (§1.7)        |
| Client portal (§15)  | New tables + a second auth realm; **must not** reuse the admin user table | —                             |

**The database will not be the bottleneck within the 10-year horizon.** The bottlenecks are content entry, editor UX, and maintainer availability (§16).

---

# SECTION 4 — AUTHENTICATION & AUTHORISATION

## 4.1 Scope discipline

**There is no public user authentication.** The public site is entirely anonymous. Auth exists solely for the admin surface. This keeps the highest-risk subsystem small.

A future client portal (§15) introduces a **separate authentication realm with a separate user table**. Mixing an admin identity system with a customer identity system is a classic privilege-escalation vector and is prohibited by design.

## 4.2 Mechanism

Payload's built-in authentication, hardened:

| Control              | Specification                                                                                                                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Password hashing     | argon2id preferred; bcrypt cost ≥ 12 as fallback                                                                                                                                                                                   |
| Password policy      | ≥ 12 characters, checked against a breached-password corpus (k-anonymity API or local list). **No composition rules and no forced rotation** — both are counter-productive per current NIST guidance and produce weaker passwords. |
| Session transport    | HTTP-only, `Secure`, `SameSite=Lax` cookie. **Never `localStorage`** — an XSS then reads the token.                                                                                                                                |
| Session lifetime     | 8 hours absolute; 2 hours idle; sliding renewal on activity                                                                                                                                                                        |
| Session invalidation | Server-side revocation list; password change or role change revokes **all** sessions immediately                                                                                                                                   |
| Admin path           | Not `/admin` in production if a low-effort obscurity gain is wanted; primary control is rate limiting and 2FA, not the path                                                                                                        |
| Transport            | HTTPS only, HSTS with preload                                                                                                                                                                                                      |

## 4.3 RBAC — four roles

| Role            | Capability                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Owner**       | Everything, including user management, permission fields, publishing, deletion, audit-log export. **Exactly one account.** |
| **Editor**      | Create/edit/publish content. **Cannot** modify permission or consent fields, cannot manage users, cannot hard-delete.      |
| **Contributor** | Create and edit drafts. **Cannot publish.** Content requires Owner/Editor publication.                                     |
| **Viewer**      | Read-only admin access. For an agency or a reviewer.                                                                       |

**Deliberate asymmetry: only the Owner may change `text_permission`, `imagery_permission`, `logo_usage_rights` and `consent_status`.** These four fields encode legal and ethical commitments (§3.3). An Editor helping with content entry must not be able to mark a defence project's imagery as cleared. **Least privilege applied to the fields that carry real-world consequence, not merely to the CRUD verbs** — this is the substantive RBAC decision, and the four-role table is the trivial part.

Access is expressed as Payload access functions evaluated per collection **and per field**, defined in one directory (`payload/access/`) so the entire authorisation surface is auditable in one place.

## 4.4 Session management

Server-side session records with `id`, `user_id`, `created_at`, `last_seen_at`, `ip_hash`, `user_agent`, `revoked_at`. The Owner can list and revoke active sessions — the recovery path if a laptop is lost.

## 4.5 Password reset & email verification

Single-use, **hashed-at-rest** tokens with a 30-minute expiry, invalidated on use and on any subsequent reset request. **Response is identical whether or not the address exists** (no account enumeration). Reset completion revokes all sessions and sends a notification email to the account address — so an attacker-initiated reset is visible to the victim.

New admin accounts are invite-only, created by the Owner, with a verification step. **No public registration endpoint exists.**

## 4.6 Two-factor authentication

**TOTP (RFC 6238), mandatory for Owner and Editor roles.** Not optional.

Justification: this admin panel controls the public representation of a person whose credibility is his professional asset, containing metadata about defence projects. A single compromised password without a second factor allows an attacker to publish arbitrary content under his name. The reputational blast radius far exceeds the friction of an authenticator app.

Ten single-use recovery codes, displayed once, stored hashed. WebAuthn/passkeys documented as the preferred upgrade — better phishing resistance and better UX — to be adopted when the platform support and the client's device situation are confirmed.

## 4.7 Account recovery

Recovery codes are the primary path. If those are lost, recovery is **manual, out-of-band, and performed by the maintainer with identity verification** — deliberately not self-service, because a self-service 2FA reset is a 2FA bypass. Documented in a runbook (§14.6).

## 4.8 Brute-force protection & rate limiting

| Surface                | Limit                                  | Action on breach                                        |
| ---------------------- | -------------------------------------- | ------------------------------------------------------- |
| Login, per account     | 5 failures / 15 min                    | Lock 15 min, exponential thereafter; notify the account |
| Login, per IP          | 20 failures / 15 min                   | Temporary block                                         |
| Password reset request | 3 / hour per address, 10 / hour per IP | Silent throttle                                         |
| 2FA verification       | 5 attempts per session                 | Invalidate session, require re-login                    |
| Enquiry form           | 3 / hour per IP, 5 / day per email     | Reject with a human message                             |
| Search API             | 30 / min per IP                        | 429 with `Retry-After`                                  |

Counters live in Upstash Redis (§1.13) because serverless instances share no memory — **in-process rate limiting in a serverless deployment provides essentially no protection**, and it is a common silent failure.

**Timing:** login must take constant time whether the account exists or not (compare against a dummy hash) to prevent enumeration by response time.

**No CAPTCHA** on the enquiry form (P3 §11) — an accessibility barrier and an insult to the target audience. Spam is handled by a honeypot field, a submission-timing heuristic, rate limiting, and server-side content scoring.

## 4.9 Audit logging

Append-only `audit_log`: `id`, `actor_user_id`, `actor_role`, `action` (`create|update|publish|unpublish|delete|restore|login|login_failed|permission_change|export`), `entity_type`, `entity_id`, `diff jsonb` (before/after for changed fields only), `ip_hash`, `user_agent`, `occurred_at`.

**Database-level protection: the application role holds `INSERT` only — no `UPDATE`, no `DELETE`.** An append-only guarantee enforced by grants, not by discipline.

**Always logged regardless of volume:** authentication events, permission and consent field changes, publish/unpublish, deletion and restore, user and role changes, data export.

**Why this matters specifically here:** if a dispute ever arises over whether a defence client authorised publication of a project, the audit log is the only evidence of who set `imagery_permission = granted`, when, and from where. Retention: **24 months minimum**, exported monthly to cold storage.

---

# SECTION 5 — CMS ARCHITECTURE

## 5.1 Principle: everything visible is editable, nothing structural is

**Editable:** all copy, all media, all project data, navigation labels and ordering, contact details, response-window text, SEO fields, page visibility toggles, FAQ, statistics and their sources, ordering everywhere.

**Not editable:** layout, grid, typography scale, colour tokens, motion, component structure.

This boundary is the design system's survival mechanism. Phase 2 established that "a 1px misalignment reads as incompetence" (Law 3). A CMS offering free-form layout controls guarantees that within a year the site will contain a centred heading over left-aligned body, and the fair-face premise will have collapsed. **Content freedom, structural discipline.**

Where genuine flexibility is needed, it is offered as **constrained choices** — a Statement Card may be "with rule" or "without rule", never "with arbitrary padding".

## 5.2 Content modelling approach

**Structured fields, not a page builder.** A project is a project with typed fields, not a stack of arbitrary blocks. Reasoning: structured content is queryable (the Expertise counts), portable (a redesign reuses it), consistently rendered, and machine-readable for structured data.

The **one** exception: long-form bodies (About chapters, Leadership clauses, articles, project narratives) use a **constrained block editor** offering paragraph, heading levels 2–3, pull quote, list, image with caption, fact strip, and marginalia note. Ten block types, all design-system-native. No arbitrary HTML.

**Rich text is stored as JSON, never HTML.** JSON is portable across renderers, safe from stored XSS by construction, queryable, and survives a front-end rewrite. HTML in a database is a decade-long regret.

## 5.3 Dashboard

Purpose-built landing view for the client, not a generic collection list:

- **Needs attention** — items blocking publication: projects missing permission status, media missing alt text, drafts untouched for 30 days, statistics marked `estimated`. **The dashboard surfaces exactly the governance gaps that the constraints will otherwise reject at publish time**, so the editor learns before being blocked.
- **Recent enquiries** — count of unread, with direct links.
- **Recently edited** — resume-where-you-left-off.
- **Publishing queue** — scheduled items.
- **Site health** — last deploy, last backup, broken-link count.

## 5.4 Media library

Grid and list views; filter by category, project, orientation, usage; **"unused media" filter** (the only practical way to control storage growth); focal-point selector honouring Phase 2's art-directed crops; **alt-text required before an image can be attached to published content**; bulk tag and bulk delete with usage-check protection; drag-and-drop upload with progress; automatic variant generation (§6).

**Usage panel per asset:** "used in 3 places" with links. Prevents the classic deletion-breaks-a-page incident.

## 5.5 Publishing workflow

```
draft ──► in review ──► scheduled ──► published ──► archived
  ▲          │              │             │
  └──────────┴──────────────┴─────────────┘  (unpublish / revert)
```

Contributors create drafts; Editors and the Owner publish. **Preview** renders the draft through the real front end at a signed, expiring URL — the client sees the actual page, not an approximation, which is the difference between a CMS he trusts and one he avoids.

Publish is transactional: status change → audit entry → cache-tag revalidation → sitemap regeneration.

## 5.6 Scheduling

`scheduled` status with `publish_at`. A cron job runs every 5 minutes, promotes due items, revalidates, and writes to `scheduled_jobs`. **Failures alert** rather than failing silently — a talk announcement that never went live is a real business loss and the classic silent-cron failure.

## 5.7 Revision history, restore, trash

Per §3.7 and §3.5. Presented to the client in plain language: **"Version history"** and **"Trash"**, never "revisions" or "soft delete". Both documented on page one of the manual.

## 5.8 Bulk actions, search, filters, taxonomy

Bulk publish/unpublish/tag/delete with a confirmation stating exactly what will change. Admin search covers title, slug and body across collections. Saved filter views ("Defence projects missing imagery permission") — genuinely useful for a content-entry push of 32 projects.

Taxonomy: sectors (fixed, 7), districts (fixed, 64), organisations (managed), article tags (free-form, deduplicated on create).

## 5.9 Editorial safeguards

| Safeguard             | Behaviour                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Publish checklist     | Blocks publish on: missing alt text, missing SEO title, missing permission status, `estimated` statistics, flagship sheet missing a narrative section — each with a plain-language explanation |
| Unsaved-changes guard | Warn on navigate-away                                                                                                                                                                          |
| Concurrent editing    | Optimistic locking with a version token; a conflict shows a diff rather than silently overwriting                                                                                              |
| Character guidance    | Live counts against SEO title/description targets — advisory, not blocking                                                                                                                     |
| Dangerous actions     | Type-to-confirm for hard delete and for URL change                                                                                                                                             |

---

# SECTION 6 — MEDIA SYSTEM

## 6.1 Pipeline

```
upload → validate (magic bytes, size, dimensions)
       → strip EXIF / re-encode
       → generate variants (AVIF + WebP × 6 widths)
       → extract dominant colour + blurhash
       → store in R2 (public or private bucket)
       → persist metadata row
       → require alt text before publication
```

## 6.2 Validation

Content type determined by **magic bytes, never by file extension or client-supplied MIME**. Allowlist: JPEG, PNG, WebP, AVIF, HEIC (converted), PDF, MP4. Size caps: 25 MB images, 50 MB PDFs, video via the Stream direct-upload flow. Dimension caps reject decompression bombs. PDFs are scanned for embedded JavaScript and rejected if present.

## 6.3 Variants & responsive delivery

Six widths — 480 / 768 / 1024 / 1440 / 1920 / 2560 — in AVIF with WebP fallback, quality 72–80 (P2 §6.5). Art-directed crops per breakpoint using the stored focal point, so a portrait is never centre-cropped through the subject's face. Explicit `width`/`height` on every image to hold CLS < 0.02. Dominant-colour placeholder, then a 320ms fade (P2 §8.3 #11) — no blur-up, which costs an extra decode for fashion.

Budgets enforced in CI: **hero ≤ 220 KB, card thumbnail ≤ 90 KB.**

## 6.4 EXIF stripping — a security control, not hygiene

**All uploaded images are re-encoded server-side and stripped of EXIF metadata before storage. This is mandatory, enforced by a database constraint (§3.3), and it is a security requirement specific to this client.**

Reasoning: Phase 2 §6.3 identifies **drone aerial photography** as the highest-value image class for this brand. Drone imagery carries GPS coordinates, altitude, timestamps and airframe identifiers in EXIF by default. A meaningful share of this client's portfolio is **defence and government installations** — cantonments, a naval base, a border-guard headquarters, a divisional military HQ.

Publishing geotagged aerial imagery of military installations is a serious, irreversible disclosure — and it would happen entirely by accident, because EXIF is invisible in every normal viewing workflow.

Re-encoding also normalises colour profiles and eliminates malformed-metadata parser exploits. **This single control is the highest-value security decision in this document**, and it exists only because the threat model was derived from the client's actual portfolio rather than from a generic checklist.

## 6.5 Private assets

Restricted documents live in a **private bucket** served through short-lived signed URLs generated per request after an authorisation check. No public listing. No guessable paths. Signed URLs are not cached at the CDN edge.

## 6.6 Alt text & metadata

Alt text is **required before publication** and is authored separately from the caption (P2 §5.11) — they serve different purposes and duplicating one into the other is a common accessibility failure. Fields: `alt_text`, `caption`, `credit`, `category`, `consent_status` for identifiable people, `usage_rights`, `source_project_id`.

**The asset register Phase 2 §6.5 required — usage rights, publication permission, personal consent, credit line — is these four database columns.** A governance requirement satisfied by schema rather than by a spreadsheet nobody updates.

## 6.7 Video & 360

Cloudflare Stream direct upload; HLS playback; **captions mandatory before publish** (accessibility requirement, P3 §8); poster frame from the design system; **no autoplay ever**. 360° assets are click-to-load behind a static poster with a stated payload weight, desktop only (P3 §0.4 #6).

---

# SECTION 7 — API ARCHITECTURE

## 7.1 Posture: minimise the public surface

The public site is server-rendered. The browser fetches almost nothing. **Every endpoint that does not exist cannot be attacked, rate-limited, versioned, documented or broken.**

## 7.2 Data flow

| Operation      | Mechanism                       | Reasoning                                                          |
| -------------- | ------------------------------- | ------------------------------------------------------------------ |
| Page reads     | RSC → repository → Postgres     | No client fetch, no endpoint, no bundle cost                       |
| Enquiry submit | **Server Action**               | Framework-provided CSRF protection; no hand-written endpoint       |
| Search         | `GET /api/search`               | Genuinely needs to be callable from the client                     |
| Filter/sort    | **URL params + server render**  | P3 requires shareable URLs; also removes the need for a filter API |
| CMS operations | Payload's own authenticated API | Not public                                                         |
| Revalidation   | `POST /api/revalidate`          | Signed webhook                                                     |
| Health         | `GET /api/health`               | Monitoring                                                         |
| Email events   | `POST /api/webhooks/email`      | Signed                                                             |

**Total public HTTP surface: four endpoints.** That is the architecture working.

## 7.3 Endpoint specifications

**`GET /api/search?q=&type=&limit=`**
Public, read-only. Zod-validated (`q` 2–100 chars, `limit` ≤ 20). Returns published, permission-cleared results only, grouped by type. Rate limit 30/min/IP. Cache: 60s edge, `stale-while-revalidate`. Never returns drafts, soft-deleted rows, or restricted content.

**`POST /api/revalidate`**
HMAC-signed with a shared secret, timestamped, replay-protected (±5 min window, nonce cache). Body names entity type and id. Revalidates the precise tags. Returns which tags were purged, for observability. Failure alerts — a missed revalidation means stale content, which the client will report as "the site is broken".

**`GET /api/health`**
Returns app version, commit SHA, and dependency probes: database `SELECT 1`, R2 head request, Redis ping. Sub-100ms budget. Used by uptime monitoring and by deploy verification.

**`POST /api/webhooks/email`**
Signature-verified bounce/complaint ingestion. Updates deliverability metrics; alerts on a bounce-rate threshold.

## 7.4 Conventions

**Errors** — one envelope everywhere:
`{ error: { code, message, details?, requestId } }` where `code` is a stable machine string (`RATE_LIMITED`, `VALIDATION_FAILED`, `NOT_FOUND`), `message` is human-readable and **safe to display**, and `requestId` correlates to logs. **Internal errors never leak stack traces, SQL, or file paths** to the client — a generic message plus a `requestId` the user can quote.

**Pagination** — cursor-based for admin lists (stable under concurrent writes); offset acceptable for the public index, which renders all 32 rows anyway.

**Filtering/sorting** — allowlisted fields only. Never interpolate a client-supplied string into an `ORDER BY`; map to a fixed set of permitted columns. This is where a lot of otherwise-safe ORM code introduces injection.

**Caching** — explicit `Cache-Control` per route: static pages `public, max-age=0, s-maxage=31536000, stale-while-revalidate` (edge holds until revalidated); search `s-maxage=60`; all authenticated and Server Action responses `private, no-store`.

**Versioning** — not needed for four endpoints with a single first-party consumer. If a client portal introduces external consumers, version by path (`/api/v1/`) at that point. Premature versioning is overhead.

## 7.5 Rate limiting

Edge middleware, Redis-backed, per §4.8. Every limited response carries `Retry-After` and `X-RateLimit-*`. Limits are configuration, not constants, so they can be tuned without a deploy.

## 7.6 Payload's generated APIs — attack-surface reduction

Payload auto-generates REST and GraphQL endpoints for every collection. **Left at defaults, this exposes far more surface than this system needs.** Required hardening:

1. **Disable GraphQL entirely.** No consumer needs it; it adds introspection, query-depth and aliasing attack surface.
2. Require authentication on all REST collection endpoints; **no anonymous read**, because the public site reads through repositories, not through the API.
3. Verify access-control functions apply to the REST layer, not merely to the admin UI.
4. Include Payload's endpoints in the security test suite (§13.7), not just the hand-written four.

**This is the most likely place for an accidental data exposure in this stack** and is called out explicitly for that reason.

---

# SECTION 8 — SEO ARCHITECTURE

## 8.1 The disambiguation problem drives the strategy

Phase 2 §9.9 established that a second professional shares this exact name. **The primary SEO objective is therefore entity disambiguation, not keyword ranking.** The site must become the canonical machine-readable identity for _this_ Abu Helal Rashid Reza.

Mechanisms: `Person` structured data with `sameAs` pointing to the correct LinkedIn profile; consistent `jobTitle` and `worksFor`; `alumniOf` (BUET, North South University) and `memberOf` (PMI, IEB) as strong corroborating entities; discipline included in every `<title>` and every social card; one canonical `Person` node referenced by `@id` from every page rather than repeated inconsistently.

## 8.2 Metadata

Generated per route from CMS fields with deterministic fallbacks (`seo_title` → `name` → collection default). Title pattern: `{Entity} — {Qualifier} | Abu Helal Rashid Reza`. Descriptions 140–160 characters, authored not truncated. Canonical URL on every page, self-referential by default. Filtered index URLs canonicalise to the unfiltered index (P3 §5 L) — shareable for humans, non-duplicating for crawlers.

## 8.3 Structured data (JSON-LD)

| Route         | Types                                                                                           |
| ------------- | ----------------------------------------------------------------------------------------------- |
| Landing       | `Person` (canonical `@id`), `WebSite` + `SearchAction`                                          |
| Project sheet | `CreativeWork` with `locationCreated`, `dateCreated`, `client`, `ImageObject`; `BreadcrumbList` |
| Career        | `Person.hasOccupation` → `Occupation` per role with dates                                       |
| Credentials   | `EducationalOccupationalCredential`, `Organization`                                             |
| Article       | `Article` with `author` → the canonical `Person` `@id`                                          |
| Contact       | `ContactPoint`, `FAQPage`                                                                       |
| Media item    | `Article` / `VideoObject` / `PodcastEpisode`                                                    |
| Event         | `Event`                                                                                         |

**Generated from the database, never hand-authored per page** — hand-maintained JSON-LD drifts from the visible content within months, and mismatched structured data is a penalty risk. **Schema validity is asserted in CI** (§13.6): a build fails if a route emits invalid JSON-LD.

## 8.4 Sitemaps & robots

`sitemap.xml` generated from published, permission-cleared content with accurate `lastmod` from `updated_at`. Split into an index if it ever exceeds 50,000 URLs (it will not). A separate **image sitemap** — this matters once the Gallery activates, because architectural photography is a genuine discovery channel. `robots.txt` disallows `/admin` and `/api`; `/search` is `noindex`. Preview deployments emit `noindex` **globally** — a leaked indexed preview is a real and common SEO incident.

## 8.5 Redirects & URL hygiene

Per §3.6: slug changes create 301s automatically. No redirect chains. Trailing-slash behaviour fixed and consistent. Lowercase URLs enforced. A weekly broken-link job checks internal links and external media links, and reports.

## 8.6 Performance as SEO

Core Web Vitals are ranking inputs and are budgeted in §9. The static-first architecture makes them structurally achievable rather than something to be optimised toward later.

## 8.7 Internationalisation readiness

`hreflang` generation, path-prefixed locales, and localised metadata fields are all stubbed at launch per §3.9, so Bangla activation is content work rather than an architecture change.

---

# SECTION 9 — PERFORMANCE STRATEGY

## 9.1 Budgets (from P2 §9.11, treated as acceptance criteria)

| Metric                      | Target              | Enforced by              |
| --------------------------- | ------------------- | ------------------------ |
| LCP (4G, mid-range Android) | < 1.8 s             | Lighthouse CI, field RUM |
| CLS                         | < 0.02              | Lighthouse CI            |
| INP                         | < 150 ms            | Field RUM                |
| FCP                         | < 1.2 s             | Lighthouse CI            |
| Initial route JS            | < 120 KB compressed | `size-limit` CI gate     |
| Fonts total                 | < 180 KB            | Build assertion          |
| Largest image               | < 220 KB            | Media pipeline           |
| Lighthouse mobile           | ≥ 95 all categories | CI gate on 5 routes      |

**Budgets fail the build.** A budget that only produces a warning is a suggestion.

## 9.2 Why the targets are structurally achievable

**The Landing LCP element is text, not an image** (P3 §2 L). Pre-rendered HTML from the edge + a preloaded, subset, self-hosted variable font = a text LCP measured in a few hundred milliseconds. Most sites fight LCP because they chose an image hero; this design did not, and the architecture capitalises on it.

## 9.3 Rendering strategy per route

| Route                                                                       | Strategy                                                                                     |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Landing, About, Leadership, Expertise, Credentials, Privacy, Terms, Sitemap | Fully static, revalidated on publish                                                         |
| Work index                                                                  | Static; filtering is server-rendered per URL, with the common (unfiltered) case pre-rendered |
| Project sheets (×32)                                                        | Fully static, generated at build                                                             |
| Career                                                                      | Static                                                                                       |
| Gallery, Media                                                              | Static, paginated                                                                            |
| Contact                                                                     | Static shell; the form is an interaction island                                              |
| Search                                                                      | Dynamic, edge-cached 60s                                                                     |
| Admin                                                                       | Fully dynamic, `no-store`, excluded from all caches                                          |

**Partial Prerendering** is applied narrowly — a static shell with a dynamic hole for genuinely live values (e.g. the Expertise capability counts if they ever need to be real-time). It is not applied by default; a fully static page is faster than a partially prerendered one, and PPR is a tool for pages that _must_ be dynamic.

## 9.4 JavaScript strategy

Interaction islands only. The following ship **zero** client JavaScript: the Work index table, project sheet narrative, career timeline (static render; the spine draw is CSS scroll-driven where supported), credentials, privacy, terms, sitemap, and all long-form prose.

Client JS exists only for: navigation and mobile menu, mode toggle, search overlay, filter controls, lightbox, sheet sequence, the as-drawn/as-built slider, form handling, and the three scroll-linked effects.

Third-party scripts: **zero.** Analytics is a single small first-party-proxied script. No tag manager — a tag manager is an unbounded, unreviewed injection point and would invalidate the CSP.

## 9.5 Fonts

Self-hosted WOFF2, variable, subset to the required character ranges. Exactly **two preloads** (Display 400, Text 400). `font-display: swap` with **metric-matched fallbacks** so the swap causes near-zero layout shift — the primary defence of the 0.02 CLS budget.

## 9.6 Images

Per §6.3. Hero eager + preloaded; everything else lazy with explicit dimensions. AVIF first. Gallery is the single biggest performance risk (P3 §10) and is budget-verified **before** activation, not after.

## 9.7 Caching, prefetching, streaming

Four-layer cache per §1.13. Prefetch primary navigation on viewport entry, secondary links on hover intent. Streaming used only where a slow boundary genuinely exists (admin lists) — streaming a static page adds overhead for no gain.

## 9.8 Bundle discipline

Route-level budgets in CI; bundle analysis on every PR with a diff comment; tree-shakeable imports only (no barrel-file re-exports of large modules, which silently defeat tree shaking); dynamic import for the lightbox, the comparison slider and the search overlay — all interaction-triggered and none needed at first paint.

## 9.9 Database performance

Every list query covered by an index; N+1 prevented by explicit joins in the repository layer; `EXPLAIN ANALYZE` recorded for the ten hottest queries and re-checked quarterly; slow-query logging above 200 ms; connection pooling appropriate to serverless (pooled connection string, not direct).

**The static-first architecture means production database load is near zero** — queries run at build and on publish, not per request. This is the deepest performance decision in the document: **the fastest query is the one that ran yesterday.**

---

# SECTION 10 — SECURITY

## 10.1 Threat model

Explicit, because generic checklists produce generic protection.

| Threat                                                                               | Likelihood | Impact                                    | Priority |
| ------------------------------------------------------------------------------------ | ---------- | ----------------------------------------- | -------- |
| Admin credential compromise → defamatory or false content published under his name   | Low        | **Severe, reputational, hard to reverse** | **1**    |
| Accidental disclosure of restricted defence project data or geotagged aerial imagery | **Medium** | **Severe, potentially legal**             | **1**    |
| Enquiry PII breach (Ministry officials' contact details)                             | Low        | High                                      | 2        |
| Stored XSS via CMS content                                                           | Low        | High                                      | 2        |
| Automated spam / form abuse                                                          | **High**   | Low                                       | 3        |
| DDoS / scraping                                                                      | Medium     | Low (CDN absorbs)                         | 4        |
| Supply-chain compromise via a dependency                                             | Medium     | High                                      | 2        |

**Priority 1 is not "hackers." It is accidental disclosure and account takeover.** The controls below are weighted accordingly.

## 10.2 XSS

Rich text stored as **JSON, rendered through a typed serializer with a fixed node allowlist** — there is no HTML string to sanitise, which eliminates the entire stored-XSS class by construction rather than by filtering. No `dangerouslySetInnerHTML` anywhere; enforced by a lint rule that fails the build. Strict CSP with per-request nonces as defence in depth. All output contextually encoded by the framework.

## 10.3 CSRF

Server Actions carry framework-level CSRF protection. Session cookies are `SameSite=Lax`. State-changing operations are never `GET`. Webhooks use HMAC signatures with replay protection rather than cookies.

## 10.4 SQL injection

Parameterised queries exclusively via the ORM. **The two genuine risk points are dynamic `ORDER BY` and dynamic filter columns** — both handled by allowlist mapping (§7.4), never string interpolation. Raw SQL is permitted only in migrations and only under review.

## 10.5 Headers & CSP

| Header                         | Value                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy`      | `default-src 'self'`; `script-src 'self' 'nonce-…' 'strict-dynamic'`; `style-src 'self' 'nonce-…'`; `img-src 'self' data: <r2-domain>`; `media-src 'self' <stream-domain>`; `font-src 'self'`; `connect-src 'self' <analytics>`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; `object-src 'none'`; `upgrade-insecure-requests` |
| `Strict-Transport-Security`    | `max-age=63072000; includeSubDomains; preload`                                                                                                                                                                                                                                                                                                       |
| `X-Content-Type-Options`       | `nosniff`                                                                                                                                                                                                                                                                                                                                            |
| `Referrer-Policy`              | `strict-origin-when-cross-origin` — a **privacy** control (P2 §9.10), preventing full-URL leakage to any external destination                                                                                                                                                                                                                        |
| `Permissions-Policy`           | Deny camera, microphone, geolocation, payment, USB, interest-cohort                                                                                                                                                                                                                                                                                  |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                                                                                                                                                                                                                                                                                                                        |
| `Cross-Origin-Resource-Policy` | `same-site`                                                                                                                                                                                                                                                                                                                                          |

**CSP is deployed in report-only mode first**, violations are reviewed, then it is enforced. Shipping a strict CSP straight to enforcement reliably breaks something on a Friday.

Because the architecture has **zero third-party scripts**, this CSP is genuinely strict rather than nominally strict — most sites' CSPs are diluted by analytics and tag managers until they protect little. **The declined dependencies in §1.14 are what make this header meaningful.**

## 10.6 Input validation

Zod at every trust boundary: form submissions, search parameters, webhook payloads, route params, environment variables **validated at boot** (a missing or malformed env var should fail startup loudly, not surface as a null-pointer error at 2am).

## 10.7 File upload security

Per §6.2 and §6.5: magic-byte validation, re-encoding, EXIF stripping, size and dimension caps, PDF JavaScript detection, private bucket with signed URLs, no execution from storage, filenames normalised (never trust a client filename), path traversal impossible because keys are generated server-side.

## 10.8 Secrets management

No secrets in the repository, ever — enforced by a pre-commit secret scanner and by CI secret scanning. Platform-managed environment variables, distinct per environment. **Preview environments never receive production secrets** and use a branch database. Rotation schedule: annually, and immediately on any personnel change. `.env.example` documents every required variable with no values.

## 10.9 Dependency & supply chain

Automated dependency updates with grouped PRs; CI fails on high/critical advisories; lockfile committed and integrity-checked; a monthly review of new transitive dependencies. **`npm`/`pnpm` install scripts disabled by default** in CI. Minimal dependency count (§1.14) is itself the primary supply-chain control.

## 10.10 Privacy by architecture

No third-party fonts, maps, video (until Stream, first-party-proxied), analytics cookies, advertising pixels, or session recording. Enquiry IPs stored **hashed**, purged at 24 months. `Referrer-Policy` restricts outbound leakage. **Every claim on the Privacy page (P3 §14) is guaranteed by an architectural decision, not by a policy sentence** — which is the only honest way to publish a privacy page.

## 10.11 Incident response

A documented runbook (§14.6): detect → contain (revoke sessions, rotate secrets, disable the affected surface) → assess (audit log, access log) → remediate → notify (client, and data subjects if PII is implicated) → post-mortem. **Reviewed once a year, because an untested runbook is fiction.**

---

# SECTION 11 — ACCESSIBILITY ARCHITECTURE

Phase 2 §9.10 and Phase 3's per-page **K** sections define the requirements. This section defines how they are _guaranteed_ rather than intended.

## 11.1 Standard

**WCAG 2.2 Level AA as the floor; AAA contrast for all body text** (P2 §2.6). Not aspirational — a CI gate.

## 11.2 Architectural enablers

| Requirement                    | Architectural guarantee                                                                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Semantic HTML                  | Design-system primitives render correct elements by default; a heading component cannot produce a `div`. Heading hierarchy validated in tests.                          |
| Keyboard operability           | Headless primitives (Radix/Ark) for dialog, tabs, disclosure, combobox — the four patterns where hand-rolled ARIA reliably fails. Everything else uses native elements. |
| Focus management               | Dual-ring focus token (P2 §2.4) in the base layer; **a lint rule fails the build on any `outline: none` without a replacement indicator.**                              |
| Contrast                       | Contrast ratios computed from tokens in a unit test; a token change that breaks a documented pairing fails CI.                                                          |
| Reduced motion                 | Motion tokens resolve through the media query at the token layer, so honouring `prefers-reduced-motion` is the default and forgetting it requires deliberate effort.    |
| Alt text                       | Enforced at the database and CMS layers (§6.6), not left to the renderer.                                                                                               |
| Screen readers                 | Landmark structure in the shared layout; per-page requirements from P3 **K**.                                                                                           |
| The timeline's visual argument | Duration stated in text on every role block (P3 §4K) — an authoring requirement encoded as a required field.                                                            |

## 11.3 Verification

`@axe-core/playwright` across **all 15 routes** in CI, at three breakpoints, in both colour modes. Keyboard-only traversal test per route asserting a logical, complete tab order. Manual NVDA and VoiceOver passes on the five core routes before each release. 200% zoom and 320px-width passes. Monochrome pass (P2 §2.6). Reduced-motion pass reviewed as a **first-class deliverable**, not a degraded mode.

**Automated tooling catches roughly a third of real accessibility defects.** The manual passes are therefore mandatory and scheduled, not optional.

---

# SECTION 12 — DEPLOYMENT & OPERATIONS

## 12.1 Environments

| Env                  | Purpose                       | Database                                              | Data                       | Indexing                      |
| -------------------- | ----------------------------- | ----------------------------------------------------- | -------------------------- | ----------------------------- |
| **Local**            | Development                   | Local Postgres or a Neon dev branch                   | Seeded, synthetic          | n/a                           |
| **Preview** (per PR) | Review, E2E, visual diff      | **Ephemeral Neon branch**, auto-created and destroyed | Seeded, synthetic          | `noindex`, password-protected |
| **Staging**          | Client UAT, release rehearsal | Long-lived branch, anonymised copy                    | Anonymised production copy | `noindex`, protected          |
| **Production**       | Live                          | Primary                                               | Real                       | Indexed                       |

**Preview environments must never hold real enquiry data.** A production database copy in a shareable preview URL is a PII breach. Staging copies are anonymised by an automated script (§12.9), not by intention.

## 12.2 Branching & release

Trunk-based: short-lived branches → PR → preview + full CI → squash merge to `main` → automatic production deploy. `main` is always deployable. Protected branch: required reviews, required status checks, no force-push. Conventional Commits drive an auto-generated changelog. Tagged releases for rollback reference.

## 12.3 CI pipeline (blocking gates)

```
1  install (cached)         6  E2E — Playwright on preview
2  lint + import boundaries 7  a11y — axe, 15 routes × 3 bp × 2 modes
3  typecheck (strict)       8  visual regression — 5 routes × 3 bp × 2 modes
4  unit + integration       9  Lighthouse CI — budget assertions
5  build + bundle budget   10  structured-data validation
                           11  migration dry-run against a branch DB
                           12  secret scan + dependency audit
```

Gate 8 is the mechanical enforcement of Phase 2's governance condition that **"alignment is a CI gate, not a taste debate"** (P2 §11.4). It is the difference between a fair-face design system and an aspiration.

## 12.4 Migrations

Versioned, sequential, committed, **forward-only**. Reviewed like code. Applied in a pre-deploy step; a failure aborts the deploy before traffic shifts.

**Expand/contract for anything destructive:** (1) add the new column, (2) dual-write, (3) backfill, (4) switch reads, (5) drop the old column in a _later_ release. This is what makes zero-downtime deploys possible and what prevents a rollback from encountering a schema it cannot read. **Every destructive migration is preceded by an on-demand backup.**

## 12.5 Rollback

| Failure                | Response                                                       | Time     |
| ---------------------- | -------------------------------------------------------------- | -------- |
| Bad application deploy | Platform instant rollback to the previous immutable deployment | < 1 min  |
| Bad migration          | Roll forward with a corrective migration (never `down`)        | < 30 min |
| Data corruption        | Point-in-time restore to a new branch, verify, promote         | < 4 h    |
| Content mistake        | CMS version restore — **client self-service**                  | < 2 min  |

**Down-migrations are not used.** They are rarely tested, frequently wrong, and give false confidence. Roll forward.

## 12.6 Configuration

All configuration through validated environment variables (§10.6). No environment-conditional business logic (`if (production)` branching in feature code is how staging stops representing production). Feature visibility — e.g. the hidden Media and Gallery pages (P3 §0.2) — is **CMS data**, not a code flag, so the client can activate a page without a deploy.

## 12.7 Monitoring & alerting

Per §1.11. Alert on: 5xx rate above baseline, **enquiry submission failure rate** (the only conversion path), **email bounce rate** (a silent total failure mode), failed scheduled job, failed backup, certificate expiry, uptime check failure, Core Web Vitals field regression. Deliberately **not** on infrastructure metrics — this is a serverless application and CPU alerts would be noise.

## 12.8 Health checks & deploy verification

`/api/health` probes dependencies. Post-deploy smoke test hits five critical routes plus a synthetic enquiry submission against a test address, and **automatically rolls back on failure**.

## 12.9 Backup & disaster recovery

| Asset         | Method                                             | Frequency  | Retention  | Location                      |
| ------------- | -------------------------------------------------- | ---------- | ---------- | ----------------------------- |
| Database      | Provider PITR                                      | Continuous | 30 days    | Primary provider              |
| Database      | `pg_dump`, encrypted                               | Nightly    | 90 days    | **R2 — a different provider** |
| Media         | R2 object versioning                               | On write   | 90 days    | R2                            |
| Media         | Cross-bucket replication                           | Nightly    | 30 days    | Second region                 |
| Audit log     | Export                                             | Monthly    | 24 months  | Cold storage                  |
| Code + config | Git                                                | On commit  | Indefinite | GitHub + one mirror           |
| Secrets       | Documented inventory, values in a password manager | On change  | —          | Offline                       |

**Targets: RPO ≤ 5 minutes, RTO ≤ 4 hours.**

**Two independent providers hold recoverable copies**, so a single-vendor account compromise or billing failure is survivable — a real and under-considered failure mode for small projects.

**Quarterly restore drill, mandatory and recorded:** restore the previous night's dump into a fresh branch, run integrity checks, verify a sample of media resolves, record the elapsed time. **A backup that has never been restored is a hypothesis.** The drill result is a tracked artefact; a failed or skipped drill is an incident.

---

# SECTION 13 — TESTING STRATEGY

## 13.1 Philosophy

This is a content site with a small, high-consequence interactive surface. **Test what breaks and what matters, not everything.** Coverage percentage is not the target; a suite that catches the failures that would actually damage the client is.

## 13.2 The pyramid, right-sized

| Layer             | Tool                                                     | Scope                                                                                                 | Volume      |
| ----------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------- |
| **Unit**          | Vitest                                                   | Pure logic: formatting, slugs, duration maths, permission filters, Zod schemas, contrast calculations | ~150 tests  |
| **Integration**   | Vitest + a real Postgres (Testcontainers or a branch DB) | Repositories, constraints, access functions, migrations                                               | ~60 tests   |
| **E2E**           | Playwright                                               | 8 critical journeys                                                                                   | ~8 specs    |
| **Accessibility** | axe-playwright                                           | 15 routes × 3 bp × 2 modes                                                                            | automated   |
| **Visual**        | Playwright screenshots                                   | 5 core routes × 3 bp × 2 modes = 30 baselines                                                         | automated   |
| **Performance**   | Lighthouse CI                                            | 5 routes, budget assertions                                                                           | automated   |
| **SEO**           | Custom assertions                                        | Metadata presence, JSON-LD validity, canonical correctness, sitemap integrity                         | automated   |
| **Security**      | ZAP baseline + custom                                    | Headers, auth boundaries, **Payload REST authorisation**                                              | per release |

## 13.3 Integration tests that matter most

The governance constraints (§3.4) are the highest-value tests in the suite, because they encode ethical and legal commitments:

- Publishing a testimonial without granted consent **must fail**.
- Publishing a project with `text_permission ≠ granted` **must fail**.
- Publishing a statistic sourced as `estimated` **must fail**.
- Publishing an image without `exif_stripped` **must fail**.
- An Editor attempting to modify a permission field **must be denied**.
- A repository read **must never** return soft-deleted or restricted content.
- A slug change **must** create a redirect row in the same transaction.

**These seven tests are the system's conscience.** They are non-negotiable and reviewed on every change to the access or schema layer.

## 13.4 E2E journeys

Landing → Work index → filter by sector → open a sheet → enquire (with pre-routing verified) · Search from keyboard shortcut to result · Career page keyboard traversal · Mobile menu open/navigate/close · Admin login with 2FA → edit → preview → publish → verify the public page updated · Form validation and error recovery · 404 recovery · Mode toggle persistence.

## 13.5 Visual regression

30 baselines. **Threshold near zero**, because in a fair-face system a 1px shift is a defect (P2 Law 3). Baselines are reviewed and approved as a deliberate act, never auto-accepted. Font loading is deterministic in the test environment to prevent flake.

## 13.6 SEO & structured-data testing

Every route asserts: a unique title within length bounds, a description, a canonical, an OG image, valid JSON-LD against the schema.org shapes, and exactly one `h1` with no skipped heading levels. Sitemap entries resolve with 200s. **A build that emits invalid structured data fails**, because invalid markup is worse than absent markup.

## 13.7 Security testing

Automated header assertions; authentication boundary tests (unauthenticated access to every admin route and every Payload REST endpoint must 401/403); rate-limit behaviour; file-upload rejection cases (wrong magic bytes, oversized, PDF with JavaScript, image bomb); **EXIF-stripping verification with a real geotagged sample file** — the test that protects the §10.1 priority-1 threat.

## 13.8 Cross-browser & device

Chromium, Firefox, WebKit in CI. Manual verification on a **real mid-range Android device on a real 4G connection** before launch — Phase 2 §13.11 and §13.12 flagged dark-hero legibility in Dhaka daylight and scroll-effect performance on mid-range hardware. Neither is verifiable in an emulator, and both are real risks for this audience.

## 13.9 What is deliberately not tested

Design-system primitives beyond their a11y contract (covered by visual regression); third-party library internals; static prose content. Testing these produces maintenance burden without catching real defects.

---

# SECTION 14 — DOCUMENTATION PLAN

## 14.1 Principle

**Documentation is the deliverable that determines whether this system survives ten years.** The team will change; the client is non-technical; the original decisions will be invisible by year three. Documentation is scoped accordingly and is treated as part of "done".

## 14.2 Architecture Decision Records — the highest-leverage artefact

Numbered, immutable, in `docs/adr/`. Format: Context · Decision · Alternatives considered · Consequences · Status.

Minimum initial set: ADR-000 boring architecture · 001 Next.js · 002 Payload · 003 Postgres/Neon · 004 static-first rendering · 005 Drizzle over Prisma · 006 R2 + Stream · 007 Postgres FTS · 008 governance-in-schema · 009 no third-party scripts · 010 localisation enabled day one · 011 EXIF stripping · 012 forward-only migrations.

**An ADR is written when a decision is made, not retrospectively.** The value is in capturing the _rejected_ alternatives — that is what stops a future engineer re-litigating a settled question or, worse, silently reversing it without knowing the reason.

## 14.3 Architecture documentation

System context and container diagrams; the request lifecycle for a static page and for an enquiry; the caching and invalidation model; the trust boundaries; the environment topology. Diagrams as text-based source (committed, diffable), never as binary images that rot.

## 14.4 Database documentation

Auto-generated ERD and column reference from the schema (regenerated in CI so it cannot drift), plus a hand-written companion explaining **why** the non-obvious pieces exist — the permission fields, the consent constraint, the `source` field on statistics, the slug-freeze policy. The generated part covers _what_; the written part covers _why_, and only the latter has real value.

## 14.5 CMS user manual — written for the client

Task-based, plain language, screenshot-led, no jargon. Not a feature tour.

Priority order: _How to fix a typo_ · _How to undo something you just broke_ (version restore, page one — he will need this first and will be anxious) · _How to add a project_ · _How to add photographs and why alt text is required_ · _How to publish and when it appears live_ · _What the permission fields mean and why you must not guess_ · _How to read enquiries_.

**The permission-fields page is the most important page in the manual** and should be written jointly with whoever manages the client relationship, because misunderstanding it has legal consequences.

Delivered as a PDF and a video walkthrough. **A 20-minute recorded session is worth more than 40 pages of prose** to a non-technical executive.

## 14.6 Runbooks

Deploy and rollback · restore from backup (with the last drill's timing) · incident response · account recovery when 2FA is lost · rotating a leaked secret · adding a new admin user · activating a hidden page · the annual dependency and framework upgrade.

## 14.7 Developer onboarding

Target: **a new engineer opens a correct PR within 30 minutes.** One command to a running local environment with seeded data. A guided first task. A map of the codebase pointing at the boundary rules (§2.3). Onboarding time is measured on the next hire and the document is corrected from that observation.

## 14.8 API documentation

OpenAPI for the four public endpoints. Small enough to be exhaustive and therefore actually correct.

## 14.9 Maintenance calendar

| Cadence   | Task                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| Weekly    | Dependency PR review; broken-link report                                                    |
| Monthly   | Audit-log export; deliverability review; unused-media review                                |
| Quarterly | **Restore drill**; index usage review; Lighthouse field-data review; access review          |
| Annually  | Framework/CMS major upgrade window; secret rotation; incident-runbook rehearsal; ADR review |

**This calendar is the difference between a system that is alive in year five and one that is a security liability.** It should be a contractual retainer item, not goodwill.

---

# SECTION 15 — FUTURE ROADMAP & SCALABILITY

Phase 3 §21 defined the content roadmap. This section defines the **technical** cost of each, and — importantly — which are cheap because of decisions made now.

| Feature                     | Technical work                                                                            | Cost                                  | Enabled by a Phase 4 decision                                                              |
| --------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Blog / articles**         | Collection exists; route + index                                                          | **Low**                               | Schema and template already specified                                                      |
| **Publications**            | Extends articles with a citation field                                                    | Low                                   | —                                                                                          |
| **Media coverage**          | Collection exists; unhide the page                                                        | **Trivial**                           | Feature visibility is CMS data, not code                                                   |
| **Gallery activation**      | Unhide; verify image budget                                                               | **Trivial**                           | Media pipeline built day one                                                               |
| **Awards**                  | Table exists; unhide; split the route at ≥3                                               | **Trivial**                           | Reserved-not-absent schema                                                                 |
| **Speaking / events**       | `Event` collection + structured data                                                      | Low                                   | —                                                                                          |
| **Newsletter**              | Double opt-in flow, ESP integration, unsubscribe, consent records                         | **Medium**                            | Table stubbed; **GDPR-style consent handling is the real work, not the sending**           |
| **Video library**           | Stream already integrated; needs captions workflow                                        | Low                                   | Video architecture chosen upfront                                                          |
| **Podcast**                 | Audio player, transcripts (also an SEO asset), RSS feed                                   | Medium                                | —                                                                                          |
| **Digital downloads**       | Gated download with email capture                                                         | Medium                                | —                                                                                          |
| **Appointment booking**     | Self-hosted scheduler or click-to-load third party                                        | Medium                                | Click-to-load consent pattern already specified (P3 §0.4)                                  |
| **Multi-language (Bangla)** | Translation, `hreflang`, locale routing, **search re-evaluation**                         | **Medium** — would have been **High** | **Localisation enabled day one (§3.9).** The single biggest cost avoided in this document. |
| **AI-powered search**       | pgvector extension, embedding pipeline, hybrid retrieval                                  | Medium                                | Postgres already in place; pgvector is an extension, not a new datastore                   |
| **AI chat assistant**       | RAG over site content, guardrails, **hallucination risk**                                 | **High — and not recommended**        | See below                                                                                  |
| **Client portal**           | **Separate auth realm**, separate user table, per-project access, document sharing, audit | **High**                              | §4.1 keeps the realms separable                                                            |
| **Project dashboard**       | Portal-dependent; live project status                                                     | High                                  | —                                                                                          |
| **Consulting services**     | Reuses the Expertise clause pattern; extends enquiry types                                | Low                                   | Enquiry type enum is extensible                                                            |

**On the AI chat assistant, an explicit architectural recommendation against:** this site's entire value is _verifiable factual precision_ about defence and government projects. A generative assistant that confidently states something false about a Bangladesh Navy project — under his name, on his own domain — is a reputational risk category that no amount of prompt engineering removes. **AI-assisted _search_ (retrieval over indexed content, returning citations) carries no such risk and is the correct expression of the idea.** Recorded as a recommendation, not a refusal — the client may overrule it, and if so the mitigation is strict retrieval-only grounding with visible citations, a refusal-by-default posture, and no free-text generation about project facts.

## 15.4 Ten-year sustainability

| Horizon    | Expected work                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| Year 1     | Launch, content backfill, activate Media and Gallery, one framework upgrade                                 |
| Years 2–3  | Blog cadence, Bangla localisation, first design refresh at the **token layer only**                         |
| Years 4–5  | Framework major upgrade; re-evaluate hosting (Workers/OpenNext); search engine re-evaluation                |
| Years 6–10 | Likely one full front-end rebuild — **and the database, content model and media library survive it intact** |

**That last line is the point of the whole architecture.** Content is modelled independently of its presentation, stored as structured JSON rather than HTML, in a database the client owns, with media in an S3-compatible bucket. A future rebuild replaces the rendering layer and inherits ten years of content. **The presentation layer is the disposable part; the content model is the asset.**

---

# SECTION 16 — TECHNICAL RISK ASSESSMENT

| #   | Risk                                                                                                                                                   | Sev        | Likely                   | Mitigation                                                                                                                                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **The client never uses the CMS.** A non-technical executive with a demanding day job; the site is stale in 12 months and reads as an inactive career. | **High**   | **High**                 | Radically simple editing paths; a 20-minute video manual; a dashboard that shows exactly what needs attention; **and a content retainer priced into the proposal.** This is a commercial mitigation, not a technical one, and pretending otherwise is how this fails. |
| 2   | **Content backfill never completes.** 32 project sheets plus ~8,000 words (P3 §22 risk 1).                                                             | **High**   | **High**                 | Two visibly different sheet tiers so a facts-only sheet is honest, not half-finished; a CMS import path from a structured spreadsheet for the initial 32 rows; the dashboard's "needs attention" queue.                                                               |
| 3   | **Payload major-version upgrades.** The largest recurring maintenance obligation.                                                                      | Medium     | High                     | Configuration and hooks only, never a core fork; annual upgrade window in the maintenance calendar; integration tests cover the access layer, which is where upgrades break.                                                                                          |
| 4   | **Bus factor of one.** One maintainer who knows the system.                                                                                            | **High**   | Medium                   | ADRs, runbooks, a 30-minute onboarding target, minimal exotic dependencies. **§0.3's rejections exist substantially to serve this risk.**                                                                                                                             |
| 5   | **Vendor concentration.** Vercel, Neon, Cloudflare, Resend, Sentry, Upstash.                                                                           | Medium     | Low                      | All replaceable: Postgres is portable, R2 is S3-compatible, the app is standard Next.js. **No proprietary datastore, no proprietary query language.** Exit cost is measured in days, not quarters.                                                                    |
| 6   | **Region misconfiguration.** Functions or database defaulting to a US region.                                                                          | Medium     | **Medium**               | Explicitly asserted at provisioning and verified by a latency check in the deploy smoke test. **This is a silent performance killer and easy to get wrong once and never notice.**                                                                                    |
| 7   | **Accidental disclosure of restricted content.**                                                                                                       | **Severe** | Low (with controls)      | Repository-layer permission filter (§2.4); database constraints; EXIF stripping; Owner-only permission fields; the seven conscience tests (§13.3).                                                                                                                    |
| 8   | **Payload's generated REST/GraphQL left open.**                                                                                                        | High       | **Medium**               | GraphQL disabled; auth required on all collection endpoints; explicitly included in security tests (§7.6). Called out because it is the most probable accidental-exposure path in this stack.                                                                         |
| 9   | **Email deliverability failure.** Enquiries submit successfully and land in spam. Silent, total conversion loss.                                       | **High**   | Medium                   | SPF/DKIM/DMARC, dedicated sending subdomain, bounce webhooks, **alerting on bounce rate**, and a synthetic enquiry in the post-deploy smoke test.                                                                                                                     |
| 10  | **Gallery performance regression** on activation.                                                                                                      | Medium     | Medium                   | Budgets verified before activation; Lighthouse gate includes the Gallery route once live.                                                                                                                                                                             |
| 11  | **Postgres FTS inadequate for Bangla.**                                                                                                                | Medium     | Medium (on localisation) | Documented now (§1.7); decision point deferred to the localisation project with Meilisearch as the named alternative.                                                                                                                                                 |
| 12  | **Over-engineering relative to actual need.**                                                                                                          | Medium     | **Medium**               | §0.3's explicit rejections; the staged build in §17.2; a standing instruction to justify any new service against the three drivers (§0.4).                                                                                                                            |
| 13  | **Image optimisation cost growth.**                                                                                                                    | Low        | Low                      | Documented threshold (~5,000 images) with a named migration path.                                                                                                                                                                                                     |
| 14  | **Migration failure in production.**                                                                                                                   | High       | Low                      | Expand/contract; dry-run against a branch DB in CI; pre-migration backup; forward-only.                                                                                                                                                                               |
| 15  | **CSP breaks a feature after enforcement.**                                                                                                            | Low        | Medium                   | Report-only period first; violation review; CSP assertions in tests.                                                                                                                                                                                                  |

---

# SECTION 17 — ENGINEERING RECOMMENDATIONS BEFORE DEVELOPMENT

## 17.1 Blocking — do not start the build without these

1. **Resolve the Phase 2 §14 and Phase 3 §22 content blockers.** Architecture cannot compensate for absent content. Specifically: hero copy, the six flagship project narratives, and confirmation of the exact project count.
2. **Client decision on the CMS trade-off** — Payload (recommended, content in your database, no per-seat cost) versus Sanity (better editor experience, content leaves the database). This decision changes §3, §5 and §7 and cannot be deferred past week one.
3. **Custom domain and professional email** (P2 §13.6). Blocks DNS, deliverability configuration, and the Contact page.
4. **Confirm PMP status** — held or in progress. It is a database value with legal implications if misstated.
5. **Verify region availability** for functions and database near Dhaka, and confirm the pairing.
6. **Legal review of Privacy and Terms** by a qualified Bangladeshi professional. The architecture guarantees the technical claims; it does not make the documents legally sufficient.
7. **Agree the content-maintenance model** — self-service, retainer, or hybrid. Risk 1 is the highest-probability failure mode in this document and it is a commercial decision, not an engineering one.

## 17.2 The staged build — recommended sequence

Do not build all of §3–§15 before launching. Stage it so the highest-risk, highest-value work is validated first.

| Stage                           | Scope                                                                                                               | Rationale                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **0 · Foundations** (1 wk)      | Repo, CI skeleton, tokens, boundary lint, env validation, ADR-000..012                                              | Quality gates before code, not after               |
| **1 · Content spine** (2 wk)    | Schema, migrations, **all governance constraints**, repositories, seed data                                         | The conscience tests pass before any UI exists     |
| **2 · CMS** (2 wk)              | Payload collections, RBAC, media pipeline with EXIF stripping, publish→revalidate                                   | Unblocks content entry, which is the critical path |
| **3 · Public core** (3 wk)      | Landing, Work index, project sheet, Career — the four routes that carry the argument                                | Earliest possible client and user validation       |
| **4 · Remaining routes** (2 wk) | About, Leadership, Expertise, Credentials, Contact, Search, 404, legal, sitemap                                     |                                                    |
| **5 · Hardening** (1.5 wk)      | CSP enforcement, full a11y and visual suites, Lighthouse budgets, security tests, backups + **first restore drill** | Gates are enforced, not aspirational               |
| **6 · Launch** (0.5 wk)         | DNS, deliverability verification, monitoring, smoke tests, client training                                          |                                                    |

**Content entry runs in parallel from Stage 2 onward.** It is the critical path, and treating it as a post-build activity is how these projects miss dates.

## 17.3 Ten recommendations that matter most

1. **Build the governance constraints in Stage 1, before any UI.** They are the system's conscience and are almost impossible to retrofit once content exists.
2. **Enable localisation on day one** (§3.9). The cheapest expensive decision available.
3. **Strip EXIF from day one** (§6.4). The highest-consequence control in the document.
4. **Disable Payload's GraphQL and lock its REST layer in Stage 2**, not during hardening.
5. **Set up visual regression before the design is finished**, so the baselines grow with the work instead of being retrofitted onto 30 screens.
6. **Write the CMS manual while building the CMS**, not after. Documentation written from memory is documentation written wrongly.
7. **Run the first restore drill before launch**, not after. An untested backup is a hypothesis.
8. **Verify the region pairing with a measured latency check**, not by reading a configuration file.
9. **Import the 32 projects from a structured spreadsheet.** Hand-entering 32 records through a web form is where content backfill dies.
10. **Price the maintenance calendar (§14.9) into the engagement.** A system with no maintenance owner degrades into a liability in about three years.

---

# SECTION 18 — ARCHITECTURAL SELF-REVIEW

Three passes, each attacking the previous. Fixes are already applied above; the reasoning is recorded so the build team can see what was rejected.

## PASS 1 — Attacking the technology choices

**1.1 · I initially specified a bespoke CMS.** It would have matched the design system perfectly and been genuinely satisfying to build. It was also 6–10 weeks of work reimplementing auth, RBAC, versioning, media handling, scheduling and trash — and then a permanent maintenance obligation on a project with a bus factor of one. **Corrected to Payload**, and the reasoning is now the leading argument in §1.4: _the largest ten-year liability available to this project was the one I was about to create._

**1.2 · I had drifted toward a dedicated search service.** Meilisearch is a pleasant piece of technology and it would have been wrong: one more service to run, monitor, secure, back up and keep in sync, for **55 documents**. Corrected to Postgres FTS — **and in doing so I found the genuine limitation** (no Bengali configuration) that a vendor-first decision would have hidden until the localisation project. §1.7 now states the constraint and names the decision point.

**1.3 · Charts, maps and animation libraries were in the stack by reflex.** Phase 3 contains no charts, the map is a static hand-authored SVG, and Phase 2 permits three scroll effects. **Three dependencies removed** (§1.14) — and their removal is what makes the strict CSP in §10.5 genuinely strict rather than nominally strict. The security benefit was not the original motivation; it emerged from the discipline.

**1.4 · The database region was unspecified.** A US-default database with a Dhaka audience adds ~250ms to every uncached query and would have silently destroyed the INP budget while every dashboard looked green. Now an explicit provisioning requirement, a deploy-time latency check, and risk 6.

## PASS 2 — Attacking Pass 1's architecture

**2.1 · The governance rules from Phases 2 and 3 lived only in prose.** "Never publish an unconsented testimonial", "never publish an estimated metric", "never publish unpermitted defence imagery" were documentation. Documentation does not survive a tired editor at 11pm, or a new agency in year four who never read Phase 2. **Corrected: they are now CHECK constraints, Owner-only fields, repository-layer filters, and seven mandatory integration tests (§3.4, §4.3, §13.3).** This is the strongest idea in the document and it is not a technology choice — it is the recognition that **ethics enforced by policy will eventually be violated, and ethics enforced by schema cannot be.**

**2.2 · EXIF stripping was on my checklist as routine hygiene.** Then I re-read Phase 2 §6.3: drone aerial photography is the highest-value image class for this brand, and the portfolio is full of cantonments, a naval base, and a border-guard headquarters. **Geotagged aerial imagery of military installations, published by accident, because EXIF is invisible in every normal workflow.** Promoted from a hygiene bullet to a priority-1 security control with a database constraint and a dedicated test using a real geotagged sample (§6.4, §13.7). **The lesson generalises: this control only surfaced because the threat model was derived from the client's actual portfolio rather than from a generic checklist.**

**2.3 · Payload's auto-generated REST and GraphQL endpoints were unaddressed.** I had specified a beautifully minimal four-endpoint public surface while the CMS was quietly generating a full CRUD API for every collection. **Corrected in §7.6:** GraphQL disabled, authentication required, access functions verified at the REST layer, and explicitly included in security testing. Flagged as risk 8 because **it is the most probable accidental-exposure path in this stack and it is invisible in the architecture diagram.**

**2.4 · Preview environments were going to receive a production database copy.** Convenient, standard, and a PII breach — real enquiry data from Ministry officials sitting behind a shareable preview URL. **Corrected: ephemeral branch databases with synthetic data for previews; anonymised copies for staging, anonymised by an automated script rather than by intention** (§12.1).

**2.5 · "Everything is editable" would have destroyed the design system.** Phase 2's central claim is that a 1px misalignment reads as incompetence. A CMS with layout controls guarantees that within a year someone centres a heading over left-aligned body. **Corrected in §5.1: content freedom, structural discipline** — with structured fields rather than a page builder, and constrained choices where flexibility is genuinely needed.

## PASS 3 — Brutal attack on Pass 2's output

**3.1 · This architecture is more sophisticated than the client's actual usage will justify, and I should say so plainly.** Four roles, mandatory 2FA, an append-only audit log, quarterly restore drills, 30 visual-regression baselines, and a maintenance calendar — for a personal website with one editor who edits a few times a month. **Every individual control is defensible; the aggregate is heavier than the situation demands.**

My honest defence is that the _sensitivity_ is genuinely high even though the _scale_ is trivially low, and sensitivity is what should drive security posture. **But I want the trade named rather than buried:** the audit log, mandatory 2FA and the quarterly drill are calibrated to defence-adjacent content, not to traffic. **If the client's real content turns out to be entirely commercial with no defence metadata, roughly a third of §4 and §10 could be relaxed without harm.** That is a conversation to have at Stage 1, and §17.2's staging exists partly so it can be had before the cost is sunk.

**3.2 · The single most likely failure of this entire project is not technical, and no architecture in this document addresses it.** Risk 1: the client never uses the CMS. He is a COO running an 11-project development portfolio; the probability that he logs in monthly to publish an essay is low. If that happens, every versioning, scheduling, workflow and RBAC feature specified here is **dead weight**, and the site is stale within a year — which reads as an inactive career, which is the precise opposite of the brief's purpose.

**The mitigation is commercial, not architectural: a content retainer.** I have priced it into §17.1 item 7 as a blocking decision rather than leaving it as an optimistic assumption, because **an architecture that assumes a behaviour change in a busy executive is an architecture built on a wish.**

**3.3 · I have specified a testing strategy whose most valuable tests protect requirements that do not yet have content.** The seven conscience tests guard permission and consent fields for defence projects — and at the time of writing, _not a single publication permission has actually been sought_ (P2 §13.2). **The system will be beautifully guarded around an empty room.** This is not wrong — the guards must exist before the content arrives, not after — but it does mean the tests will pass trivially for months and could rot unnoticed. **Improvement now applied: the seed data for every environment includes a restricted defence project and an unconsented testimonial**, so the constraints are exercised against realistic data on every single test run rather than only when real content eventually appears.

**3.4 · Two vendor claims in this document are stated more confidently than I can verify.** Specifically: database region availability near Dhaka, and current platform feature parity. **I have converted both to verification steps rather than assertions** (§1.3, §1.12, §17.1 item 5). Any architecture document that asserts a provider's regional footprint from memory is one procurement cycle away from being wrong, and an architect who does not flag that is transferring their uncertainty to the build team silently.

**3.5 · The staged build's estimates are engineering-only and will be wrong.** Twelve weeks in §17.2 excludes content production, client review cycles, permission clearance for defence projects (which is an _external_ dependency with no controllable timeline), photography, and legal review. **A realistic calendar is closer to 20–24 weeks**, and the binding constraint is almost certainly permission clearance — an activity with zero engineering content and unbounded latency. **Stating twelve weeks without that caveat would have been the most misleading sentence in the document.**

**3.6 · What I would change if I could change one thing.** Nothing in the architecture. **I would run Stage 1 — schema plus governance constraints plus seed data — as a two-week spike before the rest of the engagement is committed.** It is the cheapest possible way to discover whether the content model actually fits the client's real projects, whether the permission fields match how his clients actually grant clearance, and whether the honesty constraints are workable in practice or merely admirable on paper. **Every remaining uncertainty in this document is a content-model uncertainty, and two weeks of schema work against real data would resolve more of them than another fifty pages of specification.**

## What I believe is genuinely strong here

Governance enforced as database constraints rather than documentation · EXIF stripping derived from the client's actual portfolio rather than a checklist · localisation enabled on day one for near-zero cost · the four-endpoint public surface · declined dependencies making the CSP genuinely strict · Owner-only permission fields · capability counts as `COUNT(*)` so the Expertise page cannot lie · slug immutability with transactional redirects · a content model that will outlive two front-end rebuilds.

## What is merely competent

The deployment pipeline (standard, correctly assembled, unremarkable). The testing pyramid (right-sized, not novel). The folder structure (good conventions, no insight). Documentation planning (thorough, and its value depends entirely on whether anyone maintains it).

**End of Phase 4. No production code has been written.**

**Phase 5 gate:** implementation should not begin until §17.1 items 1–7 are resolved, and Stage 1 should be run as a discrete spike with its own review before the remaining stages are committed.
