# PHASE 3 — COMPLETE UI/UX BLUEPRINT & PAGE-BY-PAGE SPECIFICATION

## Abu Helal Rashid Reza — Executive Digital Presence

**Document status:** Design specification. No implementation.
**Version:** 3.0
**Date:** 6 August 2026
**Depends on:** Phase 1 (Discovery, Brand Strategy, IA) · Phase 2 ([02-DESIGN-SYSTEM.md](02-DESIGN-SYSTEM.md))
**Audience:** Design leadership, client approval, engineering handoff

---

# SECTION 0 — PREAMBLE, GOVERNANCE & RECONCILIATION

## 0.1 What carries forward (not restated)

This document assumes and does not repeat: the **Fair Face** creative concept and its four laws; the **dual-register model** (THE RECORD / THE VIEW); the colour, type, grid, spacing, elevation, motion and icon token systems; component grammar; photography direction; accessibility and performance budgets. All are in Phase 2 and are referenced by section number throughout, e.g. _(P2 §5.6)_.

Three Phase 2 decisions govern every page below and are worth restating in one line each because every specification here obeys them:

1. **Structure is the ornament.** The grid, the hairline, the alignment _are_ the decoration.
2. **Register alternation.** No two consecutive sections share a register. The Record earns the View; the View gives the Record meaning.
3. **Launch-state resilience.** Zero photography exists. Every page must be complete and premium with no imagery on day one.

## 0.2 Launch state vs. mature state — the governing doctrine of this phase

This is the single most important structural decision in Phase 3, and it is what separates this blueprint from an aspirational mood deck.

**Every page is specified twice**: as a **LAUNCH STATE** (buildable today from resume-verified facts and zero media assets) and as a **MATURE STATE** (the same page after photography, permissions, media coverage, awards and essays arrive). The two share one layout skeleton, one component set and one token layer. **Nothing structural changes between them.** Assets fill reserved volumes; they do not restructure pages.

Why this matters: an "unlimited design expectations" brief plus an empty asset library normally produces a beautiful specification that cannot be built, followed by six months of grey placeholder boxes. Specifying both states makes the launch honest and the growth path automatic.

| Page                            | Launch state                     | Blocked on                  | Mature-state upgrade              |
| ------------------------------- | -------------------------------- | --------------------------- | --------------------------------- |
| Landing                         | Complete                         | copy                        | portrait, project imagery         |
| About                           | Complete                         | interview                   | portrait P2/P3                    |
| Career                          | **Strongest page at launch**     | nothing                     | company marks, site photography   |
| Projects (index)                | **Complete and strong**          | nothing                     | thumbnails                        |
| Project (detail)                | Text-complete, 3 of 5 sheets     | interviews, permissions     | gallery, as-drawn/as-built, drone |
| Leadership                      | Complete                         | interview                   | pull-quote portrait               |
| Expertise                       | **Complete and strong**          | nothing                     | none needed                       |
| Media                           | **Hidden at launch**             | verified items              | full index                        |
| Credentials                     | Complete (memberships/education) | nothing                     | awards sub-section                |
| Gallery                         | **Hidden at launch**             | photography                 | full contact sheet                |
| Contact                         | Complete                         | professional email decision | office photograph                 |
| Search                          | Complete                         | nothing                     | more content to search            |
| 404 / Privacy / Terms / Sitemap | Complete                         | legal review                | none                              |

**Rule: a navigation item does not exist until its page has content.** Launch nav is 6 items. Media and Gallery appear later. An empty page behind a nav link is the fastest way to destroy the credibility this entire project exists to build.

## 0.3 IA reconciliation — 15 pages against a 6-item navigation

The Phase 3 brief names 15 pages. Phase 1's IA specified a maximum of 6 primary navigation items, and Phase 2 §9.2 reaffirmed it (executives locate, they do not explore). Both are correct; they operate at different levels. Reconciliation:

| Tier                 | Items                                                                      | Where it lives                                                |
| -------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Primary nav (6)**  | Work · Career · Leadership · Expertise · About · Contact                   | Header, always visible                                        |
| **Secondary routes** | Project detail (per project) · Credentials & Recognition · Media · Gallery | Reached from parent pages and footer; own URLs, own SEO value |
| **Utility routes**   | Search · 404 · Privacy · Terms · Sitemap                                   | Footer + system-triggered                                     |

**Two brief-named pages are deliberately merged**, and this is a judgement call presented for client approval, not a silent edit:

1. **Awards → merged into "Credentials & Recognition"** with Memberships, Education and Certification. Rationale: awards are currently _not available in the provided documents_. A dedicated Awards page with nothing in it is worse than no page. The merged page is substantive today (BUET, NSU EMBA, PMP, PMI, IEB, LFB, CNBL, BGCL) and contains a reserved, pre-designed Awards block that activates the moment a single award exists. **If the client supplies three or more awards, this splits into its own page with no redesign** — the block is already specified.
2. **Career Timeline remains its own primary page** (brief Page 3) but the Landing page carries a _preview_ of it, and the About page _references_ it rather than duplicating it. One timeline dataset, three presentations, zero content duplication.

**Total: 15 routes, 6 nav items.** Both constraints satisfied.

## 0.4 Conflict register — Phase 3 brief vs. Phase 2 rulings

The brief requests eight things Phase 2 explicitly restricted. Silently complying would break the design system; silently refusing would ignore the client. Each is resolved below, honouring the _intent_ of the request while protecting the system.

| #   | Brief asks for                      | Phase 2 ruling                                                                                      | Resolution                                                                                                                                                                                                                                                                      | Intent preserved?                                                  |
| --- | ----------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 1   | **Mega Menu**                       | Rejected — signals corporate bloat (P2 §5.2)                                                        | A **Section Menu**: a single restrained two-panel dropdown on _Work_ only — sector list left, live-updating preview right. 480px wide, 7 items, one preview. Not a full-width mega panel.                                                                                       | Yes — fast access to sectors, without the bloat signal             |
| 2   | **Image carousel**                  | Near-prohibited (P2 §5.15)                                                                          | The project **Sheet Sequence**: manual advance only, no autoplay, keyboard-operable, position shown in mono (`04 / 09`), scroll-snap on touch, all images in DOM for SEO                                                                                                        | Yes — sequential imagery, without the engagement and a11y failures |
| 3   | **Toast**                           | Banned — dismissive for professional interactions (P2 §5.16)                                        | Ban **upheld** for all enquiry/form/error feedback (in-place confirmation instead). One narrow exception created: a **micro-confirmation** chip for reversible, zero-stakes clipboard actions (`Copied`), 2.4s, `role="status"`, never for anything a user would need to act on | Yes — feedback exists; importance is correctly weighted            |
| 4   | **Google Maps**                     | Third-party tiles banned — privacy/referrer leakage to a defence-adjacent audience (P2 §7.5, §9.10) | Custom **static vector map** (1px stroke, no tiles, no scripts) + a plain `Open in Maps` link the user chooses to click. Zero third-party requests until the user acts.                                                                                                         | Yes — location is clear and navigable                              |
| 5   | **Progress bars for expertise**     | Brief itself rejects them                                                                           | Replaced by the **Capability Matrix** — see §6 (Page 6). Self-scored percentages are unverifiable and invite doubt; evidence is unfalsifiable.                                                                                                                                  | Exceeded                                                           |
| 6   | **360° experiences**                | Not addressed; heavy                                                                                | Specified as **click-to-load** only, behind a static poster frame with an explicit weight indicator, desktop-only, never on the critical path. Reserved volume in Gallery mature state.                                                                                         | Yes — future-ready, zero launch cost                               |
| 7   | **Calendar booking**                | Not addressed; third-party embed = privacy + payload risk                                           | **Click-to-load** third-party scheduler behind an explicit consent card, _or_ a self-hosted slot-request form. Never an auto-embedded iframe. Recommended: link-out at launch.                                                                                                  | Yes                                                                |
| 8   | **Testimonials preview** on Landing | Blocked pending written consent (P2 §5.10)                                                          | Section **specified and reserved**, ships hidden. Landing page's launch state routes that volume to the **Client Institutions** strip instead — which is stronger evidence anyway.                                                                                              | Yes, deferred                                                      |

## 0.5 Wireframe notation key

Used in the ASCII wireframes throughout. These are layout diagrams, not markup.

```
┌───┐  block boundary            │  1px hairline rule
▓▓▓▓   image / media volume      ▒▒  drawing-field background (4–6%)
━━━    2px brass rule            ···  reserved volume (mature state only)
[ Aa ] display serif type        ( aa ) sans text type
< 01 > mono / tabular type       ▸ btn  action
◆      brass node / marker       §     section marker (right margin)
│1│…│12│  12-column grid reference
```

Every wireframe is drawn at the **1440 / 2xl** breakpoint unless labelled. Column references are to the P2 §4.2 grid (12 col, 32px gutter, 96px margin, 1320px container).

## 0.6 The per-page specification template

Every page below is specified against the same 13 headings the brief requires, in the same order, so the document is navigable as a reference rather than read once:

**A** Purpose · **B** Business objective · **C** Audience (ranked) · **D** Content hierarchy · **E** Wireframe & layout · **F** Visual hierarchy · **G** User journey · **H** Interaction model · **I** Motion · **J** Responsive · **K** Accessibility · **L** SEO · **M** Scalability & risks

---

# SECTION 1 — GLOBAL COMPONENTS & NAVIGATION SPECIFICATION

Phase 2 §5 defined component _grammar_ (shape, padding, radius, states). This section defines **usage** — which component appears where, in what variant, and under what rule. It is the component usage guide deliverable.

## 1.1 Header / primary navigation

```
│1│    │2│  │3│  │4│  │5│  │6│  │7│  │8│  │9│  │10│ │11│ │12│
┌──────────────────────────────────────────────────────────────┐
│ ◆AHRR      (Work  Career  Leadership  Expertise  About)  ⌕ ☾ ▸Contact │
└──────────────────────────────────────────────────────────────┘
 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ scroll progress (2px brass)
```

| Property     | Specification                                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| Height       | 80px at rest → 64px scrolled (P2 §5.2)                                                                           |
| Zones        | Monogram (col 1) · nav items (cols 4–9, optically centred) · utilities + CTA (cols 10–12)                        |
| Ground       | Transparent over dark hero → `ink.800` @88% + 12px blur on scroll                                                |
| Active state | 1px `brass.500` rule beneath the label, inset to the label's optical width. Never a pill.                        |
| Utilities    | Search (⌕, 44×44) · mode toggle (☾/☀, 44×44) · `Contact` secondary button                                        |
| Persistence  | Never hides on scroll-down. Executives navigate by nav.                                                          |
| Progress     | 2px `brass.500` determinate line at the header's bottom edge — the only permanently animated element on the site |

**Section Menu (Work only)** — the resolved mega-menu (§0.4 #1):

```
 (Work)
   ┌──────────────────────────┬─────────────────────────┐
   │ < SECTORS >              │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
   │ Defence               ▸  │ ▓ preview / drawing   ▓ │
   │ Government            ▸  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
   │ Commercial            ▸  │ [ BNS Sher-E-Bangla ]   │
   │ Residential           ▸  │ ( Patuakhali · 2019 )   │
   │ Industrial            ▸  │ < 12 BUILDINGS >        │
   │ Institutional         ▸  │                         │
   │ Social Infrastructure ▸  │                         │
   │ ──────────────────────── │                         │
   │ All work (32)         ▸  │                         │
   └──────────────────────────┴─────────────────────────┘
   480px total. e2 elevation. 4px radius.
```

- Left panel: 7 sectors + `All work` with a mono count. 40px rows.
- Right panel: preview of one representative project per hovered sector — image in mature state, drawing field + fact strip at launch.
- Open on 90ms hover delay; close on 240ms delay (forgives diagonal mouse travel). Click also opens, for touch and keyboard.
- Keyboard: `↓` enters the list, `→` opens a sector, `Escape` closes and returns focus to the trigger. Full ARIA disclosure pattern with `aria-expanded`.
- **Preview panel is decorative-redundant** — `aria-hidden`, because every item in it is reachable through the left list. Never put unique information in a hover preview.
- Mobile: no Section Menu. `Work` is a direct link; sector filtering happens on the page.

**Mobile header (<1024px):** 64px bar, monogram left, `Menu` label + glyph right (labelled, not a bare hamburger — P2 §5.2). Full-screen `ink.900` overlay, items at `display.3`, 40ms stagger capped at 7, focus trapped, `Escape` and swipe-down close, scroll locked. Panel foot carries tappable phone, email, LinkedIn.

## 1.2 Breadcrumbs

Project detail and secondary routes only. `Work / Defence / BNS Sher-E-Bangla`. Mono, 12px, `slate.500`/`slate.400`, separators as `/` at 40% opacity, current item not linked, `aria-current="page"`. Doubles as `BreadcrumbList` structured data. Never on primary nav pages — breadcrumbs on a top-level page signal a deeper hierarchy than exists.

## 1.3 Footer

`ink.900` in both modes always — the foundation (P2 §5.12). Four columns desktop, stacked mobile.

```
┌──────────────────────────────────────────────────────────────┐
│ ▒▒ drawing field 4% ▒▒                                    §  │
│ ◆AHRR                                                        │
│ [ Abu Helal Rashid Reza ]                                     │
│ ( Civil engineer and construction executive. Dhaka. )         │
│                                                              │
│ < NAVIGATE >     < MORE >         < CONTACT >    < PRESENCE > │
│ Work             Credentials      email          LinkedIn     │
│ Career           Media¹           phone          PMI · IEB    │
│ Leadership       Gallery¹         Dhaka          LFB          │
│ Expertise        Sitemap                         ▸ Profile PDF│
│ About            Search                                       │
│ Contact          Privacy · Terms                              │
│──────────────────────────────────────────────────────────────│
│ © 2026 Abu Helal Rashid Reza    < LAST UPDATED 06.08.2026 >  │
└──────────────────────────────────────────────────────────────┘
¹ appears only when populated
```

`Last updated` stamp is load-bearing for credibility — it signals a maintained presence. **Professional or city-only address only; the residential address is never published** (P2 §13.6).

## 1.4 Global component usage guide

| Component              | Variants                                              | Where used                                                                                         | Where forbidden                                                  |
| ---------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Button**             | Primary / Secondary / Tertiary / Quiet icon (P2 §5.1) | 1 primary per viewport, max                                                                        | Two primaries in one viewport                                    |
| **Card**               | A Project · B Statement · C Credential                | A: Work grid, Landing preview, Related. B: Leadership, About, Expertise. C: Credentials, Education | Never a card inside a card                                       |
| **Fact strip**         | mono key·value row, 3–5 pairs                         | Under every section title and project title; articles, events, credentials                         | More than 5 pairs (becomes a table)                              |
| **Section marker**     | `§ 03 — SELECTED WORK`, right margin cols 10–12       | Every major section, every page                                                                    | Mobile (<768px) — replaced by an eyebrow                         |
| **Index (table-list)** | dense sortable rows                                   | Work index, Media index, Sitemap, Search results                                                   | Fewer than 8 items — use cards                                   |
| **Statistic**          | `figure.xl` + brass rule + eyebrow                    | Landing proof strip, Career, Project sheet, Expertise                                              | Any figure not resume-traceable (P2 §5.7)                        |
| **Timeline**           | proportional spine                                    | Career page (full), Landing (preview, 3 nodes), About (reference link only)                        | Anywhere as decoration                                           |
| **Table**              | header + zebra + tabular figures                      | Project facts, Credentials, Expertise matrix                                                       | Mobile horizontal scroll (reflows to cards)                      |
| **Accordion**          | +/− glyph, 64px rows                                  | Project technical specs, Contact FAQ, Terms                                                        | Hiding primary content                                           |
| **Tabs**               | 2px brass sliding indicator, max 4                    | Work view switch (Index/Grid/Map), Expertise detail                                                | More than 4 items → use filter chips                             |
| **Filter chips**       | 2px radius, `blueprint.600` active                    | Work index, Media index, Gallery                                                                   | As navigation                                                    |
| **Modal**              | 640px, e3                                             | Lightbox, video, mobile enquiry form                                                               | Any content deserving a URL                                      |
| **Dropdown**           | e2, 4px radius                                        | Section Menu, sort control, select fields                                                          | As primary navigation on mobile                                  |
| **Pagination**         | numbered routes                                       | Media index only (>24 items)                                                                       | Work index — all 32 projects render at once for scanning and SEO |
| **Micro-confirmation** | 2.4s chip, `role="status"`                            | Copy-to-clipboard only                                                                             | Form submission, errors, anything actionable                     |
| **Search**             | overlay, `Cmd/Ctrl+K`, `/`                            | Global                                                                                             | —                                                                |
| **Gallery/lightbox**   | contact-sheet grid + lightbox                         | Gallery page, project Sheet Sequence                                                               | Autoplay, zoom-from-thumbnail                                    |

---

# SECTION 2 — PAGE 1: LANDING

## A. Purpose

Convert an unknown senior visitor into a confident evaluator in **under 90 seconds**, and give them something forwardable. It is not a summary of the site; it is a **nine-movement argument** (P2 §9.3) that ends in a decision.

## B. Business objective

Primary: qualified enquiry (consulting · project delivery · speaking). Secondary: profile PDF download (the artefact a procurement officer circulates to a committee). Tertiary: entry into the Work index.

## C. Audience, ranked

1. Government / defence procurement officials · 2. Real-estate developers and boards · 3. International investors and JV partners · 4. Architects and consultants seeking a delivery partner · 5. Media and speaking organisers · 6. Recruiters and executive search.

## D. Content hierarchy

| Level               | Content                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Primary message** | 17 years delivering medium-to-large building and infrastructure projects for the Bangladeshi state and the country's leading developers.              |
| **Secondary**       | Executive operator (2× COO, 8 years at one firm) _and_ hands-on engineer (BUET). Both, not either.                                                    |
| **Supporting**      | 32 named projects · 11 districts · sovereign and defence clients · LEED delivery · BUET + EMBA + PMP                                                  |
| **CTA**             | `View selected work` (primary) · `Download profile` (secondary) · `Request a consultation` (primary, movement 9)                                      |
| **Trust builders**  | Named institutional clients · verifiable project specificity · 8-year COO tenure rendered as length · credential provenance · flawless craft as proxy |

## E. Wireframe & layout

**Movement 1 — Hero** (`100svh`, `ink.900`, drawing field 5%)

```
│1│    │2│ │3│ │4│ │5│ │6│ │7│ │8│ │9│ │10││11││12│
┌──────────────────────────────────────────────────────────┐
│ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ │
│     < ABU HELAL RASHID REZA >                            │
│                                             ┌──────────┐ │
│     [ Seventeen years delivering        ]   │ ▓▓▓▓▓▓▓▓ │ │
│     [ the buildings the country         ]   │ ▓ P1     │ │
│     [ runs on.                          ]   │ ▓ portrait│ │
│                                             │ ▓▓▓▓▓▓▓▓ │ │
│     ( Civil engineer. Construction      )   │ ▓▓▓▓▓▓▓▓ │ │
│     ( executive. Defence, government    )   └──────────┘ │
│     ( and commercial delivery across    )   │<17 YRS  > │
│     ( eleven districts of Bangladesh.   )   │<32 PROJ > │
│                                             │<11 DIST > │
│     ▸ View selected work   ▸ Download       │<5 EXEC  > │
│                                             │           │
│  │                                                       │
│  Scroll                                              §01 │
└──────────────────────────────────────────────────────────┘
```

- Headline `display.hero` (104px at 1440), cols 2–9, max 3 lines, non-breaking space before the final word.
- Right margin cols 10–12: the data stack as **dimension-line annotations** against a 1px vertical hairline — mono, tabular, 4 rows.
- **Launch state:** the portrait volume becomes drawing field at 8% carrying one large section-marker glyph. The hero is complete without a photograph.
- **Mature state:** portrait P1, cols 8–12, full-bleed right and bottom, desaturated to 15% chroma, left-to-right scrim `ink.900` 100%→0% across cols 7–9 so type never crosses unscrimmed image.
- Bottom-left: 64px vertical `brass.500` rule + `Scroll` in mono. **Static.** No bounce.

**Movement 2 — Proof strip** (`ink.900`, continuous with hero, no section break)

```
├──────────────┼──────────────┼──────────────┼──────────────┤
│ < 17 >       │ < 5 >        │ < 32 >       │ < 11 >       │
│ ━━━━         │ ━━━━         │ ━━━━         │ ━━━━         │
│ < YEARS >    │ <EXEC ROLES> │ < PROJECTS > │ < DISTRICTS >│
│ (since 2009) │ (2 as COO)   │ (delivered)  │ (nationwide) │
└──────────────┴──────────────┴──────────────┴──────────────┘
```

Four figures. 1px vertical hairlines between. Count-up 900ms `ease.precise` at 40% entry, once per session. **Every figure resume-traceable** — the exact project count must be client-confirmed and locked before build (P2 §14.10).

**Movement 3 — Positioning statement** (register switch → **VIEW**, `lime.050`)

Asymmetric editorial: `container.text` at cols 2–8. One first-person paragraph, `body.lead` 22px, 66ch. Right margin cols 10–12: `§ 02 — POSITION`. Maximum whitespace above (`space.20`). No imagery. **This is the first moment the site speaks in his voice, and the contrast against the dark hero is the point.**

**Movement 4 — Client institutions** (`lime.100` band, back to **RECORD**)

```
│ < 04 — INSTITUTIONS >                                     │
│ [ Delivered for ]                                         │
│                                                           │
│ Bangladesh Army │ Bangladesh Navy │ Border Guard Bangladesh│
│─────────────────┼─────────────────┼──────────────────────│
│ BEPZA           │ Cox's Bazar Dev.│ Ministry of Education │
│─────────────────┼─────────────────┼──────────────────────│
│ ICT Division    │ Cadet College   │ Dhaka City Corporation│
│                 │ Authority       │                       │
└───────────────────────────────────────────────────────────┘
```

**Typographic client names, not insignia.** This is the recommended default (P2 §13.3): it eliminates all logo-rights risk, avoids recolouring defence insignia, and is more elegant than mixed-provenance logo soup. If the client secures written permission for insignia, the same 3×3 grid accepts marks with no layout change. `heading.5` weight 500, 1px hairline grid, no hover colour change.

**Movement 5 — Selected work** (`lime.050`, RECORD)

Six flagship projects, 3-across × 2 rows. Project cards (P2 §5.4A). Selection principle — **one per sector, chosen for range not for size**: BNS Sher-E-Bangla (defence, scale) · Simple Tree Anarkali (commercial, LEED) · Khurushkul Ashrayan (social infrastructure) · Shimanto Tower (institutional/commercial) · Verona Condominium (residential, current) · Chattogram Divisional Hospital extension (government/technical difficulty). Range beats repetition — six towers would say less than these six.
Closes with a tertiary action: `All 32 projects ▸`.

**Movement 6 — Career trajectory preview** (`ink.900`, RECORD)

The proportional spine (P2 §5.6) truncated to **3 nodes** — Edison (current), Rangs, AWR — with the AWR block at full proportional height so the 8-year tenure lands even in preview. Then `Full career ▸`. Preview and full page share one dataset.

**Movement 7 — The nation-building chapter** (full-bleed, **VIEW**, maximum whitespace)

```
┌──────────────────────────────────────────────────────────┐
│                                                          │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ▓  full-bleed 21:9 — Khurushkul, or contour drawing   ▓ │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│                                                          │
│        [ Not every project is a tower. ]                 │
│                                                          │
│        ( Cyclone shelters. Five hundred homes for )      │
│        ( climate-displaced families at Khurushkul. )     │
│        ( A girls' high school in Dimla. A hospital )     │
│        ( extension in Chattogram. )                      │
│                                                          │
│                                                      §06 │
└──────────────────────────────────────────────────────────┘
```

`space.24` above and below — the largest vertical gap on the site. **Positioned after the timeline deliberately**: by the time the visitor reads about cyclone shelters they already accept his authority, so the fact lands as character rather than as a claim. Copy must stay factual — the project names carry the emotion. No adjectives. **Launch state:** the image volume becomes the single permitted contour drawing field (P2 §7.4).

**Movement 8 — Operating principles** (`lime.050`, **VIEW**)

Three Statement cards (P2 §5.4B), stacked full-width with `space.12` between — not a 3-across grid. A grid would make them read as feature bullets; stacked, each gets its own moment. Numbered `01 / 02 / 03` in mono, 2px brass left rule, `display.3` principle, `body.base` elaboration. Drawn from his stated philosophy — servant leadership, authentic leadership. **Requires interview; placeholder at spec stage.** Closes: `Leadership in practice ▸`.

**Movement 9 — Engagement** (`ink.900`, RECORD)

Three paths, 3-across, then one primary action.

```
│ < 08 — ENGAGEMENT >                                       │
│ [ Three ways to work together ]                           │
│                                                           │
│ ┌───────────────┬───────────────┬───────────────┐         │
│ │ < 01 >        │ < 02 >        │ < 03 >        │         │
│ │ [Consulting]  │ [Delivery]    │ [Speaking]    │         │
│ │ (advisory on  │ (owner-side   │ (leadership,  │         │
│ │  feasibility, │  project      │  sustainable  │         │
│ │  governance,  │  direction)   │  construction)│         │
│ │  delivery)    │               │               │         │
│ └───────────────┴───────────────┴───────────────┘         │
│                                                           │
│           ▸ Request a consultation                        │
│           ( Typical response within two business days )   │
└───────────────────────────────────────────────────────────┘
```

The response-time line materially raises completion — it removes the "will this go into a void?" hesitation. **Only include it if the client commits to it.** An unmet promise here is worse than no promise.

## F. Visual hierarchy

Weight order within the first viewport: headline (104px display) → data stack (mono, right margin) → lead paragraph → primary button → eyebrow. Across the page: dark grounds (movements 1, 2, 6, 9) act as structural anchors; light grounds (3, 4, 5, 8) are the breathing content; the single full-bleed (7) is the crescendo. **Only three brass elements per viewport maximum, and never more than two in the hero** (the scroll rule and the primary button fill).

## G. User journey

| Time     | Behaviour                                            | Design response                                                            |
| -------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| 0–2s     | Composure check. Is this serious?                    | No animation on first paint. Type is present immediately.                  |
| 2–8s     | Reads headline + lead. Decides whether to scroll.    | 12–18 word factual positioning. No slogan.                                 |
| 8–20s    | Scans proof strip. Recalibrates scale upward.        | Four honest numbers, count-up on entry.                                    |
| 20–45s   | Looks for institutional validation.                  | Client names, movement 4. This is the moment scepticism resolves.          |
| 45s–2min | Scans project names for relevance to their own need. | Six projects spanning six sectors.                                         |
| 2–4min   | Assesses seniority.                                  | Timeline preview; AWR block visibly longest.                               |
| 4–6min   | Forms a human impression.                            | Movements 7–8. Character and philosophy.                                   |
| Exit     | Acts or saves.                                       | Movement 9 + footer. Profile PDF for the ones who need committee approval. |

**Three exit ramps by intent:** ready-now → `Request a consultation`; needs-to-justify → `Download profile`; still-evaluating → `All 32 projects`. A single CTA would lose two of three.

## H. Interaction model

| Element               | Interaction                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero data stack       | Static. Not interactive. Resisting the urge to make it clickable is correct — it is annotation, not navigation.                                                                                        |
| Proof figures         | Static. Not links. A number that navigates somewhere is a broken promise.                                                                                                                              |
| Client names          | Not links (no external linking to defence sites). Hover: 1px brass underline draws in, indicating the _group_ is not clickable but is a defined term (tooltip on focus giving the full official name). |
| Project card          | Whole card is one link. Hover: border → `slate.500`, `e1`, image 1.03 scale over 480ms, title gains 1px brass underline. **No lift, no tilt.**                                                         |
| Timeline preview node | Whole role block is a link into the Career page, anchored to that role.                                                                                                                                |
| Principle card        | Static unless it links to Leadership; then whole card is the link.                                                                                                                                     |
| Engagement path card  | Each pre-selects the corresponding `Enquiry type` in the contact form and deep-links to it. This single detail materially improves enquiry quality.                                                    |
| Scroll rule           | Decorative, `aria-hidden`.                                                                                                                                                                             |

## I. Motion

Hero reveal per P2 §8.3 #1 — eyebrow → headline → lead → actions → data stack, 80ms stagger, opacity + 16px Y, `dur.deliberate` `ease.out`, total ≤1.1s, drawing field fades to 5% over 1200ms. Sections 2–9 use section reveal (#2) at 15% entry, once, children staggered 60ms capped at 5. Count-up (#4) at 40% entry. Movement 7's full-bleed carries the ≤8% parallax (#10), pointer-only, ≥1024px only. **Nothing loops. Nothing repeats on scroll-back.**

Reduced motion: all reveals render final-state instantly; count-up shows final values; parallax off; the page loses nothing (P2 §8.5).

## J. Responsive

| Breakpoint        | Landing behaviour                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **3xl ≥1728**     | Container caps at 1440. Margins grow; the grid does not. Hero headline caps at 104px — **it must not keep scaling**, or it becomes a billboard. Extra width goes to margin, reinforcing the drawing-sheet composition.                                                                                                                               |
| **2xl 1440–1727** | Reference design.                                                                                                                                                                                                                                                                                                                                    |
| **xl 1280–1439**  | Container 1240. Hero headline ~88px. Data stack stays in the right margin.                                                                                                                                                                                                                                                                           |
| **lg 1024–1279**  | Container 1120, margin 56. Hero headline ~72px. Portrait volume narrows to cols 9–12. Selected work → 3-across retained. Section markers retained.                                                                                                                                                                                                   |
| **md 768–1023**   | 8-col grid. Hero becomes single-column: headline cols 1–7, data stack moves **below** the actions as a horizontal mono row. Portrait moves to a 4:5 volume above the headline (art-directed crop, not a centre-crop). Selected work → 2-across. Proof strip → 2×2. Engagement → 3-across retained (short labels). Section markers → inline eyebrows. |
| **sm 390–767**    | 4-col. Hero `min-height: 88svh` (not 100 — leaves a scroll hint). Headline 44px, 3–4 lines. Data stack → 2×2 mono grid. Selected work → 1-across, but **only 4 of 6 cards render**, then `All 32 projects ▸`. Six full-width cards on mobile is a 6-screen scroll before movement 6. Proof strip 2×2. Principles stacked. Engagement stacked.        |
| **xs 320–389**    | Headline 40px. All padding steps down one token. No horizontal scroll at any point.                                                                                                                                                                                                                                                                  |

**Mobile-specific decisions:** movement 7's full-bleed switches to a 4:5 crop (21:9 is unreadable at 390px); the timeline preview drops to 2 nodes; the response-time line moves above the button where it is read before the tap, not after.

## K. Accessibility

One `h1` (the hero headline). Movements are `<section>` with `aria-labelledby` pointing at their `h2`. Drawing fields, the scroll rule, hairlines and the Section-Menu preview are `aria-hidden`. Count-up values are also present as static text for screen readers (`aria-live="off"`, value in the DOM from first paint — never announce a counting animation). Client-name grid is a `<ul>`, semantically a list. Hero portrait alt: descriptive, not decorative. Skip-to-content is the first tab stop. Tab order = visual order in all seven breakpoints — verified, because the md breakpoint reorders the hero. Contrast: all body ≥7:1 per P2 §2.6.

## L. SEO

- `<title>`: `Abu Helal Rashid Reza — Civil Engineering & Construction Executive, Dhaka`. Discipline in the title is a **disambiguation requirement**, not a keyword play (P2 §9.9 — a namesake architect exists).
- H1 contains the positioning, not the name alone. Name is in the eyebrow and in structured data.
- Structured data: `Person` (`jobTitle`, `worksFor`, `alumniOf`, `knowsAbout`, `sameAs` → the correct LinkedIn URL), `BreadcrumbList` omitted here, `WebSite` + `SearchAction`.
- Internal links out to all six primary pages plus six project details — the landing page is the site's primary link-equity distributor.
- Client and project names are the highest-value entity keywords on the site and appear as real text, never inside images.
- OG/Twitter card: name + discipline + current role. Never the name alone.
- LCP element is the hero headline (text), not an image — which is _why_ the launch state hits <1.8s comfortably.

## M. Scalability & risks

Movements 7 and 8 accept new content without restructuring. A `Latest insights` movement (3 article cards) inserts between 8 and 9 once two essays exist — the register alternation still holds (V-R). A testimonials movement inserts after 4 when consent exists.

| Risk                                                                 | Mitigation                                                                                                                        |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Nine movements is a long page; mobile users may not reach movement 9 | Nav `Contact` is persistent; movement 5 and 6 both carry forward links; mobile truncates movement 5 to 4 cards to shorten the run |
| Hero headline is placeholder                                         | **Blocking.** Cannot be written from a résumé (P2 §14.2)                                                                          |
| Project count `32` unverified                                        | Must be client-locked pre-build; use `30+` if uncertain (P2 §5.7 honesty rules)                                                   |
| Response-time promise                                                | Only ships if the client commits                                                                                                  |

---

# SECTION 3 — PAGE 2: ABOUT

## A. Purpose

Convert professional respect into **human confidence**. The Work page proves he can build; About answers "do I want this person in the room for two years?"

## B. Business objective

De-risk the human decision. Increase enquiry quality by pre-qualifying on values and working style. Supply the biography that media, event organisers and boards will copy.

## C. Audience

1. Prospective clients past the credibility check · 2. Boards and JV partners assessing fit · 3. Media and event organisers needing a bio · 4. Prospective team members · 5. Recruiters.

## D. Content hierarchy

**Primary:** an engineer who became an operator without stopping being an engineer. **Secondary:** the career arc — site engineer (2009) → construction manager (2013) → COO (2016) → owner-side project director (2025). **Supporting:** BUET, EMBA, PMP; languages; memberships; the sustainability position. **CTA:** `Career in detail` · `Leadership in practice` · `Contact`. **Trust:** first-person voice, specific admissions, credential provenance.

## E. Wireframe & layout — "The Long Read"

This is the site's most **VIEW**-dominant page. Editorial, chaptered, mostly type. It is deliberately the _quietest_ page on the site — and that quiet is only affordable because Work and Career carry the evidence.

```
┌──────────────────────────────────────────────────────────┐
│ ▒▒▒▒ chapter opener — near-empty ▒▒▒▒                    │
│  < ABOUT >                                               │
│  [ I build things that have  ]                            │
│  [ to last. ]                                             │
│                                                      §00  │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  cols 2–8                          cols 10–12 margin      │
│  ( body.large, 66ch )              < 2003 >               │
│  ( Chapter 01 — Formation )        < BUET >               │
│  ( ...BUET, 2003. The first        ( marginalia:          │
│    site. What the classroom          a fact, a date,      │
│    does not teach... )               a place )            │
│                                                           │
│  ━━ pull quote, cols 3–8 ━━                               │
│  [ "..." ]                                                │
│                                                           │
│  ( Chapter 02 — The trade )        < 2009–2013 >          │
│  ...                                                      │
│                                                           │
│  ┌ inline milestone strip ─────────────────────────────┐  │
│  │ ◆──────◆──────◆──────◆──────◆  (mini timeline)      │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                           │
│  ( Chapter 03 — Learning to operate )   < 2016 >          │
│  ( Chapter 04 — What I believe )                          │
│  ( Chapter 05 — What comes next )                         │
│                                                           │
├──────────────────────────────────────────────────────────┤
│ ▓▓ portrait P2 — 4:5, cols 8–12, full-bleed right ▓▓      │
│ ( caption: on site, [project], [year] )                   │
├──────────────────────────────────────────────────────────┤
│ < CREDENTIALS >  (compact 3-across Credential cards)      │
│ ▸ Full credentials   ▸ Career in detail   ▸ Contact       │
└──────────────────────────────────────────────────────────┘
```

**Five chapters** — Formation (BUET, first sites) · The trade (Apan, VOLUMEZERO — learning to build) · Learning to operate (AWR, the COO transition, EMBA) · What I believe (values, sustainability, servant leadership) · What comes next (vision). All chapter _content_ requires interview; the structure is final.

**The marginalia system (cols 10–12) is this page's signature.** Dates, place names, project references, one-line facts, sitting at the baseline of the paragraph they annotate — the drawing-sheet title block applied to prose. It gives a text-only page visual rhythm without imagery, which is exactly what the launch state requires. It is also the single most award-legible layout gesture in the blueprint.

## F. Visual hierarchy

`display.1` chapter opener → `display.2` chapter titles → `body.large` prose (17–19px, 1.62, 66ch) → `quote` pull quotes → mono marginalia. Light ground throughout (`lime.050`) because this page is _read_, not scanned. One image maximum. **Zero statistics** — numbers belong to the Record register; putting them here would break the page's voice.

## G. User journey

Arrives from nav or from a Landing principle card. Reads the opener (2s), scans chapter titles (5s), reads one or two chapters fully (2–4 min), skims marginalia for anchors, reaches credentials, exits to Career or Contact. **Assumption to test: most visitors will not read all five chapters.** Therefore each chapter title must stand alone as a proposition, and the marginalia must carry the factual skeleton for scanners.

## H. Interaction model

Deliberately low. Prose is not interactive. Interactions: (1) a sticky right-margin chapter marker showing reading position, desktop only; (2) marginalia project references link into the Work index, filtered; (3) the inline milestone strip links to Career; (4) `Save as PDF` on the essay — this audience prints and circulates. No hover effects on body text. No scroll-triggered text animation. **A page about a person's character should not perform.**

## I. Motion

Chapter openers: opacity + 16px Y, `dur.slow`, once. Prose: **no reveal animation on paragraphs** — text that fades in as you scroll is the most common way editorial pages become unreadable, and it breaks find-in-page. Pull quotes: the 2px brass left rule draws top-to-bottom over 480ms on entry. Portrait: image fade only. Chapter marker: position indicator updates instantly, no easing.

## J. Responsive

**lg+**: two-zone (prose cols 2–8, marginalia 10–12), sticky chapter marker. **md**: marginalia moves inline as a bordered aside above its paragraph — this is a genuine downgrade, and it is the correct one; a 200px marginalia column at 768px is unreadable. **sm**: single column, 88% width, marginalia becomes a 1px-ruled inline block, chapter marker becomes a collapsed top progress bar, portrait full-width 4:5, `body.large` at 17px with 1.62 line-height retained (never compress line-height on mobile — it is where reading comfort is most fragile). **3xl**: prose measure stays 66ch; the extra width becomes margin. **Measure never grows past 68ch at any breakpoint** (P2 §3.6).

## K. Accessibility

Semantic `<article>` with `<h1>` opener and `<h2>` chapters. Marginalia are `<aside>` associated by `aria-describedby` where they annotate specific prose — and are placed _after_ their paragraph in the DOM so screen-reader order stays coherent even though they render alongside. Pull quotes as `<blockquote>` + `<cite>`. Portrait alt describes the scene and the project. Reading order verified at all breakpoints, especially md where the marginalia reflows. No text-over-image anywhere on this page.

## L. SEO

The site's strongest long-form ranking asset. `<title>`: `About Abu Helal Rashid Reza — Civil Engineer & Construction Executive`. Entity-rich text: BUET, North South University, PMI, IEB, and named employers. `Person` structured data with the full `description`. Canonical biography — media will copy from here, which generates citations. Internal links to Career, Work (filtered), Leadership, Credentials.

## M. Scalability & risks

Chapters are additive; a sixth chapter inserts without redesign. The template becomes the **article template** for the future blog with no changes — this is deliberate, and it means the blog costs almost nothing to add.

| Risk                                                           | Mitigation                                                                                                                                                                                      |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entirely dependent on interview-derived copy                   | **Blocking.** Design cannot be reviewed with placeholder prose — restraint amplifies good writing and exposes bad (P2 §13.5)                                                                    |
| First-person voice may not match the client's comfort          | Present two voice samples (first person / third person) for client selection before writing all five chapters. First person recommended — it is the only page where his actual voice can exist. |
| Text-only page reads thin without the marginalia executed well | Marginalia is a design-review gate, not a decoration                                                                                                                                            |

---

# SECTION 4 — PAGE 3: CAREER TIMELINE

## A. Purpose

Make **17 years of ascent** perceptible in one scroll. This is the page where the résumé's strongest fact — eight continuous years as COO of one firm — becomes a visual fact rather than a line of text.

## B. Business objective

Establish seniority and stability. Pre-empt the two questions every evaluator asks: _has he done this at scale?_ and _does he stay?_

## C. Audience

1. Recruiters and executive search · 2. Boards and JV partners · 3. Government/defence pre-qualification reviewers (who assess _institutional continuity_) · 4. Prospective clients.

## D. Content hierarchy

**Primary:** continuous upward progression, 2009 → present, no gaps. **Secondary:** 2× COO; 8 years at AWR. **Supporting:** per-role responsibilities, achievements, key projects, concurrent education. **CTA:** per-role `Projects from this period ▸`; page-level `Download profile`, `Contact`. **Trust:** duration, absence of gaps, named employers, promotion pattern.

## E. Wireframe & layout — "The Ascent"

```
┌──────────────────────────────────────────────────────────┐
│ < CAREER >   [ Seventeen years, five firms, one line. ]  │
│ ( fact strip: < 2009–2026 > · < 5 FIRMS > · < 2× COO > ) │
├──────────────────────────────────────────────────────────┤
│ col1     │ spine │ cols 3–8 content          │ cols 10–12│
│          │       │                            │           │
│ <2025–  >│  ◆    │ [ Edison Real Estate ]     │ ▓▓▓▓▓▓▓  │
│ <PRESENT>│  │    │ ( General Manager,         │ ▓ site  ▓ │
│          │  │    │   Construction )           │ ▓ photo ▓ │
│          │  │    │ ─────────────────────────  │ ▓▓▓▓▓▓▓  │
│          │  │    │ ( Project Director,        │ (caption) │
│          │  │    │   Verona Condominium )     │           │
│          │  │    │ • 160 katha, Uttara Diyabari         │
│          │  │    │ • 11 projects, Jolshiri              │
│          │  │    │ • Uttara zone supervision            │
│          │  │    │ < KEY PROJECTS  ▸ 3 >                │
│          │  │    │                                       │
│ <2024–  >│  ◆    │ [ Rangs Properties Ltd. ]            │
│ <2025   >│  │    │ ( Chief Operating Officer )          │
│          │  │    │ • operations across supply chain,    │
│          │  │    │   sales & marketing, land & logistics│
│          │  │    │ • sustainable construction adoption  │
│          │  │    │                                       │
│ <2016–  >│  ◆    │ [ AWR Developments (BD) Ltd. ]       │
│ <2024   >│  ┃    │ ( Chief Operating Officer )          │
│          │  ┃    │  ← this block is 8 years tall →      │
│          │  ┃    │ • Gulshan, Bashundhara, Jolshiri     │
│          │  ┃    │ • budgets, forecasts, contract awards│
│          │  ┃    │ • Army & Navy delivery               │
│          │  ┃    │ • VIP site visits, negotiations      │
│          │  ┃    │ • mentoring PMs and engineers        │
│          │  ┃    │ < KEY PROJECTS  ▸ 14 >               │
│          │  ┃    │ ▓▓ 2 site photographs ▓▓             │
│          │  ┃    │                                       │
│ <2013–  >│  ◆    │ [ VOLUMEZERO Limited ]               │
│ <2016   >│  │    │ ( Construction Manager )             │
│          │  │    │ • 18-storey LEED tower, 3 basements  │
│          │  │    │ • Shahjalal Islami Bank, Gulshan Ave │
│          │  │    │                                       │
│ <2009–  >│  ◆    │ [ Apan Builders Ltd. ]               │
│ <2013   >│  │    │ ( Sr. Project Engineer )             │
│          │  │    │ • 2 high-end residential, Baridhara  │
│          │  ◆    │                                       │
│ <2008   >│  │    │ ( BSc Civil Engineering, BUET )      │
└──────────────────────────────────────────────────────────┘
│ [ Education & credentials ]  (parallel mini-spine)        │
│ < 2022–2024 > EMBA, North South University                │
│ < 2026 >      PMP, Project Management Institute           │
└──────────────────────────────────────────────────────────┘
```

**The four mechanics that make this page world-class:**

1. **Tenure as physical length.** Block height ∝ duration, 160px floor. AWR renders ~2.7× Rangs. The argument is made by geometry; no copy required. (P2 §5.6)
2. **The spine is continuous and unbroken** from 2008 to today. Continuity _is_ the message; a segmented spine would imply gaps that do not exist.
3. **Dual concurrent titles stack with a hairline between them** — built specifically for the Edison GM + Project Director situation, which a conventional timeline renders as either a lie or a mess.
4. **A parallel education mini-spine**, offset to cols 10–11, showing the EMBA running _concurrently_ with the AWR COO role (2022–2024 inside 2016–2024). That overlap is a genuinely impressive fact — an EMBA completed while running operations for a 361-person developer — and no linear list can express it. **This is the detail that would win the page an award, and it comes from reading the résumé carefully rather than from styling.**

## F. Visual hierarchy

Spine (1px, continuous) is the constant. Nodes (9px brass, ring-punched) are the rhythm. Company name `heading.4` is the loudest text; role `body.base` weight 500 in `slate.600`; achievements `body.small`; years mono tabular in the left gutter. Current role node carries a 20px brass ring at 24% — the only differentiated node. Dark ground (`ink.900`) — this is Record register and the brass spine needs the depth.

## G. User journey

Recruiters and boards land here directly from search or LinkedIn. They scan **years and company names only** on the first pass (~8 seconds), form a seniority judgement, then re-read one or two roles in depth. Therefore: years and company names must be legible at a glance without reading a single bullet, and each role block must be independently comprehensible.

## H. Interaction model

| Element             | Interaction                                                                                                                                                                                                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role block          | **Expanded by default, collapsible.** Not accordion-collapsed-by-default. Hiding a career behind five click-to-expand rows fails the scanner, damages SEO, and adds friction to the site's most-scanned page. Collapse exists only for users who want to compress the view. |
| `Key projects ▸ 14` | Links to the Work index pre-filtered to that employer. Mono count is live from the dataset.                                                                                                                                                                                 |
| Node                | Hover: ring grows 20px→24px, 180ms. Not a link — the block is the link target.                                                                                                                                                                                              |
| Left-gutter years   | Sticky within their block on desktop, so the year stays visible while reading a tall block. Small detail; large orientation gain on the 8-year block.                                                                                                                       |
| Spine               | Scroll-linked draw (P2 §8.3 #3). Decorative, `aria-hidden`.                                                                                                                                                                                                                 |
| `Download profile`  | Sticky secondary action, bottom-right, desktop only, appears after 30% scroll.                                                                                                                                                                                              |

## I. Motion

The spine draws downward tracking real scroll progress, `ease.precise`; nodes scale 0.6→1 and fill as the line reaches them. This is the one fully-earned scroll-linked effect on the site — it conveys progress through a career, which is literally the page's subject. Role blocks fade + 16px Y on entry, once, 60ms stagger. Reduced motion: spine fully drawn, nodes pre-filled, no functional loss.

## J. Responsive

**lg+**: as drawn — gutter years, spine at col 2's right edge, content 3–8, media 10–12, parallel education spine. **md**: spine moves to a 32px inset; years move above company names; media drops to a full-width 3:2 below the achievements; education spine becomes a separate section below the career spine (the parallel-overlap device does not survive 768px — replaced by an explicit note: _"completed while serving as COO"_, which preserves the insight in words). **sm**: spine at 20px inset, proportional heights retained with a 120px floor, achievements limited to 3 bullets with `More ▸`, no media, sticky download becomes a footer action. **3xl**: extra width to margins; block heights unchanged (scaling them would exaggerate the proportional story past honesty).

## K. Accessibility

Semantically an ordered list of roles (`<ol>`, reverse-chronological, with `reversed`). Each role is an `<article>` with `<h2>` company and `<h3>` title(s). Dates in `<time datetime>`. The spine and nodes are `aria-hidden` decoration — **the proportional-height argument is visual only, so each block also states its duration in text** (`8 years`), because a screen-reader user must receive the same fact the geometry conveys. This is the page's most important a11y decision. Collapse controls are real buttons with `aria-expanded`. Sticky years are not focusable.

## L. SEO

Very high value — this is the page that ranks for the name plus company names. `<title>`: `Career — Abu Helal Rashid Reza | 17 Years in Construction & Real Estate`. Structured data: `Person` with `hasOccupation` per role (`Occupation` with `startDate`/`endDate`/`employerOverview`). Employer names as real text. Deep-linkable role anchors (`/career#awr-developments`) so LinkedIn or a bio can link a specific role. Internal links to filtered Work views generate strong topical clustering.

## M. Scalability & risks

A new role prepends with no redesign. The parallel spine accepts additional credentials (a future doctorate, further certifications). Company marks slot into a reserved 24px-height area beside each company name once rights are confirmed.

| Risk                                                                                       | Mitigation                                                                                                                   |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Proportional heights make the page very tall (8-year block ~430px)                         | Floor at 160px, cap the tallest at 480px so the ratio stays honest but the page stays scrollable; collapse control available |
| Employer logo rights                                                                       | Typographic company names by default; marks only with permission (same policy as client names)                               |
| A future short tenure would render as a visually "small" role and could read as a negative | Floor height protects it; and this is an honest system — it should not be gamed. Flag to client as a known property.         |
| Site photography per role does not exist                                                   | Media volumes are reserved; launch renders drawing fields with the role's key-project count                                  |

---

# SECTION 5 — PAGE 4: PROJECTS _(the centerpiece)_

Specified in three parts: **4A the Index**, **4B the Project Sheet** (detail), **4C the Field** (map).

## A. Purpose

Prove range, scale and repeatability. 32 named projects across 11 districts, 7 sectors and both sovereign and private clients. This is the page that ends the evaluation.

## B. Business objective

Qualified enquiry driven by _relevance_ — a defence procurement officer must reach defence projects in one click and forward that filtered URL to a committee.

## C. Audience

1. Government/defence procurement · 2. Developers · 3. Architects/consultants · 4. Investors · 5. Media · 6. Recruiters.

## D. Content hierarchy

**Primary:** 32 delivered projects, named, located, dated, attributed to a client. **Secondary:** sector and scale range. **Supporting:** per-project constraint and delivery narrative. **CTA:** `Enquire about similar delivery`. **Trust:** verifiable specificity; honest restriction notices.

## 5.1 — PART 4A: THE INDEX (default view)

**The default view is the Index, not a photo grid.** This is the most consequential decision on the page and it is counter-intuitive for an "awards-worthy" brief. Justification: the client's advantage is _volume and range_. A text index communicates 32 projects in one viewport; a 3-across image grid communicates six and requires 32 photographs that do not exist. The Index is also faster, more accessible, more SEO-legible, and — set in a disciplined table with tabular figures and hairline rules — genuinely more distinctive than another masonry gallery. **Density here is the luxury** (P2 §4.6).

```
┌──────────────────────────────────────────────────────────────┐
│ < WORK >   [ Thirty-two projects. Eleven districts. ]        │
│ ( fact strip: <32 PROJECTS> · <7 SECTORS> · <11 DISTRICTS> ) │
├──────────────────────────────────────────────────────────────┤
│ ┌ Index │ Grid │ Field ┐      ( sort: Year ▾ )   ⌕ filter    │
│ ━━━━━━━━                                                     │
│ Defence  Government  Commercial  Residential  Industrial      │
│ Institutional  Social Infrastructure          ( 32 shown )    │
├──────────────────────────────────────────────────────────────┤
│ <YEAR> │ PROJECT                    │ CLIENT      │ LOCATION │ SCALE      │
│────────┼────────────────────────────┼─────────────┼──────────┼───────────│
│ <2025> │ Verona Condominium         │ Edison      │ Uttara   │ <160 KATHA>│
│ <2024> │ Jolshiri Development       │ Edison      │ Jolshiri │ <11 PROJ> │
│ <2023> │ BNS Sher-E-Bangla          │ BD Navy     │ Kolapara │ <12 BLDG> │
│ <2022> │ Khurushkul Ashrayan        │ CoxDA       │ Cox'sBazar│ <5×5 STY> │
│ <2022> │ Shimanto Tower             │ BGB         │ Pilkhana │ <10 STY>  │
│ <2021> │ Sheikh Hasina Cantonment   │ BD Army     │ Barishal │ <DIV HQ>  │
│ ...    │                            │             │          │           │
└──────────────────────────────────────────────────────────────┘
```

- Rows 56px, `body.small` text, `data` mono tabular for year and scale, 1px `lime.300` separators, `lime.100` zebra.
- **Row hover:** ground inversion + a 2px `brass.500` left edge that _draws in from zero_ over 180ms. Entire row is one link.
- Sticky column header on scroll. Sortable by Year, Project, Client, Location. `aria-sort` announced.
- Filters: 7 sector chips + client + district + decade. **Filter state serialises to the URL** (`/work?sector=defence`) — the single most important functional requirement on this page (P2 §9.2).
- Active filters shown as a removable summary row with a live mono result count in a polite live region.
- **No pagination.** All 32 render. Pagination on a 32-row index adds friction and splits SEO for zero gain.
- **Restricted projects** carry a mono `RESTRICTED` tag in the scale column with a tooltip: _Imagery restricted by client agreement._ The project is fully present in text. This _increases_ trust with sovereign clients (P2 §9.7).

**Grid view (tab 2):** 3-across Project cards, consistent 3:2 crops, no masonry (masonry breaks the alignment law and reads as hobby portfolio). At launch, cards render the no-image spec-sheet state (P2 §5.4A) — which is why Grid is not the default.

**Field view (tab 3):** see 4C.

## 5.2 — PART 4B: THE PROJECT SHEET (detail page)

**Concept: the project page is a drawing set.** Not a case-study scroll — a numbered set of sheets with a persistent sheet index in the right margin. This is the fair-face concept reaching its fullest expression, and it is the site's strongest single art-direction idea.

```
┌──────────────────────────────────────────────────────────────┐
│ Work / Defence / BNS Sher-E-Bangla              ← breadcrumb │
├──────────────────────────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ hero 21:9 ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
│ ▓  (launch: drawing field + section marker)              ▓▓ │
│ ▓                                                         ▓▓ │
│ ▓ < BANGLADESH NAVY · 2023 >                              ▓▓ │
│ ▓ [ BNS Sher-E-Bangla ]                                   ▓▓ │
│ ▓ ( Kolapara, Patuakhali )                                ▓▓ │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
├──────────────────────────────────────────────────────────────┤
│  cols 2–8                                    cols 10–12      │
│                                              ┌ SHEET INDEX ┐ │
│  < A-01 >  FACTS                             │ ▸ A-01 Facts│ │
│  ┌──────────────────────────────────────┐    │   A-02 Brief│ │
│  │ Client        │ Bangladesh Navy      │    │   A-03 Con- │ │
│  │ Location      │ Kolapara, Patuakhali │    │       straint│ │
│  │ Sector        │ Defence              │    │   A-04 Deliv│ │
│  │ Scope         │ 12 buildings, parade │    │   A-05 Set  │ │
│  │               │ ground, helipad,     │    │             │ │
│  │               │ mosque               │    │ (sticky)    │ │
│  │ Role          │ COO, AWR Development │    └─────────────┘ │
│  │ Period        │ 2021 – 2023          │                    │
│  │ Status        │ Delivered            │                    │
│  └──────────────────────────────────────┘                    │
│                                                               │
│  < A-02 >  THE BRIEF          ( body.large, 66ch )            │
│  < A-03 >  THE CONSTRAINT     ← the differentiator            │
│  < A-04 >  THE DELIVERY                                       │
│                                                               │
│  ┌ statistics row ────────────────────────────────────────┐   │
│  │ <12>        │ <1>          │ <1>         │ <24>        │   │
│  │ ━━          │ ━━           │ ━━          │ ━━          │   │
│  │ <BUILDINGS> │ <HELIPAD>    │ <MOSQUE>    │ <MONTHS>    │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                               │
│  < A-05 >  THE SET            (Sheet Sequence, 04/09)         │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │  │
│  │ ◂  ▪ ▪ ▪ ▪ ▫ ▫ ▫ ▫ ▫   < 04 / 09 >                  ▸ │  │
│  └─────────────────────────────────────────────────────────┘  │
│  ( caption: parade ground, structural phase, 2022 )           │
│                                                               │
│  ┌ AS DRAWN / AS BUILT ──────────────────────────────────┐    │
│  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓▓▓▓▓  ← drag handle         │    │
│  │  drawing       │  photograph                          │    │
│  └───────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌ CONSTRUCTION PHASES (accordion) ──────────────────────┐    │
│  │ + Foundation & piling            < 2021 Q2–Q4 >       │    │
│  │ + Structure                      < 2021 Q4–2022 Q3 >  │    │
│  │ + Finishing & handover           < 2022 Q4–2023 Q1 >  │    │
│  └───────────────────────────────────────────────────────┘    │
│                                                               │
│  ┌ DOCUMENTS ────────────────────────────────────────────┐    │
│  │ ▸ Project summary (PDF, 1.2 MB)                       │    │
│  │   ⓘ Technical drawings not published — client         │    │
│  │     agreement                                          │    │
│  └───────────────────────────────────────────────────────┘    │
├──────────────────────────────────────────────────────────────┤
│ < RELATED >  3 project cards — same sector or same client     │
│ ▸ Enquire about similar delivery                              │
└──────────────────────────────────────────────────────────────┘
```

**The five components that make this the centerpiece:**

**1. The sheet index (cols 10–12, sticky).** Persistent numbered navigation — `A-01` through `A-05` — with the current sheet marked. It is orientation, it is the drawing-sheet metaphor made functional, and it makes a long page feel navigable rather than endless. Desktop only.

**2. `A-03 THE CONSTRAINT` — the actual differentiator.** Anyone can list buildings. Describing the specific difficulty — _an occupied cantonment with live security protocols_, _a monsoon window that dictated the pour sequence_, _a vertical extension over a functioning hospital ward_ — is what proves competence to a peer. This section is the reason a procurement officer will believe the rest of the page. **All narrative copy requires client interview; not available in the provided documents** (P2 §5.5).

**3. `AS DRAWN / AS BUILT` — a draggable comparison between the drawing and the photograph.** This is the site's signature interaction and it exists nowhere else in this market. It is _only_ legitimate because he is an engineer with access to both artefacts. Specification: 2px `brass.500` vertical handle with a 44×44 grab target; keyboard-operable via `←`/`→` on a real `range` input (the accessible primitive); labels `AS DRAWN` / `AS BUILT` in mono at the top corners; no motion on load, no auto-sweep (an auto-sweeping compare slider is a gimmick — the user must drive it). **Requires both a drawing and a photograph per project; ships only on projects that have both.** Reserved and hidden elsewhere. Expect this to be available on 2–4 projects initially, and that is enough — it only needs to exist on the flagships.

**4. Sheet Sequence** (the resolved carousel, §0.4 #2): manual advance, `◂ ▸` 44×44 controls, position `04 / 09` in mono, square progress ticks (filled/unfilled — not dots; ticks read as drawing marks), scroll-snap on touch, `←`/`→` keyboard, all images in the DOM for SEO, **no autoplay ever**, opens to lightbox on click. Every image carries a real caption (project, phase, year) and separately-authored alt text.

**5. Documents block.** Downloads with type, size and an honest restriction notice where drawings cannot be published. The restriction notice is a _feature_ — it signals that he respects client confidentiality, which is exactly what a defence client needs to see.

**Launch state of the Sheet:** sheets A-01 (facts), A-02 (brief), A-03 (constraint), A-04 (delivery) plus the statistics row are all text — fully deliverable. A-05, As-Drawn/As-Built, phases and documents are reserved and hidden. **A text-only project sheet with a strong Constraint section is still an excellent page** — arguably better than a weak gallery.

## 5.3 — PART 4C: THE FIELD (map view)

Bangladesh outline, single 1px `slate.500` stroke, no fill, no terrain, **no third-party tiles** (§0.4 #4). Project markers as 8px brass circles; clusters as brass circles with mono counts. Click a district → filters the Index and switches to it. Justified by a genuine 11-district footprint; would be indefensible for a Dhaka-only practitioner.

**Accessibility:** the map is an _enhancement only_. The Index is the accessible equivalent and is always one tab away. Markers are focusable buttons with accessible names (`Kolapara — 1 project`). Keyboard traverses markers in geographic order, north to south. A visually-hidden data table duplicates the map's content.

## E–M (Projects, consolidated)

**F. Visual hierarchy.** Index: year and project name dominate; client and location recede to `slate.500`; scale in mono. Sheet: hero → `A-01` facts table → `A-03` Constraint (the widest measure, most air) → statistics → media. The Constraint section gets more whitespace than any other sheet, signalling its importance without a badge.

**G. User journey.** Two entry patterns. _Filtered arrival_ (from Landing, Section Menu, or a forwarded URL): lands pre-filtered, scans 4–8 relevant rows, opens 1–2 sheets, reads A-01 and A-03, exits to enquiry. _Browse arrival_: scans the full index for range, notices the sector spread, opens the largest project, then a social-infrastructure project. **Design implication: sheets must be independently comprehensible — most will be entered directly from search, not from the index.** Every sheet therefore repeats client, location, year and role in A-01 rather than assuming index context.

**H. Interaction model.** Tab switch (Index/Grid/Field) with URL hash. Filter chips with URL params. Sortable headers. Row-as-link. Sheet index scroll-spy. Sheet Sequence manual advance. As-Drawn/As-Built drag + keyboard. Phase accordion. Lightbox with `←`/`→`/`Escape`, focus trapped, focus restored to the originating thumbnail. Related-project cards. `Enquire about similar delivery` pre-selects `Project delivery` in the contact form and passes the project name as context.

**I. Motion.** Filter transitions per P2 §8.3 #15 (out 120ms, reflow 240ms, in 180ms staggered 40ms capped at 5, count announced). Row hover brass edge draws 180ms. Sheet sections reveal once at 15% entry. Statistics count up at 40% entry. Lightbox 240ms cross-fade, no zoom-from-thumbnail. Sheet-index current marker updates instantly, no easing. Map markers scale 0.8→1 with a 30ms stagger on first view, once.

**J. Responsive.** _Index_ — lg+: full 5-column table. md: 3 columns (Year, Project, Location); client and scale move into a second line under the project name. sm: each row becomes a stacked 2-line card — project name `heading.5`, then a mono fact line `2023 · BD Navy · Kolapara · 12 BLDG`. **Never a horizontally scrolling table** (P2 §5.9). Filters become a bottom-sheet on sm with an `Apply` action and a live count. _Sheet_ — lg+: as drawn with sticky sheet index. md: sheet index collapses to a horizontal sticky tab strip under the header; facts table reflows to a definition list. sm: hero 4:5, sheet index becomes a collapsed dropdown, statistics 2×2, Sheet Sequence full-width with scroll-snap, As-Drawn/As-Built switches to a **stacked before/after pair with a labelled toggle** (drag comparison at 390px is imprecise and frustrating — this is the correct downgrade), phases accordion full-width. _Field_ — md and below: the map is replaced by a **district list with counts**, which is faster and more useful on a phone than a pinch-zoom map. Honest downgrade, not a compromise.

**K. Accessibility.** Index is a real `<table>` with `<caption>`, `<th scope>`, and `aria-sort`. Filter group is a labelled `fieldset` with the result count in `aria-live="polite"`. Sheet uses `<h1>` project name, `<h2>` per sheet, sheet index as `<nav aria-label="Sheet index">` with `aria-current`. As-Drawn/As-Built is built on a native `range` input with `aria-valuetext` (`showing 60% as built`) — not a div with drag handlers. Sheet Sequence is a labelled region with a live position announcement, and all slides remain in the accessible tree. Lightbox: `aria-modal`, focus trap, focus restore. Map has a table equivalent. Every image has authored alt distinct from its caption.

**L. SEO.** The site's largest ranking surface — 32 sheets, each targeting a project name, a client name and a district. `<title>` pattern: `BNS Sher-E-Bangla, Kolapara — Bangladesh Navy | Abu Helal Rashid Reza`. Structured data: `CreativeWork`/`Project` per sheet with `locationCreated`, `dateCreated`, `client`; `BreadcrumbList`; `ImageObject` with captions. Filter URLs are canonicalised to the unfiltered index to prevent duplicate-content dilution while remaining shareable. Related-project links build a dense internal sector cluster. Project names, client names and district names appear as real text, never inside images.

**M. Scalability & risks.** New sheets are data entries, not new designs. A-06 (`Post-occupancy` / `Outcome`) inserts into the sheet index without redesign. The template accepts video, 360, and additional documents in reserved volumes.

| Risk                                                       | Mitigation                                                                                                                                                                                                 |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Publication permission for defence/government projects** | Per-project permission field for text and imagery separately. Restricted state is designed, not an error. Written clearance before any defence imagery ships.                                              |
| **No photography**                                         | Index is the default view; sheets are text-complete; drawing fields carry hero volumes                                                                                                                     |
| **32 project narratives is a large copy commission**       | Tier it: 6 flagships get full A-02/A-03/A-04; the remaining 26 launch with A-01 facts plus a 2–3 sentence summary. Tiering is honest and visible — a facts-only sheet does not pretend to be a case study. |
| **As-Drawn/As-Built may never get assets**                 | Reserved and hidden; the sheet is complete without it. Never build the page's identity on it.                                                                                                              |
| **Scale figures need verification**                        | `160 katha`, `11 projects`, `12 buildings`, `5×5-storey`, `13 Navy buildings` are all resume-stated; months/durations are **not** in the résumé and must not be invented (P2 §5.7)                         |

---

# SECTION 6 — PAGE 5: LEADERSHIP

## A. Purpose

Give the philosophy register a page of its own. This is where a COO is distinguished from a senior engineer, and where his self-declared identity — _servant leadership, authentic leadership, communication_ (P2 §0.2) — finally gets full space.

## B. Business objective

Convert respect into _desire to work with him_. Serves boards, JV partners and speaking organisers — the three audiences that hire on judgement rather than on delivery record.

## C. Audience

1. Boards and JV partners · 2. Speaking and event organisers · 3. Prospective senior hires · 4. Clients evaluating working style · 5. Media seeking a quotable position.

## D. Content hierarchy

**Primary:** how he leads and decides. **Secondary:** eight defined domains — philosophy, decision-making, management style, project governance, stakeholder management, risk management, team leadership, professional values. **Supporting:** evidence anchors — 361-person organisation, cross-functional operations, VIP site visits, contract negotiations, mentoring PMs and engineers, sustainable construction adoption. **CTA:** `Invite to speak` · `Contact`. **Trust:** specificity of method; evidence attached to each claim.

## E. Wireframe & layout — "The Operating System"

**Concept: leadership presented as a specification document.** Numbered clauses, hanging mono numerals, hairline separators, defined terms. Not a grid of soft-focus values with icons. This is the register where "engineering excellence" and "leadership" become the same gesture — and it is completely unlike how every other executive site presents this content, which is what makes it award-legible.

```
┌──────────────────────────────────────────────────────────────┐
│ ▒▒ chapter opener ▒▒                                         │
│ < LEADERSHIP >                                               │
│ [ How I run projects, and why. ]                             │
│                                                          §00 │
├──────────────────────────────────────────────────────────────┤
│  cols 1  │ cols 2–8                          │ cols 10–12    │
│          │                                    │               │
│  < 01 >  │ [ Philosophy ]                     │ < EVIDENCE >  │
│          │ ( statement, 66ch, body.large )     │ ( 361-person  │
│          │ ━━ pull quote, his words ━━         │   operation,  │
│          │                                    │   AWR )       │
│  ────────┼────────────────────────────────────┼───────────── │
│  < 02 >  │ [ Decision-making ]                │ < EVIDENCE >  │
│          │ ( ... )                            │ ( feasibility │
│          │                                    │   studies,    │
│          │                                    │   budgets,    │
│          │                                    │   forecasts ) │
│  ────────┼────────────────────────────────────┼───────────── │
│  < 03 >  │ [ Management style ]               │               │
│  < 04 >  │ [ Project governance ]             │               │
│  < 05 >  │ [ Stakeholder management ]         │               │
│  < 06 >  │ [ Risk management ]                │               │
│  < 07 >  │ [ Team leadership ]                │               │
│  < 08 >  │ [ Professional values ]            │               │
│                                                               │
├──────────────────────────────────────────────────────────────┤
│ ▓▓ portrait P3 — head & shoulders, cols 2–6 ▓▓                │
│           [ pull quote, cols 7–11 ]                           │
│           ━━ ( attribution: AHRR )                            │
├──────────────────────────────────────────────────────────────┤
│ < SPEAKING >   Three topics he speaks on                      │
│ ▸ Invite to speak                                             │
└──────────────────────────────────────────────────────────────┘
```

**The evidence margin (cols 10–12) is what saves this page from being generic.** Every leadership claim carries a factual anchor in the margin — a real number, a real project, a real responsibility from the résumé. _"Stakeholder management"_ alone is a platitude; _"stakeholder management — landowners, ministries, private firms; VIP site visits; contract negotiation"_ is a credential. This pattern is the difference between a leadership page that builds trust and one that erodes it.

**Speaking topics block:** three named talks, derived from his published themes — sustainable construction delivery in emerging markets · servant leadership in high-hierarchy industries · owner-side project governance. **Requires client confirmation.** This block is what converts the page for event organisers, and it is the only commercially-active element on it.

## F. Visual hierarchy

Light ground (`lime.050`) — VIEW register, built for reading. Hanging mono clause numerals in col 1 are the page's visual rhythm and its most distinctive feature. `display.3` domain titles, `body.large` statements at 66ch, `quote` for his own words, mono for the evidence margin. One portrait, one pull quote, zero icons. **No icons on this page** — an icon beside "Risk management" reduces a professional discipline to a pictogram.

## G. User journey

Arrives from nav, from a Landing principle card, or from About. Scans the eight domain titles (~10s) to check the page has substance, reads two or three domains that match their concern (a board reads Decision-making and Governance; an event organiser reads Philosophy and Values), notes the evidence margins, exits to Speaking or Contact.

## H. Interaction model

Very low, deliberately. A sticky clause index in the right margin (desktop) showing position. Evidence-margin project references link into the filtered Work index. Pull quotes offer a copy-quote action with the micro-confirmation chip (§0.4 #3) — genuinely useful for journalists and event organisers, and the one place that pattern earns its existence. `Invite to speak` pre-selects `Speaking` in the contact form. **No accordions** — collapsing leadership principles implies they are optional.

## I. Motion

Clause numerals fade + 8px Y on entry, 60ms stagger, once. Pull-quote brass rule draws top-to-bottom over 480ms. Portrait fade only. Nothing else. This page's restraint _is_ its argument: a leader who does not need to perform.

## J. Responsive

**lg+**: three zones (numeral / statement / evidence). **md**: evidence margin moves inline as a 1px-ruled aside directly beneath its statement, labelled `EVIDENCE` in mono — the association survives even though the position does not. **sm**: numerals move inline above domain titles as `01 —`; evidence becomes an inline bordered block; clause index becomes a top progress bar; portrait full-width 4:5 above its quote. **3xl**: measure held at 66ch, extra width to margins.

## K. Accessibility

An ordered list of eight `<section>`s, each `<h2>` with the clause number in the accessible name (`01 — Philosophy`) so screen-reader users receive the same numbering the layout conveys. Evidence asides are `<aside>` with `aria-describedby` bound to their statement, placed after it in the DOM. Pull quotes as `<blockquote>`+`<cite>`. Copy-quote is a real button; the micro-confirmation uses `role="status"`. Sticky clause index is `<nav aria-label="Clause index">` with `aria-current`.

## L. SEO

Targets leadership and governance queries plus the speaking market. `<title>`: `Leadership & Project Governance — Abu Helal Rashid Reza`. Long-form entity-rich text. Structured data: `Person.knowsAbout` (project governance, stakeholder management, risk management, sustainable construction); the speaking block supports future `Event` markup. Highly quotable, therefore link-attractive — this page will earn the site's citations.

## M. Scalability & risks

Domains 09, 10… append without redesign. The speaking block expands into a full Speaking page (under Media) when engagements exist. The clause pattern is reusable for a future `Services` page.

| Risk                                                                                                                       | Mitigation                                                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The highest platitude risk on the site.** Eight leadership headings with generic prose would actively damage credibility | The evidence margin is a **hard structural requirement**: no domain ships without a résumé-traceable anchor. If no evidence exists for a domain, the domain is cut. Eight strong clauses beat ten with two hollow ones. |
| Entirely interview-dependent                                                                                               | **Blocking.** Present two written domains as a sample for client voice approval before commissioning all eight.                                                                                                         |
| Speaking topics unconfirmed                                                                                                | Block hidden until confirmed                                                                                                                                                                                            |
| Could read as self-congratulatory                                                                                          | First-person, plain, no superlatives; the evidence carries the claim, the prose does not                                                                                                                                |

---

# SECTION 7 — PAGE 6: INDUSTRY EXPERTISE

## A. Purpose

Answer _"can he do the specific thing I need?"_ across ten domains — and do it **with evidence rather than self-assessment.**

## B. Business objective

Capture specific-need search traffic and let a visitor self-qualify their enquiry against a named capability.

## C. Audience

1. Clients with a specific need · 2. Procurement writing pre-qualification criteria · 3. Recruiters matching a role spec · 4. JV partners assessing complementary capability.

## D. Content hierarchy

**Primary:** ten domains, each proven by named projects. **Secondary:** which domains are deepest and why. **Supporting:** per-domain method. **CTA:** `Discuss this capability`. **Trust:** every claim links to evidence.

## E. Wireframe & layout — "The Capability Matrix"

**Progress bars are rejected by the brief, and correctly.** A bar reading _"Procurement — 85%"_ is self-graded, unverifiable, meaningless (85% of what?), and it invites the exact doubt the site exists to remove. Worse, it makes an executive look like a junior portfolio.

**The replacement: a matrix that proves capability with projects.** Ten domains × the projects that demonstrate them. Selecting a domain illuminates its evidence. The user is never told how good he is — they are shown where he did it. **Unfalsifiable, verifiable, and structurally impossible on a competitor's site unless they too have 32 named projects.** That is a defensible moat, not a visual trick.

```
┌──────────────────────────────────────────────────────────────┐
│ < EXPERTISE >  [ Ten capabilities. Thirty-two proofs. ]      │
├──────────────────────────────────────────────────────────────┤
│ cols 2–5  DOMAINS              │ cols 6–12  EVIDENCE          │
│                                 │                              │
│ ▸ Construction management   <14>│ < SELECTED: PROJECT DELIVERY>│
│   Infrastructure delivery   <09>│ ┌──────────────────────────┐ │
│   Project management        <32>│ │ ( method, 3–4 lines,      │ │
│   Real estate development   <11>│ │   how he actually does it)│ │
│   Operations leadership     <02>│ └──────────────────────────┘ │
│   Procurement & supply chain<12>│                              │
│   Planning & scheduling     <32>│ < PROVEN ON >                │
│   Budget & financial mgmt   <18>│ │ BNS Sher-E-Bangla    2023 │ │
│   Structural & technical    <21>│ │ Khurushkul Ashrayan  2022 │ │
│   Business development      <04>│ │ Simple Tree Anarkali 2016 │ │
│                                 │ │ Sylhet Cadet College 2019 │ │
│  ( counts are live from the     │ │ … 10 more ▸               │ │
│    project dataset )            │                              │
│                                 │ < RELATED CAPABILITIES >     │
│                                 │ Procurement · Planning       │
│                                 │                              │
│                                 │ ▸ Discuss this capability    │
└──────────────────────────────────────────────────────────────┘
│ < SECTION CUT >  sectors × capabilities heat grid (below)      │
└──────────────────────────────────────────────────────────────┘
```

**Mechanics:**

- Left: ten domains as a vertical list with **live project counts in mono** pulled from the project dataset. The counts alone tell the depth story honestly — `Operations leadership <02>` is a small number and that is _fine_, because it refers to two COO roles, which the visitor understands as significant. Honest numbers, honestly presented, read as confidence.
- Right: the selected domain's method statement, its evidence list of real projects with years, related capabilities, and a pre-qualified CTA.
- **Default selection is the deepest domain**, not the first — the page should open on strength.
- **No scores, no percentages, no stars, no bars, no radar chart.** A radar chart is a progress bar in a circle.

**"The Section Cut"** (second component, below the matrix): a sectors × capabilities grid where each intersection shows the project count — a heat grid by _number_, never by colour intensity alone (P2 §2.1 rule 3). It reveals the shape of the career at a glance: dense in Defence × Construction Management, sparse in Business Development × Industrial. **Showing the sparse cells is the point.** A matrix with no gaps looks fabricated; visible gaps make the dense cells believable. This is the most quietly confident element in the entire blueprint.

## F. Visual hierarchy

Two-panel, `lime.050`. Domain list `heading.5` with mono counts right-aligned; selected domain gains a 2px brass left rule and full-contrast text; unselected sit at `slate.500`. Evidence panel: `eyebrow` labels, `body.base` method, evidence list in the index row style. Section Cut is a real table with tabular figures.

## G. User journey

Arrives from nav or from a specific search (`construction procurement Bangladesh`). Scans ten domain names (~8s), finds their concern, reads the method (~30s), scans the evidence list for a comparable project, clicks through to one sheet, returns, enquires. **Design implication: the evidence list must link to sheets, and the return path must preserve the selected domain** (URL-serialised selection).

## H. Interaction model

Domain selection via click or `↑`/`↓`; selection serialises to the URL (`/expertise?domain=procurement`) so a capability is directly shareable — this matters when a procurement officer wants to send a colleague the proof of one specific competence. Evidence rows link to sheets. `10 more ▸` expands in place. Section Cut cells link to the Work index double-filtered by sector and capability. `Discuss this capability` pre-fills the enquiry with the domain name.

## I. Motion

Panel content cross-fades 180ms on domain change — content swap only, **no panel slide** (sliding panels on selection reads as a tab widget and cheapens it). Evidence rows stagger in 40ms, capped at 5. Counts do **not** animate here — count-up on ten simultaneous figures would be noise; count-up is reserved for the four hero statistics where it carries weight.

## J. Responsive

**lg+**: two-panel side-by-side, sticky domain list. **md**: domain list becomes a full-width horizontal scrolling chip row (7 visible, scroll for the rest) with the evidence panel below. **sm**: the matrix becomes an **accordion of ten domains** — this is the one place an accordion is correct, because on mobile the two-panel model has nowhere to put the second panel; each domain expands to method + evidence + CTA, one open at a time; Section Cut becomes a per-sector stacked list rather than a grid (a 7×10 grid is unusable at 390px). **3xl**: panels widen proportionally; the evidence list gains a second column at ≥1728px.

## K. Accessibility

The two-panel matrix is an ARIA **tabs** pattern — domains are tabs, the evidence panel is the tabpanel — with `aria-selected`, `aria-controls`, and arrow-key navigation. Ten tabs exceeds the P2 §5.14 four-tab guidance, which is why the visual treatment is a _list_, not a tab strip: the semantic pattern is tabs, the visual pattern is a navigable index. Documented deviation, deliberately taken. Section Cut is a real `<table>` with row and column headers, `<caption>`, and cell values as text (never colour-only). Counts are text, not images. Mobile accordion uses `aria-expanded`.

## L. SEO

The site's best long-tail surface. `<title>`: `Expertise — Construction, Infrastructure & Project Delivery | Abu Helal Rashid Reza`. Ten domain names are ten keyword clusters, each supported by real project text. Domain-selection URLs are indexable with distinct H2 content. `Person.knowsAbout` + `Service`-style structured data. Dense internal linking into filtered Work views — the strongest internal-linking hub on the site after Landing.

## M. Scalability & risks

Domains append. The matrix becomes the future `Services` page skeleton with prices/scopes replacing methods. Counts update automatically from the project dataset — **zero maintenance**, which is the reason this design will still be accurate in 2031.

| Risk                                   | Mitigation                                                                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Live counts could expose a thin domain | **Accepted deliberately.** Honest sparse cells make dense cells credible. If a domain has <2 proofs, cut the domain rather than pad the count. |
| Ten domains may overwhelm              | Default to the deepest; order by depth, not alphabetically                                                                                     |
| Method statements need interview input | Ten short statements is the smallest copy commission on the site — practical to complete in one session                                        |
| Tabs pattern with 10 items is unusual  | Documented; keyboard-tested; the visual list treatment prevents the tab-strip overflow problem                                                 |

---

# SECTION 8 — PAGE 7: MEDIA

**Launch state: hidden.** One probable item exists (theincap.com, unverified — P2 §13.8) and it must be client-confirmed before publication. **A Media page with one unverified article is worse than no Media page.** Activation threshold: **three verified items.**

## A–D (condensed)

**Purpose:** third-party validation — the only trust currency he cannot author himself. **Objective:** borrow credibility; attract further coverage by being easy to cover. **Audience:** journalists, event organisers, procurement doing due diligence, prospective clients searching his name. **Hierarchy:** primary = where he has been covered and where he has spoken; CTA = `Media enquiries` + `Download press kit`; trust = outlet names, dates, external verifiability.

## E. Layout — "The Record of Public Work"

Reverse-chronological index (the P2 §5.17 index pattern), filterable by type: `Interview · Article · Podcast · Video · Event · Speaking`.

```
│ < MEDIA >  [ Public record ]                                  │
│ Interviews  Articles  Podcasts  Video  Events  Speaking        │
│──────────────────────────────────────────────────────────────│
│ <2026.03> │ [ Title of the piece ]              │ ◹ external  │
│           │ ( Outlet · Interview · 12 min )     │             │
│──────────────────────────────────────────────────────────────│
│ <2025.11> │ [ Talk title ]                      │ ▸ watch     │
│           │ ( Event, venue · Speaking )         │             │
└──────────────────────────────────────────────────────────────┘
│ < PRESS KIT >  bio (100/250/500 words) · portraits · fact     │
│                sheet · ▸ Download (ZIP)                       │
```

**The press kit is the page's most valuable element and it is fully deliverable at launch** — three bio lengths, approved portraits, a fact sheet, correct name spelling and title. Journalists on deadline use whatever is easiest; supplying it correctly is how coverage stays accurate, and it prevents the namesake confusion (P2 §9.9) propagating into print.

**Rules:** never republish full third-party articles (copyright) — link out with title, outlet, date and a ≤25-word excerpt. External links open in a new tab with `rel="noopener"` and a visible `◹` glyph.

## F–M (condensed)

**Visual hierarchy:** `lime.050`, index rows, outlet name in `slate.500`, date mono. Outlet wordmarks only where rights are clear; typographic outlet names otherwise. **Journey:** journalist arrives, scans for prior coverage, downloads the press kit; organiser scans Speaking, checks a video, enquires. **Interaction:** type filters (URL-serialised), external links, video in a click-to-load modal with a static poster (no autoplay, always captioned — a hard a11y requirement). **Motion:** filter transitions per §8.3 #15; nothing else. **Responsive:** rows → stacked cards on sm; filters → chip scroll; press kit block full-width. **Accessibility:** external links announce "opens in a new tab"; video captions mandatory; transcripts for podcasts (also an SEO asset). **SEO:** outlet names are entity signals; `Article`/`VideoObject`/`Event` structured data; the press kit generates accurate off-site citations. **Scalability:** pagination activates past 24 items — the only page on the site that paginates. **Risks:** stays hidden until 3 verified items; never fabricate coverage; verify the theincap item before anything else.

---

# SECTION 9 — PAGE 8: CREDENTIALS & RECOGNITION _(absorbs "Awards")_

Merged per §0.3. **Substantive at launch; awards reserved.**

## A–D (condensed)

**Purpose:** verifiable institutional validation. **Objective:** clear pre-qualification hurdles (procurement checks credentials before it reads anything else). **Audience:** procurement, recruiters, boards, event organisers. **Hierarchy:** primary = BUET, EMBA, PMP; secondary = five memberships; supporting = training; CTA = `Download profile`; trust = named institutions with dates.

## E. Layout — "The Register"

```
│ < CREDENTIALS >  [ Verifiable record ]                        │
│──────────────────────────────────────────────────────────────│
│ < EDUCATION >                                                 │
│ ┌─────────────────┬─────────────────┬─────────────────┐      │
│ │ < 2003–2008 >   │ < 2022–2024 >   │ < 2026 >        │      │
│ │ [ BSc Civil     │ [ Executive MBA]│ [ PMP ]         │      │
│ │   Engineering ] │ ( North South   │ ( Project Mgmt  │      │
│ │ ( BUET )        │   University )  │   Institute )   │      │
│ └─────────────────┴─────────────────┴─────────────────┘      │
│ < 2001–2003 > HSC, Notre Dame College · < 1999–2001 > SSC,    │
│ Motijheel Govt Boys' High School                              │
│──────────────────────────────────────────────────────────────│
│ < PROFESSIONAL MEMBERSHIPS >                                  │
│ │ Project Management Institute — Bangladesh Chapter          │
│ │ Institute of Engineers, Bangladesh (IEB)                   │
│ │ Leaders Forum Bangladesh (LFB)                             │
│ │ Club NotreDamians Bangladesh Limited (CNBL)                │
│ │ BUET Graduates Club Limited (BGCL)                         │
│──────────────────────────────────────────────────────────────│
│ ··· < RECOGNITION >  reserved — activates on first award ···   │
└──────────────────────────────────────────────────────────────┘
```

Three Credential cards for the primary credentials; secondary education as a single mono line (SSC/HSC matter for institutional context in Bangladesh — Notre Dame and Motijheel are recognised signals — but do not deserve card weight); memberships as a hairline-ruled list.

**PMP honesty requirement:** the résumé lists PMP with `(2026)`. If certification is _in progress_, it must read `In progress — expected 2026`, never as held. A single overstated credential, discovered during procurement due diligence, invalidates the entire site. Client confirmation required (P2 §14.11).

## F–M (condensed)

**Visual hierarchy:** `lime.100` band, mono dates leading, institution names prominent. No logos (institutional marks carry rights constraints; typographic treatment is cleaner). **Journey:** procurement lands from search or footer, verifies in ~20s, exits to Work or Contact. Short visit by design — **do not attempt to extend it.** **Interaction:** minimal; membership rows link out only where a public directory profile exists and is verified. **Motion:** section reveal only. **Responsive:** cards 3-across → 2 → 1; membership list unchanged (already a list). **Accessibility:** definition-list semantics for date/credential pairs; no colour-only meaning; `<time>` elements. **SEO:** `EducationalOccupationalCredential` and `Organization` structured data; BUET / North South University / PMI / IEB are strong entity anchors that help disambiguate from the namesake. **Scalability:** the Recognition block activates instantly; at ≥3 awards the page splits into `Credentials` and `Awards` with no redesign. **Risks:** PMP status must be verified; never display an unearned credential; no logos without rights.

---

# SECTION 10 — PAGE 9: GALLERY

**Launch state: hidden.** Zero photographs exist (P2 §0.3). Activation threshold: **24 images minimum, graded per P2 §6.4.** A gallery with eight images looks like a placeholder; one with 24+ looks like an archive.

## A–D (condensed)

**Purpose:** the emotional, non-verbal proof — texture, scale, craft, the physical reality behind 32 rows of text. **Objective:** deepen conviction and increase time-on-site for visitors already persuaded intellectually. **Audience:** clients, architects, media, event organisers looking for imagery. **Hierarchy:** primary = the work as built; secondary = process and people; supporting = portraits and drawings; CTA = `Contact`; trust = authenticity (**one stock image invalidates the entire site** — P2 Law 2).

## E. Layout — "The Contact Sheet"

**Not a lightbox slideshow. An archive.** A tight contact-sheet grid with frame numbers, in the spirit of a photographer's proof sheet — which is both more sophisticated than a masonry gallery and consistent with the drawing-set language.

```
│ < GALLERY >  [ The work, as built ]                           │
│ Architecture  Construction  Aerial  Detail  Process  Portrait │
│──────────────────────────────────────────────────────────────│
│ ┌────────┬────────┬────────┬────────┐  8px gutters — tight   │
│ │▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓│                        │
│ │ <001>  │ <002>  │ <003>  │ <004>  │  frame numbers in mono │
│ ├────────┼────────┼────────┼────────┤                        │
│ │▓▓▓▓▓▓▓▓│▓▓▓▓ 2× ▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓│  occasional 2-col      │
│ │ <005>  │ <006>          │ <008>  │  emphasis frame        │
│ └────────┴────────────────┴────────┘                        │
```

- **Consistent crops within a row; occasional 2-column emphasis frames** for the strongest images. Not masonry — every edge still lands on a column boundary (P2 §4.5 rule 4).
- Frame numbers in mono beneath each cell, archival and quietly distinctive.
- Categories as filter chips. Aerial (drone plan views) is the highest-value category (P2 §6.3) and should lead.
- **Every image requires a real caption** — project, location, phase, year. `Project photo 1` is not a caption. Alt text authored separately.
- Lightbox per P2 §5.11: `ink.900` 94% scrim, caption below, `04 / 17` counter, 240ms cross-fade, `←`/`→`/`Escape`, focus trapped and restored.
- **Reserved mature volumes:** video (click-to-load, captioned), 360° (click-to-load, desktop, static poster + weight indicator), and a drawings category if publication rights allow.

## F–M (condensed)

**Visual hierarchy:** `ink.900` ground — images read best on dark, and this is Record register. Minimal chrome; the images are the content. **Journey:** arrives late in the session from a project sheet or the footer; browses 20–40s; opens 3–5 in lightbox; exits to Contact or Work. **Interaction:** category filters (URL-serialised), lightbox, keyboard traversal, download **disabled** by default (rights protection) with a `Media enquiries` route instead. **Motion:** grid items fade in at 40ms stagger capped at 5 as they enter; hover scales 1.02 over 480ms; lightbox cross-fade only; no zoom-from-thumbnail. **Responsive:** 4-across lg+ → 3 md → 2 sm (never 1 — a single-column photo gallery on mobile is an endless scroll and loses the contact-sheet character). Lightbox on sm: full-bleed, swipe to advance, caption in a bottom sheet. **Accessibility:** grid is a list; every image has authored alt; lightbox `aria-modal` with focus management; the counter is announced politely; decorative frame numbers are `aria-hidden`. **Performance:** AVIF/WebP, `srcset` at six widths, lazy-load below fold, explicit dimensions, ≤90 KB per thumbnail (P2 §6.5) — a 40-image gallery is the single biggest performance risk on the site and must be budgeted, not discovered. **SEO:** `ImageObject` structured data with captions; a real image sitemap; descriptive filenames. **Risks:** blocked entirely on photography; stays hidden below 24 graded images; consent required for identifiable people; defence-site imagery requires written clearance.

---

# SECTION 11 — PAGE 10: CONTACT

## A. Purpose

Convert intent into a qualified enquiry with the least possible friction, and make contacting a senior executive feel appropriate rather than transactional.

## B. Business objective

The site's single conversion point. Every other page routes here.

## C. Audience

1. Prospective clients (consulting / delivery) · 2. Event organisers · 3. Media · 4. Recruiters · 5. Prospective team members.

## D. Content hierarchy

**Primary:** three ways to make contact, and what to expect. **Secondary:** direct channels — email, phone, LinkedIn, WhatsApp. **Supporting:** office location, FAQ. **CTA:** the form. **Trust:** response commitment, real location, named channels, plain-language privacy.

## E. Layout — "The Enquiry Desk"

```
┌──────────────────────────────────────────────────────────────┐
│ < CONTACT >   [ Let's discuss the project. ]                  │
│ ( Typical response within two business days. )                │
├──────────────────────────────────────────────────────────────┤
│ cols 2–7  FORM                     │ cols 9–12  DIRECT        │
│                                     │                          │
│ ( Enquiry type )                    │ < EMAIL >                │
│ ┌ Consulting ┬ Delivery ┬ Speaking ┐│ [address]        ⧉ copy  │
│ └────────────┴──────────┴──────────┘│                          │
│ ( ▸ Media  ▸ Other )                │ < PHONE >                │
│                                     │ [number]         ⧉ copy  │
│ Name                    < REQUIRED >│ ( Sun–Thu, 10:00–18:00 ) │
│ ┌─────────────────────────────────┐ │                          │
│ Organisation            < REQUIRED >│ < WHATSAPP >             │
│ ┌─────────────────────────────────┐ │ ▸ Open chat              │
│ Role                    < OPTIONAL >│                          │
│ ┌─────────────────────────────────┐ │ < LINKEDIN >             │
│ Email                   < REQUIRED >│ ▸ Profile ◹              │
│ ┌─────────────────────────────────┐ │                          │
│ Phone                   < OPTIONAL >│ < OFFICE >               │
│ ┌─────────────────────────────────┐ │ ┌──────────────────────┐ │
│ Message                 < REQUIRED >│ │ ▒ static vector map ▒│ │
│ ┌─────────────────────────────────┐ │ │ ◆                    │ │
│ │                                 │ │ └──────────────────────┘ │
│ └─────────────────────────────────┘ │ ( Dhaka, Bangladesh )    │
│ ☐ ( I agree to the privacy terms )  │ ▸ Open in Maps ◹         │
│                                     │                          │
│              ▸ Send enquiry         │                          │
├──────────────────────────────────────────────────────────────┤
│ < FAQ >  (accordion, 6 items)                                 │
└──────────────────────────────────────────────────────────────┘
```

**Seven fields, single column** (P2 §5.8). `Enquiry type` **first**, not last — it is the routing decision, it makes the form feel shorter by framing it, and it arrives pre-selected when the user came from an engagement card, a capability, or a project sheet. Persistent visible labels. `Required`/`Optional` as words, not asterisks. Validation on blur only. Success replaces the form in place — never a toast.

**Direct channels** (cols 9–12): email and phone with copy-to-clipboard and the micro-confirmation chip; WhatsApp click-to-chat deep link (high-trust, high-usage channel in this market); LinkedIn to the **correct** profile (namesake disambiguation); office hours stated in local time.

**Map:** static custom vector (§0.4 #4), 1px stroke, one brass marker, **zero third-party requests**, plus a user-initiated `Open in Maps` link. **Professional or city-only location — the residential address is never published** (P2 §13.6).

**Calendar booking (§0.4 #7):** _not_ an auto-embedded iframe. Either a click-to-load consent card (`Load scheduling — this loads a third-party service`) or, recommended at launch, a `Propose three times` field inside the message. Simpler, more courteous, and zero privacy cost.

**FAQ (6 items):** What kinds of engagement do you take on? · What is your typical involvement? · Do you work outside Dhaka? · Can you advise without full project management? · What information helps a first conversation? · How do you handle confidentiality? — The last one is aimed squarely at defence and government enquirers and is the most valuable item in the list.

## F. Visual hierarchy

`ink.900` ground — Record register, and dark grounds make a form feel deliberate rather than administrative. Form is the largest element; direct channels are secondary but always visible (some visitors will never fill a form, and forcing them to is a conversion loss). `display.2` page title, `body.lead` response commitment directly beneath — the reassurance is read before any field.

## G. User journey

Arrives with intent, usually pre-typed. Reads the response commitment (2s), sees the type already selected (removes the first decision), fills 5–7 fields (60–90s), submits, receives in-place confirmation with a stated expectation. Alternative journeys: copies the email and writes from their own client; opens WhatsApp; taps the phone number on mobile.

## H. Interaction model

Type chips (pre-selectable via URL param). Copy-to-clipboard with micro-confirmation. Blur validation with `role="alert"` errors. Submit → button locks width, label → `Sending…`, `aria-busy`. Success → in-place replacement with a check glyph, `display.3` acknowledgement, response window, and a secondary action (`Download profile` — useful while they wait). Failure → inline error **with a mailto fallback so a serious enquiry is never lost**. FAQ accordion. Phone and email are `tel:`/`mailto:` on touch.

## I. Motion

Field focus 180ms border transition. Error appearance: opacity + 4px Y, 180ms — **no shake** (infantilising in an executive context). Success: 240ms cross-fade replacement. Micro-confirmation: fade in 120ms, hold 2.4s, fade out 180ms. Map marker: single 400ms scale-in on entry, once. Nothing else.

## J. Responsive

**lg+**: two-column as drawn. **md**: form full-width, direct channels move **above** the form as a horizontal 4-across row — reachable without scrolling past the form, which matters because some visitors only want the phone number. **sm**: single column, direct channels first as a tappable 2×2 grid, then the form, then FAQ; type chips wrap to two rows; the submit button is full-width and **sticky to the bottom of the viewport once the form is in view**; the map collapses to an address line plus `Open in Maps`. **3xl**: container caps; the form does not widen past `container.narrow` (a 900px-wide text input looks broken).

## K. Accessibility

Real `<form>` with `<fieldset>`/`<legend>` for enquiry type (radio group, arrow-key navigable). Every input has a programmatically associated persistent `<label>`. Errors bound via `aria-describedby` with `role="alert"` on appearance. Required state via `required` + visible text. No time limits. Submit is a real button. Success is announced in a live region _and_ receives focus. Copy buttons have accessible names (`Copy email address`). The map is `aria-hidden` decoration — **the address is always present as text**, which is the accessible equivalent. FAQ uses `aria-expanded`. Full keyboard completion verified.

## L. SEO

`<title>`: `Contact — Abu Helal Rashid Reza | Construction & Project Delivery, Dhaka`. `LocalBusiness`/`Person` with `contactPoint` and `areaServed`. FAQ marked as `FAQPage` — genuinely eligible for rich results and the highest-ROI structured data on the site. City and country as text for local search.

## M. Scalability & risks

Enquiry types extend to Recruitment or Partnership without redesign. The FAQ grows freely. A scheduling integration slots into the reserved consent-card volume.

| Risk                                        | Mitigation                                                                                                                                      |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Personal Gmail as the published address** | **Blocking.** Custom-domain email required (P2 §13.6)                                                                                           |
| **Residential address**                     | Never published. Professional or city-only.                                                                                                     |
| Response-time promise unmet                 | Only publish if committed; otherwise state `We read every enquiry` without a window                                                             |
| Spam                                        | Honeypot + server-side rate limiting + timing heuristics. **No CAPTCHA** — it is an accessibility barrier and an insult to a Ministry official. |
| Form failure loses a high-value enquiry     | mailto fallback on error; server-side logging; email delivery monitoring                                                                        |

---

# SECTION 12 — PAGE 11: SEARCH

## A–D

**Purpose:** direct retrieval for visitors who know what they want — a project name, a client, a district. **Objective:** reduce time-to-relevance for returning and high-intent visitors. **Audience:** returning evaluators, procurement checking a specific project, media. **Hierarchy:** primary = the query and its results grouped by type; CTA = the result itself; trust = the _absence_ of irrelevant results.

## E. Layout — overlay-first, with a results route

Primary interface is the overlay (P2 §5.13): `container.narrow`, 15vh offset, `e3`, `ink.900` 56% + blur scrim, 56px input with **no border and a 2px brass bottom rule**, text at `display.3` — searching should feel significant.

```
┌──────────────────────────────────────────────────────────────┐
│  ⌕  patuakhali|                                     Esc      │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│ < PROJECTS · 2 >                                             │
│ ▸ BNS Sher-E-Bangla          ( Kolapara, Patuakhali · 2023 ) │
│   13 Navy Buildings           ( Patuakhali · 2021 )          │
│ < PAGES · 1 >                                                │
│   Work — Defence                                             │
│ ────────────────────────────────────────────────────────────│
│ < ↑↓ navigate   ↵ open   esc close >                         │
└──────────────────────────────────────────────────────────────┘
```

Triggers: nav icon, `Cmd/Ctrl+K`, `/`. Groups: Projects · Writing · Pages · Media. 180ms debounce. Results announced in a polite live region. A full `/search?q=` route exists for deep links and for users who prefer a page — the same grouped result list in the index style.

**Empty state:** `No results for "x".` plus 3–4 real entry points (All work · Career · Expertise · Contact). Never a cartoon (P2 §5.16).

## F–M (condensed)

**Visual hierarchy:** query is the largest text; group labels mono; result titles `heading.5`; context in `slate.400`. **Journey:** triggered mid-session, 1–2 queries, opens a result, session continues. **Interaction:** `↑`/`↓`, `↵`, `Escape`; first result highlighted but **not auto-navigated**; recent queries shown on empty focus (session-local only, never persisted — a privacy decision). **Motion:** overlay fades 180ms + 8px Y; results cross-fade, no stagger (staggering search results delays the answer). **Responsive:** on sm the overlay is full-screen with the input at the top and the on-screen keyboard accounted for; results are full-width rows with 56px targets. **Accessibility:** ARIA combobox pattern with `aria-expanded`, `aria-activedescendant`, `role="listbox"`/`option`; result count announced politely; focus trapped in the overlay and restored to the trigger on close; the `/search` route is fully usable without JavaScript. **SEO:** `/search` is `noindex`; `WebSite` + `SearchAction` structured data enables a sitelinks search box. **Risks:** with only ~45 indexable items, search must not return fuzzy noise — tight matching on project, client, district and title fields, with typo tolerance limited to 1 edit distance.

---

# SECTION 13 — PAGE 12: 404

## A–D

**Purpose:** recover a lost visitor without breaking the brand. This page **will** be seen — stale links from old PDFs, mistyped URLs, changed project slugs. **Objective:** route to a real destination in one click. **Audience:** anyone. **Hierarchy:** primary = what happened, in plain language; secondary = four real destinations; supporting = search.

## E. Layout — "Sheet not found"

```
┌──────────────────────────────────────────────────────────────┐
│ ▒▒ drawing field 6% — dimension lines, section marker ▒▒      │
│                                                               │
│   < ERROR 404 >                                               │
│   [ This sheet doesn't exist. ]                               │
│                                                               │
│   ( The page may have moved, or the link may be incomplete. ) │
│                                                               │
│   ┌ ⌕ Search the site ─────────────────────────────┐          │
│   └────────────────────────────────────────────────┘          │
│                                                               │
│   < GO TO >                                                   │
│   ▸ Selected work    ▸ Career    ▸ Expertise    ▸ Contact     │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

`ink.900`, one of the site's three permitted Drawing fields. The headline uses the drawing-set vocabulary — _sheet_, not _page_ — which is on-brand without being cute. **No joke, no illustration, no oversized "404" graphic, no apology.** Composed, useful, brief.

## F–M (condensed)

**Visual hierarchy:** `display.1` headline, one explanatory line, search, four destinations. Centred — one of the two permitted ceremonial symmetry contexts (P2 §4.3). **Journey:** 3–8 seconds total; the search field is focused-but-not-autofocused (autofocus on load hijacks screen-reader announcement of the page). **Interaction:** search + four links. **Motion:** single 240ms fade-in. Nothing else — an error page that animates reads as unserious. **Responsive:** destinations stack to 2×2 on sm; drawing field simplifies. **Accessibility:** `<h1>` is the error statement; the page is announced correctly on load; server returns a real **404 status** (a soft-404 with a 200 status is an SEO defect); links are descriptive, not "click here". **SEO:** `noindex`, correct status code, no redirect chains. **Scalability:** if analytics reveal a common broken path, add a targeted suggestion line without redesign. **Risk:** must not be a soft-404 — the most common implementation error on this page.

---

# SECTION 14 — PAGES 13 & 14: PRIVACY & TERMS

Treated as **designed editorial pages**, not dumped legal text. A senior visitor reading a well-set privacy page receives a small but real signal of seriousness — and for a defence-adjacent audience, the privacy page is genuinely read.

## Shared specification

**Layout:** the About page template — `container.text` at cols 2–8, marginalia margin at cols 10–12 carrying plain-language summaries beside each formal clause. **This is the page's one good idea:** the legal language sits in the main column; the human translation sits in the margin. It makes an unreadable genre readable without weakening the text.

```
│ < PRIVACY >   [ How this site handles data. ]                 │
│ ( Last updated 06.08.2026 )                                   │
│──────────────────────────────────────────────────────────────│
│ cols 2–8                              │ cols 10–12            │
│ < 01 >  Information collected         │ ( In short: only what │
│ ( formal clause text ... )            │   you type into the   │
│                                       │   enquiry form. )     │
│ < 02 >  How it is used                │ ( ... )               │
│ < 03 >  Analytics                     │ ( No advertising      │
│                                       │   trackers. No        │
│                                       │   session recording.) │
│ < 04 >  Third parties                 │                       │
│ < 05 >  Retention                     │                       │
│ < 06 >  Your rights                   │                       │
│ < 07 >  Contact                       │                       │
```

**Privacy content commitments** (these are design-enforced facts from P2 §9.10, not boilerplate): self-hosted fonts · no third-party map tiles · no advertising or social pixels · no session recording · privacy-respecting analytics only · enquiry data used only to respond. **The page can make these claims because the design already guarantees them** — which is the only honest way to write a privacy page.

**Terms:** scope of the site, intellectual property (project imagery may be owned by clients — this must be stated), no-warranty on informational content, third-party links, governing law (Bangladesh).

**Visual hierarchy:** `lime.050`, mono clause numerals, `body.base` (not `body.large` — legal text at 19px reads self-important), `heading.4` clause titles. **Accessibility:** proper heading hierarchy; marginalia as `<aside>` after their clause in the DOM; no colour-only meaning; fully readable at 200% zoom. **SEO:** `noindex` is _not_ used — these pages are legitimate trust signals and should be crawlable. Linked in the footer only. **Risk: these pages require review by a qualified legal professional in Bangladesh. This blueprint specifies structure and design only, and makes no legal claim about content sufficiency.**

---

# SECTION 15 — PAGE 15: SITEMAP

Usually an afterthought. Here it becomes the **drawing index sheet** — the page in a drawing set that lists every other sheet. It is the single most on-concept page on the site and costs almost nothing to build.

```
┌──────────────────────────────────────────────────────────────┐
│ < SITEMAP >  [ Drawing index ]                                │
│ ( 47 pages · last updated 06.08.2026 )                        │
│──────────────────────────────────────────────────────────────│
│ < SHEET >│ PAGE                        │ UPDATED   │ TYPE     │
│──────────┼─────────────────────────────┼───────────┼─────────│
│ < 00 >   │ Home                        │ <06.08.26>│ Primary  │
│ < 01 >   │ Work — index                │ <06.08.26>│ Primary  │
│ < 01.01 >│ Verona Condominium          │ <02.08.26>│ Project  │
│ < 01.02 >│ BNS Sher-E-Bangla           │ <28.07.26>│ Project  │
│ < 01.03 >│ Khurushkul Ashrayan         │ <28.07.26>│ Project  │
│  …       │ ( all 32 )                  │           │          │
│ < 02 >   │ Career                      │ <06.08.26>│ Primary  │
│ < 03 >   │ Leadership                  │ <04.08.26>│ Primary  │
│ < 04 >   │ Expertise                   │ <04.08.26>│ Primary  │
│ < 05 >   │ About                       │ <04.08.26>│ Primary  │
│ < 06 >   │ Credentials & Recognition   │ <01.08.26>│ Secondary│
│ < 07 >   │ Contact                     │ <06.08.26>│ Primary  │
│ < 90 >   │ Privacy                     │ <06.08.26>│ Utility  │
│ < 91 >   │ Terms                       │ <06.08.26>│ Utility  │
└──────────────────────────────────────────────────────────────┘
```

Hierarchical sheet numbering (`01.01`) mirrors real drawing-set conventions and makes the hierarchy legible at a glance. `Updated` dates in mono reinforce that the site is maintained. **Purpose:** wayfinding for power users, an accessibility aid (a single flat overview of the whole site), and an internal-linking asset. **Interaction:** every row a link; sortable by type. **Responsive:** reflows to stacked rows on sm. **Accessibility:** a real table with a caption; it is genuinely one of the most useful pages for screen-reader users, who often navigate a site's overview first. **SEO:** indexable HTML sitemap complementing `sitemap.xml`; distributes link equity to all 32 project sheets — which is a real ranking benefit, not a decorative one. **Scalability:** generated from the route manifest; **zero maintenance.**

---

# SECTION 16 — MICRO-INTERACTION CATALOGUE

Every interaction on the site, with its trigger, response, timing and accessibility note. All easing and duration tokens are from P2 §8.2.

## 16.1 Pointer

| #   | Interaction                 | Response                                                          | Timing                                                  | Note                                                              |
| --- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | **Button hover, primary**   | Fill darkens 8% (light) / lightens 8% (dark)                      | 180ms `standard`                                        | Label never moves                                                 |
| 2   | **Button hover, secondary** | Border → `brass.500`; label → `brass.700`; background → brass @6% | 180ms                                                   | Three coordinated changes read as one                             |
| 3   | **Arrow translate**         | Trailing `▸` moves +3px X                                         | 180ms `out`                                             | **The site's signature micro-interaction.** Identical everywhere. |
| 4   | **Link hover**              | Underline 1px→2px, colour → `brass.500`; text → full contrast     | 180ms                                                   | Thickness change survives colour-blindness                        |
| 5   | **Project card hover**      | Border → `slate.500`; `e1`; image 1.03; title underline draws L→R | border/shadow 180ms; image 480ms `out`; underline 240ms | **No lift, no tilt, no shine**                                    |
| 6   | **Index row hover**         | Ground inverts; 2px brass left edge draws from 0                  | 180ms                                                   | The edge draw is the delight moment on a dense table              |
| 7   | **Timeline node hover**     | Brass ring 20px→24px                                              | 180ms                                                   | Node is not the link; the block is                                |
| 8   | **Client name hover**       | 1px brass underline fades in at 40%                               | 180ms                                                   | Signals "defined term", not "link"                                |
| 9   | **Filter chip hover**       | Border → `slate.400`; background @4%                              | 180ms                                                   |                                                                   |
| 10  | **Nav item hover**          | Label → full contrast; 1px brass rule fades in at 40%             | 180ms                                                   | Distinct from the 100% active rule                                |
| 11  | **Section Menu open**       | Panel fades + 4px Y; preview cross-fades on sector hover          | open 90ms delay, 240ms in; close 240ms delay            | Delay-in/delay-out forgives diagonal travel                       |
| 12  | **Gallery thumb hover**     | Scale 1.02; frame number → full contrast                          | 480ms `out`                                             |                                                                   |
| 13  | **Copy button hover**       | Glyph → `brass.500`                                               | 180ms                                                   |                                                                   |
| 14  | **Map marker hover**        | Circle 8px→11px; district label appears                           | 180ms                                                   | Label also on focus                                               |
| 15  | **Sheet-index item hover**  | Text → full contrast; 1px brass tick appears left                 | 180ms                                                   |                                                                   |
| 16  | **Table header hover**      | Sort glyph opacity 40%→100%                                       | 180ms                                                   |                                                                   |

## 16.2 Click / tap / press

| #   | Interaction                   | Response                                                               | Timing                                          |
| --- | ----------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| 17  | **Any button press**          | translate Y +1px                                                       | 90ms `instant` — a physical press, not a bounce |
| 18  | **Filter chip select**        | Border → `blueprint.600`; fill @8%; check glyph appears; count updates | 180ms; count announced politely                 |
| 19  | **Tab / view switch**         | 2px brass indicator slides; panel cross-fades                          | indicator 240ms `standard`; panel 180ms         |
| 20  | **Accordion open**            | Height animates; content fades in delayed 60ms; `+` rotates 90° to `−` | 240ms `standard`                                |
| 21  | **Lightbox open**             | Scrim fades; image cross-fades                                         | 240ms — **no zoom-from-thumbnail**              |
| 22  | **Sheet Sequence advance**    | Image cross-fades; tick fills; position updates                        | 240ms; position announced                       |
| 23  | **Copy to clipboard**         | Micro-confirmation chip `Copied` appears near the trigger              | in 120ms, hold 2.4s, out 180ms, `role="status"` |
| 24  | **Mobile menu open**          | Panel Y −100%→0; items stagger 40ms                                    | 320ms `out`; exit 180ms opacity only            |
| 25  | **Search open**               | Overlay fades + 8px Y; input focused                                   | 180ms                                           |
| 26  | **Timeline collapse**         | Block height animates; achievements fade                               | 240ms                                           |
| 27  | **Domain select (Expertise)** | Evidence panel content cross-fades; rows stagger 40ms                  | 180ms — **panel does not slide**                |
| 28  | **Mode toggle**               | Ground + text cross-fade                                               | 240ms, no layout shift, no icon spin            |

## 16.3 Drag & continuous

| #   | Interaction                                | Response                                                                                                                                                                                              |
| --- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 29  | **As-Drawn/As-Built drag**                 | Divider follows pointer 1:1, **no easing, no lag** — lag on a comparison slider feels broken. 44×44 grab target; `←`/`→` step 5%, `Home`/`End` jump; built on a native `range` with `aria-valuetext`. |
| 30  | **Scroll progress line**                   | Width = scroll %, `linear`, no transition delay                                                                                                                                                       |
| 31  | **Timeline spine draw**                    | Height tracks scroll progress; nodes fill as passed; `ease.precise`                                                                                                                                   |
| 32  | **Parallax band**                          | ≤8% differential, transform-only, pointer devices ≥1024px only, off under reduced motion                                                                                                              |
| 33  | **Sticky year (timeline)**                 | Year pins within its block, releases at the boundary; no animation                                                                                                                                    |
| 34  | **Scroll-spy (sheet index, clause index)** | Current marker updates **instantly**, no easing — an easing delay on a position indicator makes it feel wrong                                                                                         |
| 35  | **Touch swipe (gallery, sequence)**        | Native scroll-snap; no JS momentum emulation                                                                                                                                                          |

## 16.4 System feedback

| #   | State                   | Response                                                                                                |
| --- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| 36  | **Page loading**        | 2px brass top line; no spinner (server-rendered)                                                        |
| 37  | **Block loading**       | Skeleton at **exact** final dimensions; 1.6s shimmer at 4%; static tint under reduced motion            |
| 38  | **Image loading**       | Dominant-colour placeholder → 320ms fade; explicit dimensions always reserved                           |
| 39  | **Inline loading**      | 16px indeterminate arc, 1.5px stroke, brass, 900ms rotation; opacity pulse under reduced motion         |
| 40  | **Field focus**         | Border → `blueprint.800`/`blueprint.400` + dual focus ring; ground unchanged                            |
| 41  | **Field error**         | Border → `error.700`; message + alert glyph, opacity + 4px Y, 180ms; `role="alert"`. **No shake.**      |
| 42  | **Form submitting**     | Button width locks; label → `Sending…`; 16px arc; `aria-busy`                                           |
| 43  | **Form success**        | Form replaced in place, 240ms cross-fade; check glyph; response window; focus moves to the confirmation |
| 44  | **Form failure**        | Inline error + **mailto fallback**                                                                      |
| 45  | **Filter empty result** | Rows fade out 120ms; empty state fades in 180ms with a factual message and a reset action               |
| 46  | **Focus-visible**       | Dual ring appears **instantly**, no transition — never delay feedback for keyboard users                |

**Prohibited, explicitly:** cursor followers · magnetic buttons · scroll-jacking · text scrambling/typewriter reveals · marquee for primary content · autoplay of any media · parallax >8% · 3D card tilt · shine sweeps · confetti · bounce/spring easing · toast notifications for form or error feedback · shake on error · animated focus rings · zoom-from-thumbnail lightboxes · auto-sweeping comparison sliders.

---

# SECTION 17 — RESPONSIVE EXPERIENCE MATRIX

Six device classes. The **decision** at each, not just the layout.

| Class             | Range     | Grid                        | Global behaviour                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | --------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ultra-wide**    | ≥1728     | 12 col, container 1440      | **Container caps; margins absorb the excess.** Type does not keep scaling — the hero headline caps at 104px. Measure stays 66ch. The drawing-sheet composition _strengthens_ with wider margins, which is why this class needs no special design. The failure to avoid: a stranded 1320px island in a 2560px window — prevented by scaling the _margin_, and by allowing the Expertise evidence list a second column at ≥1728.                |
| **Large desktop** | 1440–1727 | 12 col, container 1320      | **Reference design.** All specifications above are drawn here.                                                                                                                                                                                                                                                                                                                                                                                |
| **Laptop**        | 1024–1439 | 12 col, container 1240/1120 | Everything survives: right margins, section markers, sheet index, two-panel matrix, timeline gutter. Type steps down ~15%. **This is the most common real desktop class for this audience and must be reviewed as carefully as 1440.**                                                                                                                                                                                                        |
| **Tablet**        | 768–1023  | 8 col, margin 40            | **The hardest class, because the right-margin system cannot survive.** Universal rule: **margin content moves inline, directly after the element it annotates, labelled in mono.** Marginalia, evidence margins, data stacks, section markers all reflow this way. Sheet index and clause index become horizontal sticky strips. Grids: 3-across → 2-across. Timeline spine insets to 32px. The parallel education spine becomes a text note. |
| **Mobile**        | 390–767   | 4 col, margin 24            | Single column everywhere. Tables → stacked cards (**never horizontal scroll**). Two-panel matrix → accordion. Drag comparison → labelled before/after toggle. Map → district list. Landing movement 5 truncates to 4 cards. Sticky submit button. Bottom-sheet filters. Type at 16px minimum, **line-heights never compressed**.                                                                                                              |
| **Small mobile**  | 320–389   | 4 col, margin 20            | All padding steps down one token; hero headline 40px; **no horizontal scroll at any point**; every touch target ≥44×44 with ≥8px separation.                                                                                                                                                                                                                                                                                                  |

**Seven cross-cutting responsive rules:**

1. **Margin content reflows inline with a mono label** — the single rule that makes the whole right-margin system responsive.
2. **Measure never exceeds 68ch and never compresses below 45ch.** Both extremes damage reading.
3. **Tables reflow; they never scroll horizontally** — with the single exception of genuinely matrix-shaped data, which then requires a persistent scroll affordance and a caption.
4. **Proportional data (timeline heights) keeps its ratios at every breakpoint** — floors change, ratios do not, because the ratio _is_ the argument.
5. **Honest downgrades, not degraded ports.** The mobile map is a district list; the mobile comparison is a toggle. Each is the _better_ mobile solution, not a compromise — and each is specified as a designed state.
6. **Touch removes hover, so every hover-revealed affordance has a persistent or focus-triggered equivalent.** Audited per component.
7. **Design and review at 390 / 768 / 1440 simultaneously**, then verify 1280 and 1920 (P2 §14.15). Never desktop-first-then-squeeze.

---

# SECTION 18 — CONTENT HIERARCHY MASTER TABLE

| Page                | Primary message                                                            | Secondary                            | Supporting                                            | CTA                                                 | Trust builder                                      |
| ------------------- | -------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------- |
| **Landing**         | 17 years delivering the buildings the state and leading developers rely on | Executive operator _and_ engineer    | 32 projects, 11 districts, sovereign clients, LEED    | View work · Download profile · Request consultation | Named institutional clients                        |
| **About**           | An engineer who became an operator without stopping being an engineer      | The five-chapter arc, 2009→2025      | BUET, EMBA, PMP, languages, memberships               | Career · Leadership · Contact                       | First-person voice; specific admissions            |
| **Career**          | Continuous ascent, 2009–2026, no gaps                                      | 2× COO; 8 years at AWR               | Per-role responsibilities, achievements, key projects | Projects from this period · Download profile        | Duration made visual; absence of gaps              |
| **Work index**      | 32 delivered projects, named and located                                   | Range across 7 sectors, 11 districts | Client, year, scale per project                       | Enquire about similar delivery                      | Verifiable specificity                             |
| **Project sheet**   | This project, its constraint, its delivery                                 | Client, scope, role, period          | Statistics, phases, imagery, documents                | Enquire · Related work                              | The Constraint section; honest restriction notices |
| **Leadership**      | How he leads and decides                                                   | Eight defined domains                | Evidence anchors per domain                           | Invite to speak · Contact                           | Evidence margin on every claim                     |
| **Expertise**       | Ten capabilities, 32 proofs                                                | Where the depth is, honestly         | Method per domain                                     | Discuss this capability                             | Live project counts; visible sparse cells          |
| **Media**           | Third-party validation                                                     | Coverage, talks, appearances         | Outlets, dates, formats                               | Media enquiries · Press kit                         | External verifiability                             |
| **Credentials**     | Verifiable institutional record                                            | BUET, EMBA, PMP                      | Memberships, secondary education                      | Download profile                                    | Named institutions with dates                      |
| **Gallery**         | The work as built                                                          | Process and craft                    | Portraits, aerials, details                           | Contact                                             | Authenticity — zero stock                          |
| **Contact**         | Three ways to make contact, and what to expect                             | Direct channels                      | Office, hours, FAQ                                    | Send enquiry                                        | Response commitment; confidentiality FAQ           |
| **Search**          | Your answer, grouped                                                       | —                                    | —                                                     | The result                                          | No irrelevant results                              |
| **404**             | This sheet doesn't exist                                                   | Four real destinations               | Search                                                | Go to…                                              | Composure                                          |
| **Privacy / Terms** | How data is handled                                                        | Plain-language margin summaries      | Formal clauses                                        | Contact                                             | Claims the design actually guarantees              |
| **Sitemap**         | Everything, indexed                                                        | Hierarchy + update dates             | —                                                     | Any page                                            | Evidence of maintenance                            |

---

# SECTION 19 — TRUST-BUILDING STRATEGY

Trust is built in a **sequence**, not in a badge. Ranked by real effect on a senior evaluator (extending P2 §9.7 into placement).

| Rank | Mechanism                                 | Where it appears                                                                               | Why it works                                                                                                                                        |
| ---- | ----------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Named institutional clients**           | Landing M4; every project sheet A-01; Work index client column                                 | Bangladesh Army, Navy, BGB, BEPZA, CoxDA, ministries. Sovereign clients transfer their credibility. Nothing else on the site is close.              |
| 2    | **Verifiable specificity**                | Work index; project sheets; Expertise evidence lists                                           | Named projects, named places, stated scales. Specificity is the only cure for scepticism, because it is checkable.                                  |
| 3    | **Tenure as geometry**                    | Career page; Landing M6                                                                        | 8 years at one firm, rendered as the tallest block. Stability is inferred, not claimed.                                                             |
| 4    | **The Constraint narrative**              | Project sheet A-03                                                                             | Describing the real difficulty proves competence to a peer in a way a photograph cannot.                                                            |
| 5    | **Evidence attached to every soft claim** | Leadership evidence margin; Expertise counts                                                   | The mechanism that stops the two most platitude-prone pages from eroding trust.                                                                     |
| 6    | **Honest gaps and restrictions**          | `RESTRICTED` tags; `Technical drawings not published`; visible sparse cells in the Section Cut | Counter-intuitive and powerful: admitting a limit proves the rest is real. For a defence client, respecting confidentiality _is_ the qualification. |
| 7    | **Craft as proxy evidence**               | Every page                                                                                     | A flawlessly aligned, fast, accessible site is itself a work sample from someone who claims precision. **The website is the argument.**             |
| 8    | **Credential provenance**                 | Credentials page; About; footer                                                                | BUET, NSU, PMI, IEB — institutions this audience recognises without explanation.                                                                    |
| 9    | **Third-party coverage**                  | Media page (deferred)                                                                          | The one currency he cannot author. High value, low current supply.                                                                                  |
| 10   | **Maintenance signals**                   | `Last updated` in footer and Sitemap                                                           | An abandoned site suggests an inactive career.                                                                                                      |
| 11   | **Response commitment**                   | Contact; engagement section                                                                    | Removes the "will this reach anyone?" hesitation — the last friction before conversion.                                                             |
| 12   | **Privacy posture**                       | Privacy page; absence of third-party requests                                                  | Read by defence-adjacent visitors. Claims backed by actual architecture.                                                                            |
| 13   | **Testimonials**                          | Reserved                                                                                       | **Blocked on written consent.** Deliberately last — for this audience, named clients and project specificity outrank quotes anyway.                 |

**Three anti-trust patterns forbidden site-wide:** fabricated or unsourced metrics · stock photography presented as his work · self-scored proficiency ratings. Each is a single point of catastrophic failure — one procurement officer catching one of them invalidates everything else.

---

# SECTION 20 — CONVERSION STRATEGY

## 20.1 What "conversion" means here

Not volume. **A single qualified enquiry from a Ministry, a developer or a board is worth more than a thousand form fills.** The strategy optimises for enquiry _quality_ and for _transferability_ — the ability of one persuaded individual to convince a committee that is not in the room.

## 20.2 The four conversion events, ranked

| #   | Event                                                                    | Value                                      | Primary route                                                                   |
| --- | ------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------- |
| 1   | **Qualified enquiry** (type pre-selected, organisation named)            | Highest                                    | Contact form, pre-routed from engagement cards, capabilities and project sheets |
| 2   | **Profile PDF download**                                                 | High — this is the committee artefact      | Hero secondary; Career sticky; Credentials; footer                              |
| 3   | **Direct channel contact** (email copied, phone tapped, WhatsApp opened) | High, and invisible to form analytics      | Contact right column; footer; mobile-first                                      |
| 4   | **Return visit / deep-link share**                                       | Leading indicator of committee circulation | URL-serialised filters; deep-linkable roles, sheets, capabilities               |

## 20.3 The pre-routing mechanism (the strategy's core)

Every CTA on the site carries **context** into the form. `Enquire about similar delivery` from the BNS Sher-E-Bangla sheet arrives with `Enquiry type = Project delivery` and the project name attached. `Discuss this capability` from Procurement arrives tagged. `Invite to speak` arrives as Speaking.

Three compounding effects: the visitor faces fewer decisions (higher completion); the enquiry arrives qualified (higher value); and the client can see which projects and capabilities actually generate demand (a strategic feedback loop the client currently has no way to obtain).

## 20.4 Friction removal, itemised

Seven fields, not eleven · type pre-selected · `Optional` marked explicitly (reduces abandonment more than marking required fields) · blur-only validation · no CAPTCHA · no account, no login, no gate · direct channels always visible for form-avoiders · mailto fallback on failure · stated response window · in-place confirmation, not a toast.

## 20.5 Friction _added_, deliberately

`Organisation` is **required**. It slightly reduces volume and materially raises quality — an enquiry without an organisation is rarely from the target audience. This is a deliberate trade, made explicit for client approval rather than assumed.

## 20.6 Measurement

Privacy-respecting analytics only (P2 §9.10). Track: enquiries by type; enquiries by source page; PDF downloads; copy-email and WhatsApp events; filter usage by sector (**reveals which sectors the market actually associates him with** — genuinely strategic data); project-sheet depth; scroll depth on Landing (does anyone reach movement 9?); search queries (**the clearest signal of unmet content need on the site**). No session recording, no cross-site tracking, no advertising pixels.

---

# SECTION 21 — FUTURE EXPANSION PLAN

Extends P2 §12 into page-level routing. **No expansion below requires a new visual language or a redesign.**

| Phase                 | Addition                    | Reuses                                                                          | New work                                                                                                           | Trigger                    |
| --------------------- | --------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| **3.1 · Launch+3mo**  | **Media page activation**   | Index, filters, press kit                                                       | Populate                                                                                                           | 3 verified items           |
| **3.2 · Launch+3mo**  | **Gallery activation**      | Contact sheet, lightbox                                                         | Grade + caption library                                                                                            | 24 graded images           |
| **3.3 · Launch+6mo**  | **Writing / Insights**      | The About template, unchanged                                                   | Article index route; `Latest insights` movement on Landing (inserts between M8 and M9, register alternation holds) | 2 finished essays          |
| **3.4 · Launch+6mo**  | **Project sheets upgraded** | A-05, As-Drawn/As-Built, phases, documents — all already specified and reserved | Assets + permissions only                                                                                          | Photography + clearance    |
| **3.5 · Launch+9mo**  | **Speaking page**           | Leadership's speaking block expands; Media index                                | Route; `Event` structured data                                                                                     | 3 engagements              |
| **3.6 · Launch+12mo** | **Awards page split**       | Credentials' reserved Recognition block                                         | Route only                                                                                                         | 3 awards                   |
| **3.7 · Launch+12mo** | **Consulting services**     | Expertise clause + matrix pattern; enquiry types already extensible             | Route; scope content                                                                                               | Client commercial decision |
| **3.8 · Launch+18mo** | **Bangla localisation**     | Entire system; type rules already specified (P2 §3.7)                           | Translation; language switch; `hreflang`                                                                           | Client decision            |
| **3.9 · Future**      | **Video / podcast / 360**   | Gallery reserved volumes; click-to-load pattern                                 | Captions, transcripts                                                                                              | Assets                     |
| **3.10 · Future**     | **Recruitment**             | Table, accordion, form variant                                                  | Route                                                                                                              | Principal/founder move     |

**The five architectural decisions that make this cheap:** one card grammar for all content types · content-agnostic index and filter patterns · a section-marker system that numbers chapters rather than pages · reserved-and-hidden volumes rather than absent ones · a token-only value layer.

---

# SECTION 22 — RISKS & IMPROVEMENTS

Phase 3-specific risks. Phase 2's 17 design risks remain live and are not repeated.

| #   | Risk                                                                                                                                                                                                                    | Sev          | Likely      | Mitigation                                                                                                                                                                                                                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Copy dependency is now total.** Landing hero, About's 5 chapters, Leadership's 8 domains, Expertise's 10 methods, 32 project narratives. The blueprint is unbuildable without ~8,000 words of interview-derived copy. | **Critical** | **High**    | Tiered copy plan: **Tier A blocking** (hero, positioning, 6 flagship A-02/A-03/A-04) · **Tier B launch** (5 About chapters, 8 Leadership domains, 10 Expertise methods, 26 project summaries) · **Tier C post-launch** (essays). Two interview sessions, ~4 hours total, produce Tier A and B. Quantify this for the client now, not at build time. |
| 2   | **Nine-movement Landing may be too long for mobile.**                                                                                                                                                                   | High         | Medium      | Mobile truncates M5 to 4 cards; persistent nav CTA; forward links at M5 and M6. **Test scroll depth after launch and cut M8 if under 30% reach it.**                                                                                                                                                                                                |
| 3   | **Two pages hidden at launch (Media, Gallery)** may make the site feel thin.                                                                                                                                            | Medium       | Medium      | 13 substantive routes remain, including 32 project sheets. The Sitemap page makes the real scale visible. Better a complete small site than a padded large one.                                                                                                                                                                                     |
| 4   | **As-Drawn/As-Built may never ship.** The signature interaction depends on paired assets.                                                                                                                               | Medium       | **High**    | Reserved and hidden; every sheet is complete without it. **Never present it as the site's identity in the client pitch** — present the Sheet system as the identity, and this as an enhancement on flagships.                                                                                                                                       |
| 5   | **Expertise live counts could embarrass** if a domain is thin.                                                                                                                                                          | Medium       | Medium      | Cut domains with <2 proofs. Sparse cells in the Section Cut are deliberate and defensible.                                                                                                                                                                                                                                                          |
| 6   | **Timeline proportional heights make the Career page very tall.**                                                                                                                                                       | Medium       | High        | 160px floor, 480px cap, collapse control. Ratio preserved, scroll bounded.                                                                                                                                                                                                                                                                          |
| 7   | **32 project sheets is a large content-entry job**, and half-filled sheets look worse than facts-only sheets.                                                                                                           | High         | High        | Two sheet tiers, visibly different: **flagship** (full A-01→A-05) and **record** (A-01 + 2–3 sentence summary). A record sheet does not pretend to be a case study.                                                                                                                                                                                 |
| 8   | **Ten-item tabs pattern on Expertise** deviates from the P2 four-tab guidance.                                                                                                                                          | Low          | Medium      | Documented deviation; visual treatment is a list, not a tab strip; keyboard-tested; accordion on mobile.                                                                                                                                                                                                                                            |
| 9   | **The right-margin system is the site's signature and it dies at 768px.**                                                                                                                                               | Medium       | **Certain** | The universal inline-reflow-with-mono-label rule (§17). **This must be designed explicitly at md, not left to the build** — it is the most likely place the blueprint degrades in execution.                                                                                                                                                        |
| 10  | **Gallery performance** — 40 images could destroy the LCP budget.                                                                                                                                                       | High         | Medium      | AVIF, six-width srcset, lazy-load, ≤90 KB thumbnails, explicit dimensions. Budget verified before Gallery activation, not after.                                                                                                                                                                                                                    |
| 11  | **Register alternation may read as inconsistency** to a client reviewing pages in isolation.                                                                                                                            | Low          | Medium      | Present the Landing page as a single scrolling sequence in the client review, never as nine separate comps. The alternation only makes sense in motion.                                                                                                                                                                                             |
| 12  | **Enquiry pre-routing depends on URL params** and could break silently.                                                                                                                                                 | Medium       | Low         | Form works fully without params (type defaults to unselected); pre-routing is an enhancement, never a dependency.                                                                                                                                                                                                                                   |
| 13  | **PMP presented as held when in progress.**                                                                                                                                                                             | **Critical** | Medium      | Client confirmation before build. `In progress — expected 2026` if not certified. Non-negotiable.                                                                                                                                                                                                                                                   |
| 14  | **Legal pages presented as sufficient.**                                                                                                                                                                                | Medium       | Medium      | Explicit statement that Privacy and Terms require review by a qualified Bangladeshi legal professional. This blueprint specifies design only.                                                                                                                                                                                                       |

---

# SECTION 23 — DELIVERABLES INDEX

| #   | Deliverable                | Location                                                        |
| --- | -------------------------- | --------------------------------------------------------------- |
| 1   | Complete UI Blueprint      | §2–§15 (all 15 routes)                                          |
| 2   | Page-by-page Specification | §2–§15, each against the 13-point template (§0.6)               |
| 3   | User Journey Document      | Per-page **G**; §2G (Landing, minute-by-minute); §20            |
| 4   | Wireframe Description      | Per-page **E**, with ASCII wireframes and the §0.5 notation key |
| 5   | Content Hierarchy          | Per-page **D**; master table §18                                |
| 6   | Interaction Design         | Per-page **H**; catalogue §16                                   |
| 7   | Motion Specification       | Per-page **I**; §16; P2 §8 tokens                               |
| 8   | Responsive Rules           | Per-page **J**; matrix §17                                      |
| 9   | Accessibility Rules        | Per-page **K**; P2 §9.10                                        |
| 10  | Component Usage Guide      | §1.4                                                            |
| 11  | Navigation Specification   | §1.1–1.3; §0.3 IA reconciliation                                |
| 12  | Trust Building Strategy    | §19                                                             |
| 13  | Conversion Strategy        | §20                                                             |
| 14  | Future Expansion Plan      | §21                                                             |
| 15  | Risks and Improvements     | §22; self-review §24                                            |

---

# SECTION 24 — BRUTAL SELF-REVIEW

Three passes. Each pass attacks the previous one's output. Fixes are already applied above; this section records the reasoning so the client and the build team can see what was rejected and why.

## PASS 1 — Structural attack

**1.1 · "Awards" and "Gallery" and "Media" were originally specified as full pages with content that does not exist.**
The first structure gave all 15 brief-named pages equal weight. That would have produced three empty pages at launch on a site whose entire purpose is credibility. **Fixed:** the launch/mature doctrine (§0.2), the merge of Awards into Credentials (§0.3), activation thresholds (3 verified media items, 24 graded images, 3 awards), and the rule that **a nav item does not exist until its page has content.**

**1.2 · The Projects page was drafted as an image-led gallery grid.**
Every reference site in this category leads with photography. Copying that would have produced 32 grey placeholder boxes. **Fixed:** the Index is the default view, and the justification is strategic rather than defensive — a text index communicates 32 projects where a grid communicates six, and dense typography is more distinctive than another masonry wall (§5.1).

**1.3 · Expertise was originally ten cards with icons and short blurbs.**
Generic, and it triggered exactly the platitude problem the brief warned about. **Fixed:** the Capability Matrix with live project counts and evidence lists, plus the Section Cut with visible sparse cells. Replaces self-assessment with proof, which is unfalsifiable and structurally hard for a competitor to copy (§7E).

**1.4 · Leadership was heading toward eight soft value statements.**
This is the highest-platitude-risk page on any executive site. Eight generic headings would have actively damaged the credibility the other pages build. **Fixed:** the evidence margin as a _hard structural requirement_ — no domain ships without a résumé-traceable anchor, and a domain with no evidence gets cut rather than padded (§6E, §6M).

**1.5 · The brief's requests were initially going to be silently absorbed or silently dropped.**
Mega menu, carousels, toasts, Google Maps, 360, calendar embeds all conflict with Phase 2 rulings. Silently complying breaks the system; silently refusing ignores the client. **Fixed:** the conflict register (§0.4) resolves all eight explicitly, preserving intent in every case, so the client can see the reasoning and overrule it if they choose.

## PASS 2 — Design-quality attack on Pass 1's output

**2.1 · The right-margin system — the site's signature — had no specified behaviour at 768px.**
Marginalia, evidence margins, sheet indexes, section markers and hero data stacks all live in cols 10–12, and all of them die at tablet width. Six separate ad-hoc solutions would have emerged during build, inconsistently. **Fixed:** one universal rule — _margin content reflows inline, immediately after the element it annotates, labelled in mono_ (§17 rule 1) — applied identically in every page's **J**, and flagged as risk #9 because it is the most likely place execution will degrade.

**2.2 · The About page was text-only with no visual rhythm and would have read as thin.**
A five-chapter essay with no imagery, at launch, on a site claiming premium design. **Fixed:** the marginalia system is promoted from decoration to the page's structural signature — dates, places and project references at the baseline of the prose they annotate. It gives a text-only page rhythm _and_ serves scanners, who are the majority (§3E).

**2.3 · Sixteen hover states were specified before any touch equivalents.**
Client-name tooltips, map-marker labels, Section Menu previews and gallery frame numbers were all hover-only. On mobile — which is most of this audience's first contact — they would simply not exist. **Fixed:** §17 rule 6 (every hover-revealed affordance has a persistent or focus-triggered equivalent), and the Section Menu preview is `aria-hidden` and redundant by design so nothing unique is ever hover-gated.

**2.4 · The timeline's proportional-height argument was invisible to screen readers.**
The single best idea on the Career page — tenure encoded as physical length — is purely visual. A screen-reader user would have received a list of jobs and lost the entire argument. **Fixed:** every role block states its duration in text (`8 years`) so the fact arrives through both channels. Recorded as the page's most important a11y decision (§4K).

**2.5 · Motion was creeping back in.**
Drafts included paragraph fade-in on the About page, a sliding panel on Expertise, and eased scroll-spy indicators. Each is fashionable; each is wrong. Text that fades in as you scroll breaks find-in-page and reading flow; a sliding panel cheapens a capability matrix into a widget; an eased position indicator feels laggy. **Fixed:** deleted, with the reasoning recorded inline so they do not return during build (§3I, §7I, §16 #34).

**2.6 · The Landing hero originally scaled its headline indefinitely on ultra-wide.**
At 2560px a fluid `display.hero` becomes a billboard. **Fixed:** hard cap at 104px, excess width to margins — which _strengthens_ the drawing-sheet composition rather than merely tolerating the viewport (§2J, §17).

## PASS 3 — Brutal attack on Pass 2's output

**3.1 · The blueprint is now excellent and almost entirely unbuildable without copy.**
This is the honest, uncomfortable conclusion. Landing hero, five About chapters, eight Leadership domains, ten Expertise methods, 32 project narratives — roughly **8,000 words**, none of which exist, none of which can be derived from a three-page résumé. Every genuinely strong idea in this document (the Constraint section, the evidence margin, the marginalia, the method statements) is a _content_ idea wearing a design costume. **Fixed as far as design can fix it:** risk #1 quantifies the commission, tiers it into blocking/launch/post-launch, and sizes it at two interview sessions of ~4 hours. **Not fixed, and cannot be:** if the client will not sit for those interviews, this blueprint should be downgraded to a facts-only site — which would still be good, but would be a different and lesser project. **That trade must be put to the client explicitly before build, not discovered during it.**

**3.2 · "Awards-worthy" and "this audience" are in genuine tension, and I have chosen a side.**
Awwwards juries reward invention, motion and spectacle. Ministry procurement officers reward legibility, speed and sobriety. This blueprint chooses the officials in every single conflict: no scroll-jacking, no cursor effects, ≤8% parallax, three scroll-linked effects total, a table as the centrepiece view. **It will probably not win Site of the Day.** It should win the client work — which is what he is paying for. The award-legible ideas that _do_ survive (the drawing-set project sheet, the proportional timeline, the As-Drawn/As-Built comparison, the Capability Matrix, the Section Cut with visible gaps, the drawing-index Sitemap) all earn their place by _doing a job_, not by being novel. **I am recording this as a deliberate choice rather than pretending both goals are satisfiable, because the brief asked for both and they are not fully compatible.**

**3.3 · The site's strongest single feature depends on assets that may never arrive.**
As-Drawn/As-Built is the most memorable interaction specified here, and it requires a paired drawing and photograph per project — for defence projects, exactly the assets most likely to be restricted. Realistic expectation: **it ships on 2–4 commercial projects, or on none.** Mitigation is honest (reserved, hidden, sheets complete without it) but the pitch risk is real: if it is presented as the site's identity and never appears, the client will feel misled. **Instruction to whoever presents this: lead with the Sheet system as the identity. Present As-Drawn/As-Built as a flagship enhancement, with the asset dependency stated in the same breath.**

**3.4 · Filter-state URLs are load-bearing for the conversion strategy and are specified loosely.**
§20 rests on committee circulation of deep links, which rests on URL serialisation of filters, tabs, capability selection and sheet anchors. Canonicalisation, crawl behaviour, and what happens when a filtered URL returns zero results are under-specified relative to their strategic weight. **Improvement now applied:** filtered URLs canonicalise to the unfiltered index (§5 L); zero-result filter states render the designed empty state with a reset action (§16 #45); the form works fully without params (risk #12). **Still owed at build:** a complete URL-parameter contract. Flagged for the engineering handoff rather than papered over.

**3.5 · I have specified 15 routes and roughly 24 components without a single pixel of visual design, and that gap will hide problems.**
Wireframes and token references are not comps. Three things in this document will only reveal themselves as wrong when drawn at full fidelity: whether the Index table reads as _premium density_ or merely as _a spreadsheet_; whether eight leadership clauses with mono numerals reads as _specification_ or as _terms and conditions_; and whether the marginalia system reads as _editorial sophistication_ or as _clutter_. Each is a genuine coin-flip that no amount of specification resolves. **Recommendation: before designing all 15 routes, produce three full-fidelity vertical slices — the Landing hero + proof strip, the Work index, and one Leadership clause group — and test those three specific questions.** Two days of work that de-risks the entire visual phase.

**3.6 · No user has seen any of this.**
Every claim about a "senior visitor's 90-second judgement," about scanning behaviour, about the value of density, is grounded in established practice and in the Phase 1 audience model — **not in testing with actual Bangladeshi government officials or developers.** The single most reliable improvement available to this project is not another design idea; it is **five moderated sessions with two procurement officials, two developers and one recruiter**, run on a clickable prototype of three pages. On a six-figure project that is a rounding error, and it would either validate the density thesis or overturn it before it is built into 15 routes.

## What I now believe is world-class in this blueprint

The drawing-set project sheet with its numbered sheet index · tenure encoded as physical length, with the parallel EMBA overlap · the Capability Matrix replacing self-scored bars with counted evidence · the Section Cut that shows its own gaps · the evidence margin that makes leadership claims falsifiable · the marginalia system that gives a text-only biography rhythm · the launch/mature doctrine that makes the whole thing buildable today · the honest mobile downgrades that are better than their desktop originals · and the Sitemap as a drawing index.

## What remains merely competent

The Contact page (a good form is a good form; there is no invention here, and none is wanted). Privacy and Terms (well-set, unremarkable — correctly so). Search (a solid command palette; nothing novel). The 404 (one good line of copy).

## The one thing I would change if I could change one thing

Nothing in this document. **I would get the client into a room for four hours with a good interviewer.** The design is finished; the substance is not, and no further design work can substitute for it. Every remaining weakness in this blueprint traces to the same root — and it is a content root, not a design root.

**End of Phase 3. No implementation has begun.**

**Phase 4 gate:** high-fidelity visual design should not begin until (a) Phase 2 §14 items 1–7 are resolved, (b) Tier A copy exists, and (c) the three vertical slices in §24.3.5 have been drawn and reviewed.
