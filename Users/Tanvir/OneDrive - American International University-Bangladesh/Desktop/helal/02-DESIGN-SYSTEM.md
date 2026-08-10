# PHASE 2 — CREATIVE DIRECTION & DESIGN SYSTEM

## Abu Helal Rashid Reza — Executive Digital Presence

**Document status:** Design specification. No implementation.
**Version:** 2.0
**Date:** 6 August 2026
**Prepared for:** Design + Engineering handoff
**Prepared by:** Creative Direction / UX Architecture / Brand Design

---

## 0. FOUNDATION CARRIED FORWARD FROM PHASE 1

This document does not restate Phase 1. It builds on it. Every design decision below traces to one of these established facts.

### 0.1 Factual anchors (resume-sourced, verbatim-derived)

| Anchor                 | Fact                                                                                                                                                                                                                 | Design consequence                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Tenure                 | 17 years, real estate + construction                                                                                                                                                                                 | The site must express _duration_. Timeline is a primary component, not a footnote.                                           |
| Discipline             | BSc Civil Engineering, BUET (2003–2008)                                                                                                                                                                              | Engineering rigour is the brand's spine. Precision > decoration.                                                             |
| Business credential    | Executive MBA, North South University (2022–2024)                                                                                                                                                                    | He is not "an engineer who manages." He is an operator. The site must read C-suite, not site-office.                         |
| Credential in progress | PMP, PMI (2026)                                                                                                                                                                                                      | Methodology literacy. Supports a "how I work" content module.                                                                |
| Current role           | Edison Real Estate — General Manager (Construction) & Project Director, Verona Condominium (2025–present)                                                                                                            | Dual role. Requires a title system that can display two concurrent roles without looking cluttered.                          |
| Executive history      | COO, Rangs Properties Ltd (2024–2025); COO, AWR Developments (BD) Ltd (2016–2024)                                                                                                                                    | Eight years at COO level at a single firm is the single strongest trust asset. It must be visually dominant in the timeline. |
| Technical history      | Construction Manager, VOLUMEZERO Ltd (2013–2016); Sr. Project Engineer, Apan Builders Ltd (2009–2013)                                                                                                                | Career arc: engineer → manager → operator → owner-side director. The timeline must read as _ascent_, legibly.                |
| Client class           | Bangladesh Army, Bangladesh Navy, BGB, BEPZA, CoxDA, Cadet College Authority, ICT Division, Ministry of Education, Dhaka City Corporation, DCSS                                                                      | Sovereign and defence clients. This is the highest-gravity fact in the file. It dictates restraint across the entire system. |
| Signature build        | "Luxurious 10-storied Fair Face Building with a basement"                                                                                                                                                            | Becomes the creative concept. See §1.1.                                                                                      |
| Sustainability         | 18-storey LEED-certified commercial tower (Simple Tree Anarkali, Gulshan Avenue, three basements); sustainable construction models adopted at Rangs                                                                  | Sustainability is _evidenced_, not claimed. Never render it with green-leaf clichés.                                         |
| Scale markers          | 160 katha condominium development, Uttara Diyabari; 11 concurrent projects, Jolshiri; 13 Navy buildings, Patuakhali; 12 buildings + parade ground + helipad + mosque, BNS Sher-E-Bangla; 4 × 15-storey towers, CoxDA | Numbers are the brand's proof layer. A statistics component is mandatory and must be honest — see §5.9.                      |
| Geography              | Dhaka, Chattogram, Sylhet, Cox's Bazar, Barishal, Bagura, Patuakhali, Jashore, Nilphamari, Mongla, Kolapara                                                                                                          | National footprint. A map component is justified.                                                                            |
| Social infrastructure  | Cyclone shelters; Khurushkul Special Ashrayan Project (5 × five-storey); Dimla Government Girls' High School; Chattogram Divisional Hospital vertical extension; Jashore & Tejgaon post offices                      | Nation-building narrative. This is the emotional core of the site, not the luxury towers.                                    |
| Memberships            | PMI Bangladesh Chapter; IEB; Leaders Forum Bangladesh; Club NotreDamians Bangladesh Ltd; BUET Graduates Club Ltd                                                                                                     | Institutional belonging. Supports a credentials strip.                                                                       |
| Languages              | Bengali, English, Hindi                                                                                                                                                                                              | The type system must be Bangla-capable from day one. See §3.7.                                                               |
| Contact                | adit.eng@gmail.com · +880 1781 735095 · 135 Shantibag (1st floor), Dhaka-1217                                                                                                                                        | Personal Gmail and home address are brand liabilities at executive level. Flagged in §13 and Phase 1's client questions.     |

### 0.2 Public-presentation anchors (LinkedIn, treated as branding signal only)

The LinkedIn profile could not be fetched directly (HTTP 999 — authentication wall). The following was recovered from public search-result metadata and is treated as _self-authored positioning language_, not as fact to be published:

- Self-declared headline: _"Operation Strategist | Sustainable Construction Management Professional | Communication Specialist | Servant Leadership Practitioner | Youth advocate."_
- Recurring published themes: servant leadership, authentic leadership, mentoring, gratitude to leadership teams, youth advocacy.
- Reported network scale: 500+ connections (unverified, low materiality).

**Design consequence, and it is the most important one in this document:** the client's own chosen self-description is _leadership philosophy first, construction second_. A pure project-portfolio site would misrepresent him. The design must hold two registers simultaneously — **built work** (hard, dimensional, photographic) and **leadership thought** (editorial, typographic, quiet). §1.2 resolves how.

### 0.3 Known gaps that constrain design (unresolved from Phase 1)

Design must be _robust to these being unavailable at launch_. This is a hard requirement, not a caveat.

1. **Professional photography — not available in the provided documents.** No portrait, no site photography, no drone imagery, no completed-project photography.
2. **Project imagery rights — not available in the provided documents.** Defence and government projects may carry publication restrictions.
3. **Awards — not available in the provided documents.**
4. **Testimonials — not available in the provided documents.** Two named references exist in the resume but they are _private referees_, not publishable endorsements, and must not be used as testimonials without written consent.
5. **Media coverage — one probable item identified** (theincap.com, "Dynamic Corporate Leader: Abu Helal Rashid Reza"). Could not be verified — the page is behind a bot-protection challenge, which I did not bypass. Treat as _lead to confirm with client_, not as fact.
6. **Metrics** (budget values, m², delivery variance, headcount) — not available in the provided documents.
7. **Namesake collision risk:** a second LinkedIn profile exists under the same name (an architect, associated with Space Zero Ltd). This is an identity-disambiguation problem with direct design implications — see §9.9 and §13.

> **Systemic response:** every component in §5 is specified with a **no-asset fallback state**. The site must look deliberate and premium with _zero photographs_. If photography arrives later, the system upgrades — it does not depend on it. This is the single largest de-risking decision in Phase 2.

---

# SECTION 1 — CREATIVE DIRECTION

## 1.1 The creative concept: **FAIR FACE**

The concept is taken directly from the client's own portfolio, not invented for him.

Among his managed projects is a _"Luxurious 10-storied Fair Face Building."_ In construction, **fair-face concrete** (béton brut) is concrete poured to be seen. There is no plaster, no cladding, no paint, no second chance. The formwork, the tie-holes, the pour lines and the joints all remain visible in the finished surface. It is the most unforgiving finish in the trade, because every error is permanent and public.

Only a builder confident in their process specifies it.

That is the entire brand in one material.

**The concept, stated plainly:** _Authority that comes from having nothing to hide._

This yields four operative design laws that govern every decision downstream:

| Law                              | Meaning in the material                                        | Meaning on the website                                                                                                                        |
| -------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Structure is the ornament** | The grid, the joint, the reveal line — these are the aesthetic | The visible column grid, hairline rules and alignment _are_ the decoration. No applied graphic flourish, no gradient mesh, no glass-morphism. |
| **2. Nothing is concealed**      | No cladding over defects                                       | No vague claims, no stock photography posing as his work, no fabricated metrics, no dark patterns. Placeholders are labelled as placeholders. |
| **3. Tolerance is visible**      | ±3 mm is either met or seen                                    | Alignment is absolute. A 1px misalignment in this system reads as incompetence, because precision _is_ the message.                           |
| **4. Age is an asset**           | Concrete gains character; it does not degrade like paint       | The design must be inspectable in 2036. No 2026 trend markers. See §10.6.                                                                     |

**Rejected concepts, and why** (challenging our own idea, per brief):

- **"Blueprint / Drawing Set."** Attractive, immediately legible, and _deeply overused_ in AEC digital work. It also positions him as a technician. He is a COO. Demoted from concept to _texture_ — retained only as a background system at 4–6% opacity (§7.5).
- **"Skyline / Altitude."** Generic developer-marketing language. Fails Law 2: skylines imply ownership of buildings he _delivered for clients_. Overclaiming.
- **"Foundation / Bedrock."** Strong metaphor for reliability but visually leads to heavy, dark, earth-toned design that reads conservative-and-tired rather than premium. Rejected.
- **"Nation Builder."** Emotionally the strongest, and factually supportable (cyclone shelters, Ashrayan housing, schools, hospitals, post offices). **Rejected as the master concept** because in Bangladesh's current context it risks reading as political alignment. **Retained as the site's emotional climax** in a single dedicated chapter (§9.3), where it lands harder precisely because the rest of the site is restrained.

## 1.2 Storytelling philosophy: the dual register

The site must speak as both **builder** and **leader**. Rather than blending these into mush, the system gives each its own visual voice, and makes the _alternation_ the rhythm of the experience.

| Register                  | Content it carries                                                                   | Visual language                                                                                                                                                 | Typographic voice |
| ------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| **THE RECORD** (evidence) | Projects, clients, scale, timeline, geography, credentials                           | Dimensional. Grid-locked. Photographic when assets exist, tabular when they don't. Mono-tagged labels, dimension lines, tight leading, high information density | Sans + Mono       |
| **THE VIEW** (philosophy) | Leadership beliefs, operating principles, essays, mentoring, sustainability position | Editorial. Wide margins, narrow measure, generous leading, near-empty pages, no imagery                                                                         | Display serif     |

**The rule:** the visitor never receives two consecutive sections in the same register. Record → View → Record → View. The Record earns the right to the View; the View gives meaning to the Record. This alternation is what separates an executive presence from a portfolio.

## 1.3 The emotional journey

Nine stages. Each has a target feeling, a mechanism, and a failure mode to design against.

| #   | Stage                    | Target feeling                                            | Mechanism                                                                                                                                                                       | Failure mode to avoid                                                                               |
| --- | ------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1   | **Arrival** (0–2s)       | Composure. "This is a serious institution."               | No animation on first paint. Name, discipline and one number, set large and still. Deep ink field. Silence.                                                                     | Splash animation, auto-playing video, marketing headline. Any of these destroy authority instantly. |
| 2   | **Orientation** (2–8s)   | Clarity. "I know exactly what he does."                   | One 12–18 word positioning line, factual, no adjectives. One primary action.                                                                                                    | Slogan-speak. "Building tomorrow's dreams." Fatal.                                                  |
| 3   | **Curiosity** (8–20s)    | Pull. "The scale here is larger than I assumed."          | The proof strip: four honest figures — 17 years, 5 executive roles, 30+ delivered projects, 11 districts. Count-up on scroll, once.                                             | Vanity metrics. Fake precision ("99.7% on-time").                                                   |
| 4   | **Credibility** (20–45s) | Institutional reassurance. "The state trusts him."        | Client wordmarks — Army, Navy, BGB, BEPZA, CoxDA, Ministry of Education — set as a quiet monochrome lockup row.                                                                 | Logo soup with drop shadows. Treat as typographic marks, not badges.                                |
| 5   | **Depth** (45s–3min)     | Absorption. "This is a real body of work."                | The project index. Scannable, filterable, dense, honest. Text-first so it works without photography.                                                                            | Infinite masonry gallery of unlabelled renders.                                                     |
| 6   | **Respect** (2–4min)     | Weight. "Eight years as COO. He was trusted, repeatedly." | The vertical timeline, with tenure encoded as _physical length_. The AWR bar is visibly the longest thing on the page.                                                          | A flat list of jobs. Wastes the strongest asset in the file.                                        |
| 7   | **Admiration** (3–6min)  | Elevation. "He builds for people, not just for profit."   | The nation-building chapter. Cyclone shelters, Ashrayan housing, the girls' school in Dimla, the divisional hospital. Full-bleed, minimal text, longest whitespace in the site. | Sentimentality. Let the project names carry it. No violins.                                         |
| 8   | **Connection** (5min+)   | Alignment. "I would want this person in the room."        | The View chapters. First person, restrained, in serif, on near-empty pages. His actual philosophy — servant leadership, authentic leadership.                                   | Motivational-poster quotes. LinkedIn-isms.                                                          |
| 9   | **Confidence** (exit)    | Low-friction resolve. "Contacting him is easy and safe."  | Single-column contact, three explicit engagement paths, response-time commitment, no form gymnastics.                                                                           | 11-field form. Captcha. "Submit."                                                                   |

## 1.4 Tone of the interface itself

The UI has a voice, and it is the same voice as the man: **specific, unhurried, unembellished.**

- Labels are nouns, not commands: `Selected Work`, not `Check Out My Projects`.
- Buttons state the outcome: `Request a consultation`, not `Let's talk!`
- Empty states are factual: `Project photography is being catalogued.` Never `Oops! Nothing here 🙁`
- Sentence case throughout. Title Case reads corporate-American; ALL CAPS is reserved exclusively for mono eyebrow labels.
- No exclamation marks anywhere in the interface. Not one.

---

# SECTION 2 — VISUAL IDENTITY & COLOUR SYSTEM

## 2.1 Colour philosophy

The palette is **material, not decorative.** Every family is derived from something physically present in the client's working life. This is what makes it defensible in a client presentation and impossible to confuse with a template.

| Family        | Physical origin                                                                                          | Brand job                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Ink**       | Wet slate, cured concrete in shadow, structural steel                                                    | Authority, depth, gravity. The dominant field.             |
| **Limestone** | Fair-face concrete in daylight, drawing paper, aggregate dust                                            | Calm, openness, breathing room. The editorial ground.      |
| **Brass**     | Surveying instruments, theodolite fittings, commemorative plaques, door furniture in delivered buildings | Distinction, achievement, warmth. **The single accent.**   |
| **Blueprint** | Diazo print, drawing-set annotation blue                                                                 | Technical/informational signalling only. Never decorative. |
| **Semantic**  | Standard industrial safety convention, desaturated                                                       | System feedback. Deliberately muted so it never competes.  |

**Three governing rules:**

1. **90 / 8 / 2.** Roughly 90% of every viewport is neutral (Ink or Limestone), 8% is structural line-work and secondary text, and no more than **2% is Brass**. Brass is scarce by law. Scarcity is what makes it read as precious rather than as a theme colour.
2. **No gradients as decoration.** Permitted only as (a) a scrim over photography for text legibility, and (b) a ≤4% single-hue atmospheric wash on full-bleed dark sections. Never as a button fill, never multi-hue.
3. **Colour never carries meaning alone.** Every state is also signalled by icon, text, weight, or position (WCAG 1.4.1).

## 2.2 Core ramps

All values below are final and contrast-tested. Ratios in §2.6 are computed, not estimated.

### Ink (structure, depth, dark-mode ground)

| Token       | Hex       | Role                                                                                                     |
| ----------- | --------- | -------------------------------------------------------------------------------------------------------- |
| `ink.900`   | `#0E1215` | Dark-mode page ground. Hero field. Deepest surface.                                                      |
| `ink.800`   | `#151B20` | Dark-mode raised surface — cards, nav bar on scroll.                                                     |
| `ink.700`   | `#1E262C` | Dark-mode elevated surface — modals, dropdowns, hover fills.                                             |
| `ink.600`   | `#2A343B` | Dark-mode decorative hairlines and dividers only. **Not** for interactive borders (1.48:1 on `ink.900`). |
| `slate.600` | `#39454E` | Light-mode secondary heading text. Dark-mode strong divider.                                             |
| `slate.500` | `#5B6771` | Light-mode body-secondary and **interactive border** (5.37:1 on `lime.050`).                             |
| `slate.400` | `#8A959D` | Dark-mode tertiary text (6.15:1 on `ink.900`). **Light-mode: decorative only** — fails at 2.84:1.        |
| `slate.300` | `#AEB7BD` | Dark-mode secondary text (9.24:1 on `ink.900`).                                                          |

### Limestone (light-mode ground, editorial paper)

| Token      | Hex       | Role                                                                                |
| ---------- | --------- | ----------------------------------------------------------------------------------- |
| `lime.050` | `#F8F6F3` | Light-mode page ground. Warm, not white — reduces glare, reads as paper not screen. |
| `lime.100` | `#F0EDE8` | Light-mode raised surface — cards, quiet bands.                                     |
| `lime.200` | `#E3DFD8` | Light-mode sunken/inset surface — table zebra, code, inputs.                        |
| `lime.300` | `#CFCAC1` | Decorative hairlines on light. **Not** for interactive borders (1.51:1).            |
| `lime.400` | `#B4ADA1` | Disabled fills, image placeholder ground.                                           |

**Why warm off-white rather than `#FFFFFF`:** pure white is the default of every unconsidered website. `#F8F6F3` carries limestone/paper warmth, matches fair-face concrete in daylight, lowers luminance fatigue on long-form reading, and makes brass look correct — brass on pure white goes slightly sour.

### Brass (the sole accent)

| Token       | Hex       | Role                                                                                                                                                                    |
| ----------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brass.700` | `#6E5330` | Light-mode accent **text** (6.61:1). The compliant choice for links on light.                                                                                           |
| `brass.600` | `#8A6A40` | Light-mode accent text, minimum size 16px (4.62:1). Primary button fill on light with `lime.050` label (6.61:1 using `brass.700`; use `brass.700` fill for AAA safety). |
| `brass.500` | `#A98252` | The brand brass. Rules, keylines, marks, non-text UI (3.24:1 on light — **large text and UI only**).                                                                    |
| `brass.400` | `#C6A374` | Dark-mode accent text (7.97:1 on `ink.900`).                                                                                                                            |
| `brass.300` | `#DCC29C` | Dark-mode accent on raised surfaces, hover-lift state (10.12:1 on `ink.800`).                                                                                           |
| `brass.200` | `#EADBBF` | Dark-mode subtle accent wash, ≤8% opacity.                                                                                                                              |

**Discipline note:** `brass.500` is the _brand_ brass but is **not accessible as body text on light**. This is exactly the trap that produces beautiful, inaccessible executive sites. The system therefore separates _identity brass_ (`brass.500`, for rules and marks) from _functional brass_ (`brass.700`, for text). Designers must not substitute one for the other.

### Blueprint (informational only)

| Token           | Hex       | Role                                                             |
| --------------- | --------- | ---------------------------------------------------------------- |
| `blueprint.800` | `#12304E` | Focus ring on light (12.49:1). Deep informational fill.          |
| `blueprint.700` | `#1A415F` | Informational text on light (9.91:1).                            |
| `blueprint.600` | `#2B5C82` | Links in dense body copy on light (6.59:1); active filter state. |
| `blueprint.400` | `#6E9CC4` | Focus ring and informational text on dark (6.47:1 on `ink.900`). |
| `blueprint.300` | `#9CBEDC` | Informational emphasis on dark (9.69:1).                         |

**Why a second cool hue at all:** brass must never be diluted by doing double duty as both "prestige" and "you are here." Blueprint absorbs all wayfinding, focus and informational duty, keeping brass ceremonial. It also gives the technical register a native colour that isn't grey.

### Semantic

| Token         | Hex       | On         | Ratio  | Role                     |
| ------------- | --------- | ---------- | ------ | ------------------------ |
| `success.700` | `#2A5F46` | `lime.050` | 6.89:1 | Confirmation text, light |
| `success.400` | `#6FA98C` | `ink.900`  | 6.93:1 | Confirmation text, dark  |
| `warning.700` | `#8A5E17` | `lime.050` | 5.27:1 | Caution text, light      |
| `warning.400` | `#D9A85C` | `ink.900`  | 8.70:1 | Caution text, dark       |
| `error.700`   | `#8E2F2A` | `lime.050` | 7.52:1 | Error text, light        |
| `error.400`   | `#E0857F` | `ink.900`  | 7.02:1 | Error text, dark         |

Semantics are deliberately earth-desaturated. Bright `#FF3B30` red would be the loudest colour on the entire site — in a system where brass sits at 2% coverage, a saturated alert would visually outrank the client's own name. **Warning is held at arm's length from brass:** `warning.400` and `brass.400` are adjacent in hue, so warning must always ship with its triangle icon and label (never colour alone), and the two never appear within the same component.

## 2.3 Surface & background system

Surfaces step by **luminance and hairline**, not by shadow. Fair-face logic: joints, not gloss.

| Layer                                    | Light                                                 | Dark                       | Border                        | Elevation    |
| ---------------------------------------- | ----------------------------------------------------- | -------------------------- | ----------------------------- | ------------ |
| **L0 · Page**                            | `lime.050`                                            | `ink.900`                  | —                             | none         |
| **L1 · Band** (alternating section)      | `lime.100`                                            | `ink.800`                  | top+bottom hairline           | none         |
| **L2 · Card**                            | `lime.050` on `lime.100`, or `lime.100` on `lime.050` | `ink.800`                  | 1px `lime.300` / `ink.600`    | none at rest |
| **L3 · Raised** (hover card, sticky nav) | `lime.050`                                            | `ink.700`                  | 1px `slate.500` / `slate.400` | `e1`         |
| **L4 · Overlay** (dropdown, popover)     | `lime.050`                                            | `ink.700`                  | 1px `slate.500` / `slate.400` | `e2`         |
| **L5 · Modal**                           | `lime.050`                                            | `ink.700`                  | 1px `slate.500` / `slate.400` | `e3` + scrim |
| **Scrim**                                | `ink.900` @ 56% + 8px backdrop blur                   | same                       | —                             | —            |
| **Inset** (input, table stripe, code)    | `lime.200`                                            | `ink.900` inside `ink.800` | 1px `slate.500` / `slate.400` | inset only   |

**Background systems (four, and only four):**

1. **Plain field.** Default. `lime.050` or `ink.900`. Used for ~70% of sections.
2. **Ruled field.** Plain plus the visible column grid at 3% opacity, and section-edge hairlines. Used on Record-register sections to expose structure (Law 1).
3. **Drawing field.** Plain plus large-scale technical linework — dimension lines, a section marker, hatch fill — at 4–6% opacity, always anchored to the grid, never rotated arbitrarily. Reserved for chapter openers. Maximum **three** occurrences site-wide.
4. **Photographic field.** Full-bleed image with a bottom-anchored linear scrim (`ink.900` 0% → 72%) guaranteeing 4.5:1 for overlaid text. Requires photography; degrades to Drawing field when unavailable.

## 2.4 Interactive colour states

| State          | Light                                                 | Dark                                                 | Also signalled by             |
| -------------- | ----------------------------------------------------- | ---------------------------------------------------- | ----------------------------- |
| Link rest      | `brass.700`, 1px underline at 88% opacity, 3px offset | `brass.400`, same                                    | underline                     |
| Link hover     | `ink.900`, underline → `brass.500` 2px                | `lime.050`, underline → `brass.300` 2px              | thickness + colour shift      |
| Link visited   | `brass.700` at 82% luminance-matched                  | `brass.400` at 82%                                   | subtle only; never purple     |
| Focus-visible  | 2px `blueprint.800` ring + 2px `lime.050` offset ring | 2px `blueprint.400` ring + 2px `ink.900` offset ring | always visible, never removed |
| Active/pressed | translate Y +1px, background darkens 6%               | translate Y +1px, background lightens 6%             | motion                        |
| Disabled       | `slate.400` text on `lime.200`, no border             | `slate.500` text on `ink.800`                        | `aria-disabled` + cursor      |
| Selected       | `blueprint.600` 1px border + `blueprint.600` @8% fill | `blueprint.400` border + @12% fill                   | check glyph                   |

**Dual-ring focus** is specified deliberately: a single-colour ring disappears against either the dark hero or the light editorial ground. The inner/outer pair guarantees a visible ring on every one of the five surface layers. This is non-negotiable and must survive design review.

## 2.5 Dark and light mode strategy

This site is **dark-first by chapter, not dark-by-default.** Both modes are first-class, and the _content_ decides which is authored where.

**The authored default per register:**

- **The Record** (hero, projects, timeline, clients, statistics) → **Ink ground.** Dark makes photography and figures read as authoritative; it is the register of consequence.
- **The View** (essays, philosophy, long-form) → **Limestone ground.** Extended reading belongs on paper. Long-form on dark ground measurably degrades sustained reading comfort.

**The user override:** a mode toggle inverts everything, persists in local storage, and respects `prefers-color-scheme` on first visit. Both modes are fully specified — there is no "unsupported" mode.

Rules:

1. **Never invert imagery.** Photography is authored once, with per-mode scrim values.
2. **Dark mode is desaturated one step.** `brass.500` → `brass.400`; `blueprint.600` → `blueprint.400`. Saturated colour on dark ground blooms.
3. **Dark mode uses no pure black and no pure white.** `#0E1215` and `#F8F6F3`. Pure-black grounds with pure-white text produce halation on OLED and eye strain in long sessions.
4. **Hairlines invert in weight perception.** On light, 1px `lime.300` reads correct. On dark, 1px `ink.600` reads too faint at 1.48:1 — dark-mode _structural_ dividers step up to `slate.600`, and any _interactive_ border to `slate.400`.
5. **Mode transition** is a 240ms cross-fade of ground and text colour only. No layout shift, no per-element stagger.

## 2.6 Verified accessibility ratios

Computed against WCAG 2.1 relative-luminance formula. Not estimated.

**Light mode (ground `lime.050` #F8F6F3):**

| Foreground      | Ratio   | Verdict       | Permitted use                                       |
| --------------- | ------- | ------------- | --------------------------------------------------- |
| `ink.900`       | 17.44:1 | AAA           | Any text                                            |
| `ink.800`       | 16.10:1 | AAA           | Any text                                            |
| `ink.700`       | 14.22:1 | AAA           | Any text                                            |
| `slate.600`     | 9.12:1  | AAA           | Any text                                            |
| `slate.500`     | 5.37:1  | AA            | Body-secondary ≥16px, interactive borders           |
| `slate.400`     | 2.84:1  | **FAIL**      | Decorative only. Never text.                        |
| `brass.700`     | 6.61:1  | AA            | Links, accent text, button fill w/ `lime.050` label |
| `brass.600`     | 4.62:1  | AA            | Accent text ≥16px only                              |
| `brass.500`     | 3.24:1  | UI/large only | Rules, keylines, ≥24px display text                 |
| `brass.400`     | 2.19:1  | **FAIL**      | Dark mode only. Never on light.                     |
| `blueprint.800` | 12.49:1 | AAA           | Focus ring, informational                           |
| `blueprint.600` | 6.59:1  | AA            | Inline links, active states                         |
| `lime.300`      | 1.51:1  | decorative    | Non-essential dividers only                         |

**Dark mode (ground `ink.900` #0E1215):**

| Foreground      | Ratio   | Verdict    | Permitted use           |
| --------------- | ------- | ---------- | ----------------------- |
| `lime.050`      | 17.44:1 | AAA        | Primary text            |
| `lime.100`      | 16.11:1 | AAA        | Primary text            |
| `lime.200`      | 14.17:1 | AAA        | Primary text            |
| `slate.300`     | 9.24:1  | AAA        | Secondary text          |
| `slate.400`     | 6.15:1  | AA         | Tertiary text, captions |
| `slate.500`     | 3.25:1  | UI only    | Borders, never text     |
| `ink.600`       | 1.48:1  | decorative | Hairlines only          |
| `brass.300`     | 10.97:1 | AAA        | Accent text             |
| `brass.400`     | 7.97:1  | AAA        | Accent text, links      |
| `brass.500`     | 5.38:1  | AA         | Accent text ≥16px       |
| `blueprint.400` | 6.47:1  | AA         | Focus ring, links       |
| `blueprint.300` | 9.69:1  | AAA        | Informational emphasis  |

**Raised-surface checks:** `lime.100` on `ink.800` 14.87:1 · `brass.400` on `ink.800` 7.35:1 · `slate.300` on `ink.800` 8.52:1 · `lime.100` on `ink.700` 13.14:1 · `brass.400` on `ink.700` 6.50:1 · `slate.400` on `ink.700` 5.02:1 · `slate.300` on `slate.600` 4.83:1. All pass at their assigned roles.

**Standard adopted: WCAG 2.2 AA as the floor, AAA for all body copy.** Body text never sits below 7:1. Rationale: the audience skews 45+ (government officials, senior developers, board members) and reading conditions include glare-heavy Dhaka daylight on mobile. AAA body text is a business decision, not a compliance decision.

**Additional colour-independence checks:**

- Deuteranopia/protanopia: brass and blueprint remain distinguishable by luminance (brass.700 6.61 vs blueprint.700 9.91) and are never the sole differentiator in any component.
- Tritanopia: the brass/warning adjacency is the known risk; mitigated by mandatory icon + label on all warnings and by never co-locating the two.
- Greyscale test: the entire site must remain fully usable printed in monochrome. This is a design-review gate.

---

# SECTION 3 — TYPOGRAPHY SYSTEM

## 3.1 The typographic thesis

Three voices, one document. The pairing is not aesthetic preference — each face carries a specific rhetorical job.

| Voice                                              | Job                                                | Why this class of typeface                                                                                                                                                                                                                                                          |
| -------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Display serif**                                  | Authority, longevity, editorial gravity, the human | Serifs carry institutional memory — statutes, deeds, drawing-set title blocks, university diplomas. A serif signals _this predates the internet and will outlast it_. It is the only class that can make a 47-year-old executive look like an institution rather than a freelancer. |
| **Text sans (neo-grotesque, engineering lineage)** | Precision, neutrality, operational clarity         | Grotesques are the native tongue of technical documentation and Swiss information design. Neutral, unemotional, dimensional. This is the _engineer's_ voice.                                                                                                                        |
| **Technical mono**                                 | Data, measurement, labels, dimensions              | Tabular figures and fixed advance widths reproduce the visual logic of a schedule, a bar bending schedule, a drawing annotation. Mono makes numbers read as _measured_, not as _marketing_.                                                                                         |

**Rejected direction:** single-typeface minimalism (Inter or Helvetica alone). It is safe, it is current, and it makes an executive look like a SaaS product. It also collapses the dual register from §1.2 — with one voice, the philosophy chapters and the project index become indistinguishable. Rejected on strategic grounds.

## 3.2 Tier 1 — recommended licensed families (preferred)

| Role        | Family                              | Why                                                                                                                                                                                                                                                                                                                       |
| ----------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Display** | **GT Sectra Display** (Grilli Type) | Broad-nib calligraphic incision meets contemporary structure. Feels cut, not drawn — a chiselled quality that reads as permanence. Sharp enough to be modern, serious enough for a defence-sector CV. Alternates: **Lyon Display** (Commercial Type) for more literary warmth; **Canela** (Lineto) for more overt luxury. |
| **Text**    | **Söhne** (Klim Type Foundry)       | The most disciplined contemporary neo-grotesque available. Neutral without being cold, with a Buch weight optimised for extended reading. Alternate: **Suisse Int'l** (Swiss Typefaces) for a harder, more Helvetica-adjacent edge.                                                                                       |
| **Mono**    | **Söhne Mono**                      | Family coherence with the text face; tabular figures; annotation-grade at small sizes.                                                                                                                                                                                                                                    |

Estimated licensing: approximately USD 600–1,400 for web licences across three families at this traffic tier. **Recommendation: fund it.** Typography is the single highest-leverage spend on an executive site — it is the one design asset a visitor reads for the entire session.

## 3.3 Tier 2 — open-source production stack (fully specified fallback)

If licensing is declined, the following is not a compromise stack — it is a complete, defensible system.

| Role        | Family                                          | Why it holds up                                                                                                                                                                                                                                          |
| ----------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Display** | **Newsreader** (Production Type, variable, OFL) | Genuine editorial serif with an optical-size axis. Tightens at display sizes, opens at text sizes. Ships true italics and a display-optimised cut. The strongest free editorial serif available.                                                         |
| **Text**    | **IBM Plex Sans** (variable, OFL)               | Designed as the typeface of an engineering institution. Slightly humanist grotesque — warmer than Helvetica, more disciplined than Inter, and critically **not** the default of every startup. Its provenance genuinely reinforces an engineering brand. |
| **Mono**    | **IBM Plex Mono** (OFL)                         | Same skeleton as the text face. Tabular by design. Perfect annotation voice.                                                                                                                                                                             |

**Chosen for this project: Tier 2, with Tier 1 as a phase-2 brand upgrade path.** Rationale — Plex Sans + Plex Mono share metrics and give a coherent technical register at zero cost and zero licence risk; Newsreader supplies the editorial gravity. The system is specified so that swapping in GT Sectra/Söhne later changes tokens, not layouts.

## 3.4 Fallback stacks and loading

```
Display : Newsreader → Georgia → 'Times New Roman' → serif
Text    : "IBM Plex Sans" → 'Helvetica Neue' → Arial → system-ui → sans-serif
Mono    : "IBM Plex Mono" → 'SF Mono' → Menlo → Consolas → monospace
Bangla  : "Noto Serif Bengali" (display) / "Hind Siliguri" (text) → sans-serif
```

_(Stack order only — not implementation.)_

Loading discipline:

- Variable fonts, subset to Latin + Latin-Ext + Bengali as required, WOFF2 only.
- Self-hosted. No third-party font CDN — a privacy requirement (§9.10) and a performance one.
- `font-display: swap` with **metric-matched fallbacks** so the swap produces near-zero layout shift. Target CLS < 0.02.
- Preload exactly two files: Display 400 and Text 400. Nothing else is preloaded.
- Total font payload budget: **≤ 180 KB**.

## 3.5 The type scale

Fluid between a 390px and a 1440px viewport. Ratio ≈1.28 at display sizes, ≈1.2 at text sizes — a tight scale, because wide jumps read as promotional.

| Token          | Face / weight      | Min (390px) | Max (1440px) | Line-height | Tracking | Use                                    |
| -------------- | ------------------ | ----------- | ------------ | ----------- | -------- | -------------------------------------- |
| `display.hero` | Display 400        | 44px        | 104px        | 1.02        | −0.022em | Homepage hero name only. One per site. |
| `display.1`    | Display 400        | 36px        | 72px         | 1.06        | −0.018em | Chapter openers                        |
| `display.2`    | Display 400        | 30px        | 52px         | 1.10        | −0.014em | Major section titles                   |
| `display.3`    | Display 400        | 26px        | 38px         | 1.16        | −0.010em | Sub-sections, pull statements          |
| `heading.4`    | Text 600           | 20px        | 24px         | 1.28        | −0.004em | Card titles, subsection heads          |
| `heading.5`    | Text 600           | 17px        | 19px         | 1.35        | 0        | Dense list headings                    |
| `eyebrow`      | Mono 500           | 11px        | 12px         | 1.20        | +0.14em  | ALL-CAPS section labels, metadata keys |
| `body.lead`    | Text 400           | 19px        | 22px         | 1.55        | −0.002em | Intro paragraph, one per section       |
| `body.large`   | Text 400           | 17px        | 19px         | 1.62        | 0        | Editorial long-form (The View)         |
| `body.base`    | Text 400           | 16px        | 17px         | 1.65        | 0        | Default body                           |
| `body.small`   | Text 400           | 14px        | 15px         | 1.55        | +0.002em | Dense metadata, table cells            |
| `caption`      | Text 400           | 13px        | 13px         | 1.45        | +0.004em | Image captions, footnotes              |
| `quote`        | Display 400 italic | 22px        | 34px         | 1.34        | −0.008em | Pull quotes                            |
| `figure.xl`    | Mono 500 tabular   | 40px        | 76px         | 1.00        | −0.02em  | Headline statistics                    |
| `figure.l`     | Mono 500 tabular   | 28px        | 40px         | 1.05        | −0.015em | Secondary statistics                   |
| `data`         | Mono 400 tabular   | 14px        | 15px         | 1.50        | 0        | Table figures, dates, dimensions       |

**Minimum body size: 16px. No exceptions, at any breakpoint.** Sub-16px body on an executive site read by 50-year-olds is a failure of respect, not a style choice.

## 3.6 Reading experience and editorial rules

| Rule                               | Specification                                                                                                | Why                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **Measure**                        | 62–72 characters ideal; hard cap **68ch** for `body.large`, 74ch for `body.base`                             | Beyond ~75ch the eye loses the line return. The single most impactful readability rule. |
| **Pull-quote measure**             | 34–46ch                                                                                                      | Short measure forces the slower, weightier reading cadence a quote needs.               |
| **Paragraph spacing**              | 0.85em space between paragraphs; **no first-line indent**                                                    | Screen convention. Indents belong to print.                                             |
| **Orphans / widows**               | No single-word last lines in headings. Non-breaking space before the final word of every `display.*` string. | A widowed word in a 72px headline is the most visible typographic error on a page.      |
| **Hanging punctuation**            | Opening quotes and bullets hang outside the measure                                                          | Keeps the left edge optically straight — a fair-face alignment concern.                 |
| **Optical alignment**              | Display type that begins with `T V W A O Q C` receives −0.01 to −0.02em left compensation                    | Metric alignment is not optical alignment. At 104px the difference is visible.          |
| **Numerals**                       | **Tabular** in all tables, statistics, timelines and dates. **Proportional oldstyle** in running prose.      | Tabular figures align in columns; oldstyle figures sit correctly in a line of text.     |
| **Ligatures**                      | Standard on; discretionary off                                                                               | Discretionary ligatures read as fashion.                                                |
| **Emphasis**                       | Italic for titles and stress. **Never underline for emphasis** — underline means link, exclusively.          |                                                                                         |
| **Hyphenation**                    | Off for display. On for justified text — and text is never justified.                                        | Justified text on the web produces rivers. Ragged-right always.                         |
| **Vertical alignment of eyebrows** | Eyebrow baseline sits on the grid line; associated heading cap-height aligns to the next 8px line            | Baseline discipline is how the "fair face" claim is proved.                             |
| **All-caps**                       | Mono eyebrows only, always with +0.14em tracking                                                             | Untracked caps are illegible; caps in the serif look like an award certificate.         |

## 3.7 Bangla script strategy

The client works in Bengali and English. This is a design requirement, not a future nice-to-have.

- **Reserve the architecture now**, even if launch is English-only. Retrofitting a second script into a finished type system is expensive and always looks bolted on.
- Bangla has a **higher x-height-equivalent and deeper descenders** than Latin. Any line-height set for Latin will clip Bangla conjuncts. Therefore: Bangla line-heights carry a **+0.12 additive** over the Latin token (e.g. `body.base` 1.65 → 1.77).
- Bangla renders optically larger at the same point size. Bangla text steps **down one size token** to achieve visual parity.
- Bangla does not use letter-case. The `eyebrow` token is **Latin-only**; Bangla eyebrows use a size + weight + brass-rule treatment instead of caps.
- Recommended pairing: **Noto Serif Bengali** (display, pairs with Newsreader's editorial register) + **Hind Siliguri** (text, pairs with Plex Sans).
- Proper nouns must be transliterated consistently and audited by the client: _Chattogram/Chittagong_, _Bagura/Bogra_, _Jashore/Jessore_, _Barishal/Barisal_, _Kolapara/Kalapara_. The resume itself uses both spellings of several. **One spelling per place, site-wide** — inconsistency here undermines the precision claim more than any visual flaw.

---

# SECTION 4 — GRID, SPACING & LAYOUT SYSTEM

## 4.1 Spacing scale

Base unit **8px**, with a 4px micro-unit for optical corrections only. Named, not arbitrary.

| Token      | px  | Use                                     |
| ---------- | --- | --------------------------------------- |
| `space.05` | 4   | Icon-to-label, optical nudges only      |
| `space.1`  | 8   | Inline gaps, tight stacks               |
| `space.2`  | 16  | Default component internal gap          |
| `space.3`  | 24  | Card padding (mobile), list separation  |
| `space.4`  | 32  | Card padding (desktop), heading-to-body |
| `space.5`  | 40  | Sub-block separation                    |
| `space.6`  | 48  | Component group separation              |
| `space.8`  | 64  | Minor section padding                   |
| `space.10` | 80  | Section padding (mobile)                |
| `space.12` | 96  | Section padding (tablet)                |
| `space.16` | 128 | Section padding (desktop)               |
| `space.20` | 160 | Chapter separation                      |
| `space.24` | 192 | Chapter opener breathing room           |
| `space.32` | 256 | The View register — editorial silence   |

**Rule:** vertical space between two elements always exceeds the space _within_ either element. Proximity is the primary grouping mechanism; borders are the secondary one. Get this wrong and no amount of colour work will make the page feel considered.

## 4.2 Breakpoints

| Name  | Range     | Grid   | Gutter | Margin  | Container max |
| ----- | --------- | ------ | ------ | ------- | ------------- |
| `xs`  | 320–389   | 4 col  | 16     | 20      | fluid         |
| `sm`  | 390–767   | 4 col  | 16     | 24      | fluid         |
| `md`  | 768–1023  | 8 col  | 24     | 40      | fluid         |
| `lg`  | 1024–1279 | 12 col | 24     | 56      | 1120          |
| `xl`  | 1280–1439 | 12 col | 32     | 80      | 1240          |
| `2xl` | 1440–1727 | 12 col | 32     | 96      | 1320          |
| `3xl` | ≥1728     | 12 col | 32     | centred | 1440          |

Design canvases: **390**, **768**, **1440**. Review canvases: **1280** and **1920** (the latter to verify the container does not become a stranded island).

## 4.3 Container system

Four container widths, chosen per content type rather than applied globally.

| Container          | Max width | Content                                                         |
| ------------------ | --------- | --------------------------------------------------------------- |
| `container.full`   | 100vw     | Photographic fields, maps, chapter-opener drawing fields        |
| `container.wide`   | 1320px    | Project grids, timeline, statistics, tables                     |
| `container.text`   | 720px     | All long-form reading (The View) — yields ~66ch at `body.large` |
| `container.narrow` | 560px     | Forms, pull quotes, single-focus content                        |

**Asymmetry is the signature move.** The default editorial layout is **not** centred: `container.text` sits at columns 2–8 of 12, leaving columns 9–12 as a persistent right margin used for eyebrows, dates, footnotes, figure captions and section markers. This produces a _drawing-sheet_ composition — content block with a title-block margin — and it is the layout gesture that will make the site memorable. Centred symmetry is reserved for chapter openers and the contact page, where ceremony is appropriate.

## 4.4 Vertical rhythm

- **Baseline: 8px.** Every block's total height resolves to a multiple of 8. Text uses baseline _alignment_ rather than strict baseline _grid_ — enforcing a hard baseline grid across three typefaces produces awkward gaps for negligible gain. The discipline is applied at the _block_ level, which is where it is visible.
- **Section padding pairs**: mobile 80/80, tablet 96/96, desktop 128/128, chapter 160/192.
- **Optical, not mechanical:** a display heading over a paragraph needs _less_ space than a paragraph over a display heading, because cap-height already creates visual air. Heading→body = `space.4`; body→next heading = `space.8`. Mechanical equal spacing always looks wrong.
- **The rhythm must be perceptible.** Section boundaries are signalled by _at least two_ of: whitespace step, ground-colour change, hairline rule, register switch. One signal alone reads as accidental.

## 4.5 Alignment rules (Law 3, enforced)

1. **One left edge per viewport.** Every left-aligned element in a section shares one grid line. No decorative offsets.
2. **Vertical rules are real.** Where a hairline column divider appears, content on both sides aligns to it exactly.
3. **Optical centring for glyphs.** Icons and arrows inside buttons are optically centred, not metrically centred.
4. **Images are grid-locked.** Every image edge lands on a column boundary or a full-bleed edge. Never in between.
5. **Numbers align right in tables, left in prose.**
6. **No mixed alignment inside a block.** Centred headings above left-aligned body is forbidden except in the two designated ceremonial contexts.
7. **The grid is visible.** On Ruled fields, columns render at 3% opacity. Precision claimed but not shown is just a claim.

## 4.6 Whitespace strategy

Whitespace is the site's primary luxury signal — and the one most often applied wrongly.

| Zone                       | Density                                            | Rationale                                                                                                                 |
| -------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Hero                       | Maximum air. ≤ 30 words in the viewport.           | Confidence is the ability to say little.                                                                                  |
| Chapter openers            | Extreme. One line of type on a near-empty field.   | Creates the pause that makes the next section feel consequential.                                                         |
| The View (essays)          | Generous. 720px measure inside a 1320px container. | Reading comfort and contemplative pacing.                                                                                 |
| The Record (project index) | **Deliberately dense.**                            | Sparse project lists read as _thin portfolio_. Density here reads as _volume of work_. This is the intentional inversion. |
| Timeline                   | Medium, with variable spacing encoding duration.   | Space carries data.                                                                                                       |
| Statistics                 | High air around low word count.                    | Isolation is what makes a number land.                                                                                    |
| Footer                     | Medium-dense, organised.                           | Utility zone. Air here reads as emptiness, not luxury.                                                                    |

**The failure mode we are designing against:** "premium = empty." A site with three sentences and vast margins does not read as luxurious to a government procurement officer — it reads as _unsubstantiated_. The client's asset is a **large volume of verifiable work**. The luxury is in the _quality of the organisation of density_, not in the absence of content. This is the core layout insight of the project.

## 4.7 Elevation tokens

Shadows are used sparingly — fair-face concrete is matte. Borders do most of the work.

| Token | Light                                             | Dark                                               | Use                         |
| ----- | ------------------------------------------------- | -------------------------------------------------- | --------------------------- |
| `e0`  | none                                              | none                                               | Resting state of everything |
| `e1`  | `0 1px 2px ink.900/4%`, `0 2px 8px ink.900/4%`    | `0 1px 2px #000/24%` + 1px top inner `lime.050/4%` | Hovered card, sticky nav    |
| `e2`  | `0 2px 4px ink.900/5%`, `0 8px 24px ink.900/6%`   | `0 4px 12px #000/32%` + inner top light            | Dropdown, popover           |
| `e3`  | `0 4px 8px ink.900/6%`, `0 24px 56px ink.900/10%` | `0 12px 40px #000/44%` + inner top light           | Modal                       |

Two rules: shadows are always **neutral-hued** (never coloured), and on dark surfaces elevation is expressed **primarily by a 1px top inner light line** plus a lighter surface — shadow alone is invisible on `ink.900`.

---

# SECTION 5 — COMPONENT DESIGN LANGUAGE

## 5.0 Global component grammar

| Property             | Value                                                                                                                                                                                                | Reasoning                                                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Radius**           | `radius.sm` **2px** (buttons, inputs, chips, tags) · `radius.md` **4px** (modals, dropdowns, cards) · `radius.none` **0** (images, section bands, full-bleed, tables) · `radius.full` (avatars only) | Near-square geometry is the whole point. 12px+ radii read friendly-consumer-app; 0px everywhere reads brutalist and cold. 2–4px reads _machined_: an intentional chamfer, not a soft toy. |
| **Border**           | 1px default. `slate.500` (light) / `slate.400` (dark) for interactive; `lime.300` / `ink.600` for decorative                                                                                         | Borders are the joints of the system.                                                                                                                                                     |
| **Rest elevation**   | `e0`                                                                                                                                                                                                 | Nothing floats until touched.                                                                                                                                                             |
| **Icon stroke**      | 1.5px at 24px                                                                                                                                                                                        | See §7.                                                                                                                                                                                   |
| **Min touch target** | **44 × 44px**                                                                                                                                                                                        | WCAG 2.5.8 plus real-world thumb accuracy.                                                                                                                                                |
| **Focus**            | Dual-ring, always, never suppressed                                                                                                                                                                  | §2.4.                                                                                                                                                                                     |
| **Transition**       | 180ms `ease.standard` on colour/border; 240ms on transform                                                                                                                                           | §8.                                                                                                                                                                                       |
| **Disabled**         | 1 signal is not enough: reduced contrast **+** `aria-disabled` **+** cursor change                                                                                                                   |                                                                                                                                                                                           |
| **Text truncation**  | Two-line clamp maximum, with a full value available on focus/hover                                                                                                                                   | Never truncate a project name to one line — the names are the substance.                                                                                                                  |

## 5.1 Buttons

Four variants. Four only. Every additional button variant is a decision the design has failed to make.

| Variant             | Light                                                              | Dark                                                 | Use                                         |
| ------------------- | ------------------------------------------------------------------ | ---------------------------------------------------- | ------------------------------------------- |
| **Primary**         | `brass.700` fill, `lime.050` label (6.61:1), 2px radius, no border | `brass.400` fill, `ink.900` label (7.97:1)           | One per viewport. `Request a consultation`. |
| **Secondary**       | transparent fill, 1px `ink.900` border, `ink.900` label            | transparent, 1px `lime.100` border, `lime.100` label | The default action everywhere else.         |
| **Tertiary / text** | `brass.700` label, underline on hover only                         | `brass.400` label                                    | Inline, low-priority                        |
| **Quiet icon**      | 40×40 hit-expanded to 44, `slate.600` glyph                        | `slate.300` glyph                                    | Nav utilities, close, toggles               |

**Geometry:** height 48px (default) / 40px (compact, secondary contexts only) / 56px (hero primary). Horizontal padding 24px default, 32px hero. Label `body.base` weight 500, tracking +0.01em. Never uppercase.

**States:**

- _Hover_ — Primary: fill darkens 8% (light) / lightens 8% (dark); label unchanged; 180ms. Secondary: border → `brass.500`, label → `brass.700`, background → `brass.500` @ 6%.
- _Active_ — translate Y +1px, transition 90ms. A physical press, not a bounce.
- _Focus-visible_ — dual ring, offset 2px.
- _Loading_ — label is **replaced by** `Sending…` plus a 16px indeterminate arc; width is **locked** to the rest width to prevent layout shift; `aria-busy` set; button disabled.
- _Disabled_ — `lime.200` fill, `slate.400` label, no border, `aria-disabled`.

**Icon rule:** trailing arrow only for forward navigation; leading icon only for utility. The arrow translates +3px on hover — the single most-used micro-interaction in the system, and it must be identical everywhere.

## 5.2 Navigation

**Desktop (≥1024px)**

- Structure: name/monogram left · primary items centre-right · mode toggle + primary CTA right. Height 80px at rest, **64px** when scrolled.
- At rest over the dark hero: transparent ground, `lime.100` labels, no border.
- On scroll: `ink.800` at 88% opacity with 12px backdrop blur, 1px bottom `ink.600` hairline, `e1`. Transition 240ms.
- Items: `body.small` weight 500, +0.02em tracking, sentence case. Gap 32px.
- **Active indicator:** a 1px `brass.500` rule directly beneath the item, inset to the label's optical width. Not a pill, not a background fill — a _drawn_ underline, consistent with the drawing-sheet language.
- Hover: label lifts to full-contrast colour, 1px rule fades in at 40% brass. 180ms.
- Dropdown (for Projects → sectors): `e2` overlay, 4px radius, 8px internal padding, items 40px tall, opens on 90ms delay, closes on 240ms delay to forgive diagonal mouse travel, fully keyboard-operable, `Escape` closes and returns focus.
- **Progress rule:** a 2px `brass.500` scroll-progress line pinned to the header's bottom edge. It is the only permanently animated element on the site, and it is justified — long-form pages need reading-position feedback.

**Mobile (<1024px)**

- 64px bar: monogram left, menu control right (labelled `Menu`, not a bare hamburger — an unlabelled hamburger tests measurably worse with users over 45).
- Full-screen overlay panel, `ink.900`, opens with a 320ms ease-out; items stagger in at 40ms intervals, capped at 7 items.
- Items at `display.3` size — large, thumb-safe, confident.
- Panel contains: primary nav, secondary links, language switch (future), contact block with tappable phone and email. Scroll locked. Focus trapped. `Escape` and swipe-down both close.

**Rules:** maximum **6** primary items (Phase 1 IA yields 6). No mega-menu — it signals corporate bloat, not executive clarity. The nav never hides on scroll-down; executives navigate by nav, and hiding it to "gain screen space" trades utility for a trick.

## 5.3 Hero

Full-viewport-height (`100svh`, not `100vh` — mobile browser chrome makes `vh` unreliable), `ink.900` ground, Drawing field background at 5%.

Composition on a 12-column grid:

- Eyebrow, columns 2–6: `ABU HELAL RASHID REZA` in mono caps — the _name_ as the technical label.
- `display.hero`, columns 2–9: the positioning statement. Not the name. Something factual and unadorned, e.g. _"Seventeen years delivering the buildings the country runs on."_ **Copy to be finalised with client; this is a placeholder.**
- `body.lead`, columns 2–7: two lines of substantive support — sectors, scale, client classes.
- Actions, columns 2–5: Primary `View selected work` + Secondary `Download profile`.
- Right margin, columns 10–12: a vertical mono data stack — `17 YRS · 30+ PROJECTS · 11 DISTRICTS · 5 EXECUTIVE ROLES` — set as dimension-line annotations against a hairline.
- Bottom-left: a 1px vertical `brass.500` rule, 64px, with `Scroll` in mono beneath. Static. Not bouncing.

**With portrait photography (preferred):** the portrait occupies columns 8–12, full-bleed to the right and bottom edges, desaturated to 15% chroma, with a left-to-right scrim from `ink.900` 100% → 0% across columns 7–9 so type never crosses unscrimmed image. **Without photography (launch state):** columns 8–12 carry the Drawing field at 8% with a single large section-marker glyph. The hero is complete either way — this is the no-asset resilience requirement in practice.

**Reveal:** see §8.3. Text is present in the DOM and visible to crawlers and screen readers at first paint regardless of animation state.

## 5.4 Cards

Three card types, one grammar.

**A · Project card** (used in the project index)

- Structure: image or drawing-field placeholder at 3:2 · eyebrow (sector + client) · `heading.4` project name · 2-line mono data row (location · scale · year) · optional 1-line description.
- Padding 24px mobile / 32px desktop. Radius 4px. 1px `lime.300` / `ink.600` border. `e0`.
- Hover (pointer devices only): border → `slate.500` / `slate.400`; `e1`; image scales 1.03 over 480ms `ease.out`; project name gains a 1px brass underline; **the card does not lift or tilt.** Executive restraint — no 3D transforms, no shine sweeps.
- Focus-visible: dual ring on the whole card. Entire card is one link — no nested interactive elements competing for focus.
- **No-image state:** the media area becomes a `lime.200` / `ink.900` field carrying the sector's line-icon at 32px, centred, `slate.400`, plus a hairline border. It reads as a _specification sheet_, not as a broken image. This is a designed state, not a fallback.

**B · Statement card** (used in The View, and for principles)

- No image ever. `lime.100` / `ink.800` ground. Left 2px `brass.500` edge rule. 40px padding. `display.3` statement + `body.base` elaboration.
- No hover state unless linked. Static cards must not appear interactive.

**C · Credential card** (memberships, education, certification)

- Compact, 3-across desktop. Mono eyebrow (year) · `heading.5` credential · `body.small` institution. 1px border, no image, no hover unless linked.

## 5.5 Project showcase (the primary Record component)

Three coordinated views over one dataset. **The default view is the Index, not the Grid** — because the client's advantage is _volume and range_, and a text index communicates 30+ projects instantly where an image grid communicates six.

**View 1 · Index (default)**
A dense, sortable table-like list. Columns: Year · Project · Client · Location · Type · Scale. `body.small` for text, `data` mono tabular for figures. 56px rows, 1px `lime.300` row separators, `lime.100` zebra on even rows. Row hover: `lime.100` → `lime.050` inversion plus a 2px `brass.500` left edge that draws in from 0 over 180ms. Entire row is the link. Sticky header on scroll. On mobile, each row reflows to a stacked two-line card — never a horizontally scrolling table.

**View 2 · Grid**
2-up (mobile 1-up, tablet 2-up, desktop 3-up) project cards. For when photography exists. Consistent 3:2 crop, no masonry — masonry breaks the alignment law and reads as a hobby portfolio.

**View 3 · Map**
Bangladesh outline, single-weight 1px `slate.500` stroke, no fill, no terrain, no satellite tiles. Project locations as 8px brass circles; clusters as brass circles with tabular mono counts. Click a district → filters the index. Justified by the genuine national footprint across 11+ districts; would be indefensible for a Dhaka-only practitioner.

**Filtering:** sector (Defence · Government · Commercial · Residential · Industrial · Institutional · Social Infrastructure) · client · district · decade. Filters are 2px-radius chips: rest transparent with 1px `slate.500`; active `blueprint.600` 1px border + 8% fill + check glyph. Active filters always shown as a removable summary row, with the result count in mono. Filter state lives in the URL so a procurement officer can send a colleague a link to _defence projects only_.

**Project detail page**
Editorial, not gallery. Order: hero (title + client + year + location, on ink ground) → key facts table (mono, tabular) → _The Brief_ → _The Constraint_ → _The Delivery_ → image sequence with real captions → related projects. **The Constraint section is the differentiator:** anyone can list buildings; describing the specific difficulty — an occupied cantonment, a monsoon window, a vertical extension over a live hospital — is what proves competence. **All narrative copy requires client interview; not available in the provided documents.**

**Sensitivity gate:** defence and government projects require a per-project publication-permission field. Where imagery is restricted, the project still appears with full text and a drawing-field placeholder, plus the honest caption `Imagery restricted by client agreement.` That caption _increases_ credibility with sovereign clients rather than reducing it.

## 5.6 Timeline (the highest-value component)

Vertical, left-anchored, 17 years, and it must be _felt_ rather than read.

- **A single continuous 1px vertical rule** in `slate.500` / `slate.400` runs the full component height at column 2's right edge. The rule is the spine of the career.
- **Tenure is encoded as length.** Each role's block height is proportional to its duration, with a 160px floor. AWR Developments (8 years) therefore renders as visibly the longest block on the page — roughly 2.7× the Rangs block. **The strongest fact in the résumé becomes the strongest visual fact on the page.** No copywriting required to make the point.
- **Node:** a 9px `brass.500` filled circle on the spine, with a 2px ground-coloured ring so it reads as punched through the line rather than sitting on it. The current role's node carries a 20px brass ring at 24% opacity.
- **Left gutter (col 1):** year range in mono tabular, top-aligned to the node.
- **Right content (cols 3–8):** company at `heading.4`; title at `body.base` weight 500 in `slate.600`; **dual concurrent titles stack with a hairline between them** (this exists specifically to handle the Edison GM + Project Director situation cleanly); then 2–4 achievement lines; then a mono `Key projects` row linking into the filtered index.
- **Scroll behaviour:** the spine draws downward, tracking scroll progress, in `brass.500` over the base `slate.500` rule. Nodes fill as the line passes them. This is a _progress_ animation tied to real scroll position, not a decorative loop — the one place where scroll-linked motion is fully earned.
- **Mobile:** spine shifts to a 20px left inset; content occupies the remaining width; year moves above the company name; proportional heights are retained but the floor drops to 120px.
- **Reduced motion:** the spine renders complete and static; nodes are pre-filled. No functional loss.

## 5.7 Statistics

- Layout: 4-across desktop, 2×2 tablet, 2×2 mobile (not 1-across — a single column of big numbers scrolls forever and loses the comparative effect).
- Each: `figure.xl` mono tabular value · 1px 40px `brass.500` rule beneath · `eyebrow` label · optional `caption` qualifier.
- Separated by 1px vertical hairlines on desktop; hairlines drop on mobile in favour of spacing.
- **Count-up:** 900ms, `ease.out`, triggered at 40% viewport entry, **once per session**. Never loops. Tabular figures prevent width jitter during the count.
- **Honesty rules, enforced at design-review:** (1) every figure must trace to a resume line or a client-verified source; (2) approximations are marked (`30+`, not `31`); (3) no percentage may be shown without its denominator; (4) **no invented precision** — `99.2% on-time delivery` is forbidden unless the client supplies audited data. Launch set: `17` years · `5` executive roles · `30+` projects delivered · `11` districts. All four are resume-supported.
- `prefers-reduced-motion`: final values render immediately.

## 5.8 Forms

Single column. Always. Two-column forms increase completion errors and read as bureaucratic.

- Labels: **always visible, above the field.** `body.small` weight 500. Never placeholder-as-label — it fails memory, accessibility and zoom.
- Field: 52px tall, 16px horizontal padding, `lime.200` / `ink.900` inset ground, 1px `slate.500` / `slate.400` border, 2px radius, `body.base` text.
- Focus: border → `blueprint.800` / `blueprint.400`, dual focus ring, 180ms. Ground unchanged (changing both is visual noise).
- Helper text below field in `caption`, `slate.500` / `slate.400`.
- Error: 1px `error.700` border, error text below with a 16px alert glyph, `role="alert"`, field bound via `aria-describedby`. **No shake animation** — it is infantilising in an executive context.
- Validation timing: on blur, never on keystroke. Re-validate on input only _after_ an error has been shown.
- Required fields marked with the word `Required` in mono caps, not an asterisk. Asterisks are a convention that assumes a legend the user never reads.
- Optional fields explicitly marked `Optional` — this measurably reduces abandonment more than marking required fields.
- Submit: full-width on mobile, auto-width right-aligned on desktop, primary variant, with loading state per §5.1.
- Success: the form is **replaced in place** by a confirmation block — success glyph, `display.3` acknowledgement, expected response window, and a secondary action. Never a toast; a toast for a submitted enquiry feels dismissive.
- **Enquiry form fields (final):** Name · Organisation · Role · Email · Phone (optional) · Enquiry type (select: Consulting · Project delivery · Speaking · Media · Other) · Message · consent checkbox with a plain-language privacy line. **Seven fields. No more.**

## 5.9 Tables

The site is data-rich; tables are first-class, not an afterthought.

- Header: `eyebrow` mono caps, `slate.600` / `slate.300`, 2px bottom `slate.500` border, sticky on scroll within `container.wide`.
- Cells: `body.small`, 16px vertical / 20px horizontal padding, 1px `lime.300` / `ink.600` bottom hairline.
- Zebra: even rows `lime.100` / `ink.800`. Subtle, but essential across wide rows.
- Numeric columns: right-aligned, mono tabular. Text columns: left-aligned. Never centre a data column.
- Row hover: ground inversion + 2px brass left edge.
- Sortable headers: full buttons with an arrow glyph and `aria-sort`. Sort state must be announced.
- **Mobile:** tables reflow to stacked definition-list cards with the label above each value. Horizontal scroll is permitted **only** for genuinely matrix-shaped data, and then with a persistent scroll affordance plus an initial 8px scroll hint, and always with a `<caption>` describing the table.
- Every table carries a real caption. Screen-reader users navigate by caption.

## 5.10 Quotes and testimonials

**Pull quote (from his own writing/philosophy):** no quotation-mark ornament. Instead: a 2px `brass.500` left rule, `quote` token in display italic, 34–46ch measure, `container.narrow` offset to columns 3–8, `space.12` above and below. Attribution below in `eyebrow` mono. The restraint _is_ the sophistication — a 120px decorative glyph reads as a template.

**Testimonial:** structurally identical, plus attribution block — name, title, organisation, and optional 48px avatar (`radius.full`). Displayed 1-up or 2-up, never in a carousel (see §5.15).

> **Governance, and this is a hard gate:** the two individuals named on the résumé are **private referees, not testimonial sources.** Publishing their names, titles or contact details as endorsements without explicit written consent would be an ethical and privacy breach, and would expose personal phone numbers and an email address. The testimonial component ships **hidden** until the client supplies written, quotable, attributed endorsements. Until then, the section does not exist on the site — an empty "Testimonials" heading is worse than no section.

## 5.11 Gallery / lightbox

- Grid: consistent 3:2 or 4:5 crops, 3-up desktop, 8px gutters (tight — a contact sheet, not scattered polaroids).
- Lightbox: `ink.900` @ 94% scrim, image centred at max 92vw/88vh, caption below in `caption`, counter in mono (`04 / 17`), close top-right at 44×44.
- Keyboard: `←` `→` navigate, `Escape` closes, focus trapped, focus returns to the originating thumbnail on close.
- Transitions: 240ms cross-fade only. No zoom-from-thumbnail — it is a flourish that costs performance and adds nothing.
- Every image requires a real caption. `Project photo 1` is not a caption. Captions carry project, location, phase and year. Alt text is authored separately from the caption and describes the image, not the file.

## 5.12 Footer

`ink.900` ground in both modes — the footer is the one element that stays dark always, anchoring the page like a foundation.

Four-column desktop / stacked mobile:

1. Name, one-line positioning statement, monogram.
2. Navigation (primary IA).
3. Contact — email, phone, city. **Professional address only.** A residential address must not be published; flagged to client.
4. Professional presence — LinkedIn, memberships (PMI · IEB · LFB), profile PDF download.

Bottom bar: 1px `ink.600` top hairline · copyright with dynamic year · Privacy · Terms · a mono `Last updated` stamp. The updated stamp signals an actively maintained presence, which matters for credibility.

Type: `body.small` / `caption`. Links `slate.300`, hover `lime.050` + brass underline.

## 5.13 Search

Justified once the project count exceeds ~25 and a blog exists — both true here.

- Trigger: icon in nav; `Cmd/Ctrl + K`; `/`.
- Overlay: `container.narrow`, top-offset 15vh, `e3`, `ink.900` @ 56% scrim + blur.
- Input: 56px, no border, 2px bottom `brass.500` rule, `display.3` sized text — searching feels significant.
- Results grouped by type (Projects · Writing · Pages) with mono group labels; keyboard-navigable with a visible highlight; `↵` opens; `Escape` closes and restores focus.
- Empty state: `No results for "x".` plus 3–4 suggested entry points. Never a cartoon.
- Debounce 180ms. Results announced via a polite live region.

## 5.14 Modals, accordions, tabs

**Modal** — `container.narrow` or 640px, 4px radius, `e3`, `ink.900`/56% + 8px blur scrim. Header with `display.3` title + 44px close. Focus trapped, focus returns on close, `Escape` closes, background scroll locked, `aria-modal` + labelled by the title. Enter: 240ms opacity + 8px Y rise. Exit: 180ms opacity only. **Used only for: image lightbox, video, and the enquiry form on mobile.** Never for content that deserves a URL.

**Accordion** — full-width row, 64px min height, `heading.5` label left, 20px `+`/`−` glyph right (glyph rotates 90° over 240ms; **not** a chevron flip — the plus/minus is unambiguous). 1px separators. Content 24px padding, height-animated 240ms `ease.standard`, with a simultaneous content opacity fade so the reveal doesn't feel mechanical. Multiple panels may be open. `aria-expanded` on the trigger. **Never used to hide primary content for SEO or convenience** — accordions are for genuinely secondary detail (technical specifications, FAQ).

**Tabs** — mono caps labels, 44px min height, 32px gap, 2px `brass.500` bottom indicator that slides 240ms `ease.standard` between tabs. Inactive `slate.500`/`slate.400`, active full-contrast. Arrow-key navigation per ARIA tabs pattern, `aria-selected`, panels `aria-labelledby`. Tab state reflected in the URL hash so a specific view is linkable. Maximum 4 tabs; beyond that use a filter chip row instead.

## 5.15 Carousels — a deliberate near-prohibition

**Carousels are prohibited for primary content.** Auto-advancing carousels have well-documented failures: near-zero engagement beyond slide one, motion-sensitivity harm, keyboard traps, and hidden content that search engines discount. On an executive credibility site, hiding evidence behind a rotating panel is strategically backwards.

**Two permitted exceptions:**

1. **Project image sequence** on a detail page — a manually advanced, keyboard-operable, non-auto-playing horizontal sequence with visible position indicators (`03 / 09` in mono) and native scroll-snap on touch.
2. **Client wordmark row** — a static wrapping grid on desktop; on mobile only, a slow (48s), pause-on-hover, pause-on-focus, `prefers-reduced-motion`-halted marquee. Even here, a static wrapping grid is the preferred solution and should be the design's first attempt.

## 5.16 System states

**Loading**

- Page: no spinner. A 2px `brass.500` determinate-feel progress line at the very top of the viewport. Server-rendered content should make even this rare.
- Content blocks: skeletons that match the final layout's _exact_ dimensions — 1px-bordered `lime.200`/`ink.800` blocks with a 1.6s shimmer at 4% opacity. Skeletons must never cause layout shift when replaced; a skeleton whose height differs from the real content is worse than a spinner.
- Images: dominant-colour placeholder → progressive fade-in over 320ms. Explicit width/height always reserved.
- Inline: 16px indeterminate arc, 1.5px stroke, `brass.500`, 900ms rotation, `ease.linear`.
- `prefers-reduced-motion`: shimmer becomes a static tint; the arc becomes a pulsing opacity, not a rotation.

**Empty**

- Structure: 24px line icon (`slate.400`) · `heading.5` factual statement · `body.small` explanation · one action.
- Voice: `No projects match these filters.` / `Reset filters`. Or: `Project photography is being catalogued.` Factual, adult, no apology, no illustration, no emoji.

**Error**

- Inline field: per §5.8.
- Section-level: `lime.200`/`ink.800` block, 1px `error.700`/`error.400` left rule 2px, alert glyph, plain-language message, retry action. Never a raw error code without a human sentence.
- **404:** treated as a designed page, not an accident. `display.1` `This page doesn't exist.` · one line of explanation · four real destinations (Work · Timeline · Writing · Contact) · a search field. Uses the Drawing field background. This page will be seen by people arriving from stale links and old PDFs; it must look intentional.
- **500:** minimal, static, no dependency on the design system's JavaScript, with a direct mailto fallback so a serious enquiry is never lost to an outage.

**Success**

- Inline: `success.700`/`success.400` check glyph + statement. 240ms fade-in.
- Form: in-place replacement per §5.8.
- **No toasts anywhere on this site.** Toasts are ephemeral and dismissive; every confirmation here concerns a real professional interaction and deserves persistent, in-place acknowledgement.

## 5.17 Additional components

**Client wordmark row** — all marks rendered in a single ink/limestone monochrome at consistent optical weight, height-normalised by _optical_ area rather than by pixel height (a wide wordmark and a tall crest at the same pixel height look wildly different in weight). 1px hairline separators. Full colour on hover is **not** used — mixed-provenance colour logos destroy the composition, and defence insignia in particular should not be recoloured or hover-animated. **Usage rights must be confirmed per client organisation** — displaying the Bangladesh Army or Navy insignia may require permission. Flagged in §13.

**Fact strip** — a horizontal mono row directly under section titles carrying 3–5 key-value pairs separated by `·`. This is the single most reusable pattern in the system: it works for projects, roles, credentials and articles, and it is where the drawing-annotation voice lives.

**Section marker** — a mono chapter number and title in the right margin (columns 10–12), aligned to the section's first baseline, e.g. `§ 03 — SELECTED WORK`. Recurs site-wide. This is the drawing-sheet title block, and it is the strongest cheap signal of the fair-face concept.

**Downloadable profile** — a designed PDF sharing this exact type and colour system. Procurement processes in this sector run on documents; a beautiful site and a Word-template CV would break the brand at the most decisive moment. Treated as a first-class deliverable, not an export.

---

# SECTION 6 — PHOTOGRAPHY DIRECTION

**Status: no photographic assets are available in the provided documents.** This section is therefore both a _commissioning brief_ and a _treatment specification_.

## 6.1 The photographic thesis

Three subjects only, in strict priority: **the man**, **the work**, **the process**. No lifestyle imagery, no handshakes, no boardroom stock, no hard-hat-pointing-at-clipboard clichés. Every frame must be a photograph _of his actual life_. One stock image will invalidate Law 2, and a sophisticated visitor detects stock instantly.

## 6.2 Portrait direction (highest-priority commission)

Four frames, one session, one photographer, one lighting logic.

| Frame                    | Purpose                   | Direction                                                                                                                                                                                                |
| ------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P1 · The Authority**   | Hero, profile PDF         | Three-quarter body, eye-level, camera slightly below eye-line for gravity. Direct gaze. Neutral expression — composed, not smiling, not stern. Hands relaxed and visible (hidden hands read as guarded). |
| **P2 · The Engineer**    | Timeline, About           | On a real site. Environmental context legible but defocused. Not looking at camera; engaged with something real — a drawing, a slab edge, a conversation. Documentary, not posed.                        |
| **P3 · The Executive**   | Contact, speaking         | Tight head-and-shoulders, 85–105mm equivalent, shallow depth. Warmer, more approachable. This is the frame that makes people willing to email him.                                                       |
| **P4 · The Environment** | Full-bleed chapter opener | Wide frame, subject small within architecture. Establishes scale and context. Subject may be back-turned or in silhouette.                                                                               |

**Wardrobe:** dark navy or charcoal, no black (black loses all form on a dark ground). No visible logos. Minimal jewellery. Site frames require correct, clean PPE — a genuine hard hat and hi-vis, worn properly. A senior figure in improper PPE is a credibility failure with exactly the audience that matters most.

**Lighting:** single large soft key at 35–45° with a 1:3 to 1:4 fill ratio — directional and sculpted, not flat beauty light. Subtle hair separation on dark grounds. **No ring light** (the catchlight is unmistakable and reads consumer). **No hard flash.** Golden-hour daylight for exteriors; window light plus one bounce for interiors.

**Backgrounds:** in strict preference order — (1) real architecture he delivered, (2) concrete, steel or glass with visible structure, (3) a deep neutral seamless. Never a bookshelf, a flag, a potted plant, or a corporate logo wall.

## 6.3 Construction, architecture and drone photography

| Category                       | Direction                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Architecture (completed)**   | Two-point perspective with **verticals corrected in every frame** — converging verticals are the single clearest marker of amateur architectural photography. Tilt-shift or careful perspective correction is mandatory. Golden hour or blue hour with interior lights on. Include enough context to read the building's relationship to its site. |
| **Construction (in progress)** | Structure as subject: formwork geometry, rebar cages, slab edges, scaffold rhythm. Repetition and grid are the aesthetic — they visually echo the site's own column grid. **Fair-face surfaces photographed as texture, in raking light**, are the single most on-brand image type available.                                                      |
| **Drone / aerial**             | Two altitudes only: mid-height 45° obliques showing the building in its urban context, and true top-down orthographic plan views. **The plan views are the most valuable images available for this brand** — they read as drawings made real, and they crop perfectly into full-bleed bands. Avoid mid-range 20–30° "real-estate-listing" angles.  |
| **Process / human**            | Real coordination moments — site meetings, drawing review, hand gestures over plans. Faces of team members require consent. Never staged.                                                                                                                                                                                                          |
| **Detail / material**          | Concrete texture, tie-hole patterns, joint lines, brass fittings, steel connections. These provide the site's abstract full-bleed textures and are the cheapest high-value images to obtain.                                                                                                                                                       |

## 6.4 Editing and treatment

A single, non-negotiable grade so that images from many sources read as one body of work:

- **Desaturate to 40–60% of original chroma.** Muted, material, non-promotional. This alone unifies mismatched source imagery more than any other operation.
- **Warm-neutral white balance**, biased 100–200K warm to sit with `lime.050`. Never a teal-and-orange cinematic grade — it dates instantly to the 2010s.
- **Lifted blacks** (never crushed to 0) and **held highlights** (never clipped). Detail in both ends reads as competence.
- **No HDR, no clarity/structure sliders past subtle, no vignette, no lens flare, no bloom.**
- **Grain: 2–3% monochromatic.** Prevents the plastic digital look on large full-bleed images and helps flatten sensor mismatches across sources.
- **Sharpening: output-appropriate only.** Over-sharpened architecture looks cheap.
- **Consistent contrast curve** across the entire library. This is the actual mechanism by which fifteen photographers' work becomes one brand.

## 6.5 Cropping, hierarchy and specification

| Ratio | Use                                               |
| ----- | ------------------------------------------------- |
| 3:2   | Default project card and inline image             |
| 4:5   | Portrait frames, mobile-first vertical placements |
| 16:9  | Video posters, wide inline                        |
| 2:1   | Full-bleed section bands                          |
| 1:1   | Avatars, detail textures, contact-sheet grids     |
| 21:9  | Full-bleed chapter openers, desktop only          |

**Hierarchy:** Tier 1 — hero portrait and one signature building (full-bleed, maximum size). Tier 2 — project detail leads (2:1). Tier 3 — project card thumbnails (3:2). Tier 4 — process and detail textures (any ratio, used small or as background).

**Delivery specification:** AVIF primary with WebP fallback · `srcset` at 480/768/1024/1440/1920/2560 · quality 72–80 (visually lossless at these sizes) · art-directed crops for mobile rather than automatic centre-cropping (an automatic centre crop will decapitate a portrait) · **explicit width and height on every image** · lazy-load everything below the fold, eager-load and preload the hero only · **target ≤ 220 KB for the largest hero, ≤ 90 KB per card thumbnail.**

**Rights and consent:** every image requires (a) confirmed usage rights, (b) client publication permission for defence and government sites, (c) consent for any identifiable person, and (d) a credit line where contractually required. Maintain an asset register with these four fields per image. Without it, the site carries real legal exposure.

---

# SECTION 7 — ICONOGRAPHY & GRAPHIC LANGUAGE

## 7.1 Icon system

| Property         | Specification                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Style**        | Geometric line. Open forms. No fills, no duotone, no rounded-cartoon shapes.                                                                                                                           |
| **Grid**         | 24px, with a 2px keyline (live area 20px).                                                                                                                                                             |
| **Stroke**       | 1.5px at 24px. Scales to 1.25px at 20px, 2px at 32px, 2.5px at 48px. **Optical weight is held constant across sizes** — this is what separates a system from a collection.                             |
| **Terminals**    | **Butt caps, miter joins.** Not round. Technical drawings use square terminals; rounded caps read friendly-consumer. This single choice does more to make the icon set feel engineered than any other. |
| **Corners**      | 1px radius maximum — echoes the 2px component radius at half scale.                                                                                                                                    |
| **Angles**       | 0°, 45°, 90° only. No arbitrary angles.                                                                                                                                                                |
| **Colour**       | Inherits text colour. `brass.500` only when the icon is the sole accent in a component.                                                                                                                |
| **Count**        | ≤ 40 icons total. A large icon set is a symptom of unclear information architecture.                                                                                                                   |
| **Base library** | A single source, extended in the same grammar — never mixed sets.                                                                                                                                      |

**Required set (grouped):** navigation (arrow-right/left/up-right, chevrons, close, menu, search) · contact (mail, phone, pin, LinkedIn, download, external-link) · sector marks (defence, government, commercial, residential, industrial, institutional, social-infrastructure — each an _abstract structural glyph_, not a literal picture: a parade-ground grid for defence, a stacked-slab section for residential, a portal frame for industrial) · UI (plus, minus, check, alert-triangle, info, filter, sort, calendar, layers, ruler, compass) · media (play, pause, expand, image).

## 7.2 The monogram

A single mark, **AHRR** or **AH**, constructed from the display serif — not a bespoke logotype. Built on a visible 8px construction grid, with letterforms sharing one baseline and one stem width. It appears at 32px in the nav, 24px in the footer, as the favicon (a simplified single-letter variant at 16px), and as an embossed-style element on the profile PDF. It must remain legible at 16px in monochrome. An abstract geometric logo would be wrong — this is a _person_, and his name is the equity.

## 7.3 Illustration policy

**No character illustration. No isometric scenes. No abstract blob shapes. No 3D renders.** All three date rapidly and all three read as startup.

The permitted graphic language is **technical drawing** — and it is used sparingly.

## 7.4 Blueprint and engineering graphic elements

Nine permitted graphic devices. This is a closed list.

| Device                | Form                                                          | Use                                                   |
| --------------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| **Dimension line**    | 1px line, 45° tick terminals, mono numeral at midpoint        | Annotating statistics and hero data stacks            |
| **Section marker**    | Circle bisected by a line, letter inside                      | Chapter openers, section markers                      |
| **North arrow**       | Slim triangle with `N`                                        | Map component only                                    |
| **Hatch fill**        | 45° parallel 1px lines, 6px pitch                             | Background fields at 4–6%, never as a foreground fill |
| **Grid overlay**      | The actual 12-column grid, 1px lines at 3%                    | Ruled fields                                          |
| **Level line**        | 1px horizontal with a level-triangle and mono elevation value | Timeline, storey references                           |
| **Datum / benchmark** | Small filled triangle on a line                               | Timeline nodes, list markers                          |
| **Contour**           | Concentric 1px lines                                          | Reserved for one full-bleed chapter opener only       |
| **Setting-out cross** | Small 45°-rotated cross at grid intersections                 | Ruled fields, at 6%                                   |

**Governing rules:** these are always **1px** regardless of scale (weight consistency is the entire point); always **grid-aligned**; never rotated to arbitrary angles; never used more than **twice per page**; and always at **≤6% opacity** in background use. Overuse converts a sophisticated device into a theme, which is exactly the failure that got the "Blueprint" concept demoted in §1.1.

## 7.5 Maps and diagrams

**Map:** Bangladesh outline, single 1px `slate.500`/`slate.400` stroke, no fill. District boundaries at 30% opacity, shown only on interaction. No terrain, no satellite, no roads, no third-party tile service (a privacy and performance requirement). Project markers as 8px brass circles; clusters as brass circles with mono counts. Fully keyboard-navigable, with the accompanying data table as the accessible equivalent — the map is an _enhancement_, never the only route to the information.

**Diagrams** (for process or methodology content): 1px lines, 2px radius nodes, mono labels, single accent. Two colours maximum. Every diagram requires a text equivalent for screen readers.

---

# SECTION 8 — MOTION DESIGN

## 8.1 Motion philosophy

**Motion exists to explain, orient or acknowledge. Never to entertain.** In this brand, restraint in motion _is_ the expression of seniority. A confident executive presence does not perform.

Five laws:

1. **Nothing moves without cause.** Every animation answers "what does the user learn from this?" If the answer is "it looks nice," it is deleted.
2. **Nothing moves far.** Maximum displacement **24px**. Large travel reads as theatrical.
3. **Nothing moves twice.** Reveals fire once per session. No loops except the nav progress line and loading indicators.
4. **Nothing blocks.** Content is never gated behind an animation. Text is in the DOM, visible to crawlers and screen readers, at first paint.
5. **Everything is optional.** `prefers-reduced-motion` is a fully designed alternate state, not a degradation.

## 8.2 Motion tokens

| Duration         | ms  | Use                                              |
| ---------------- | --- | ------------------------------------------------ |
| `dur.instant`    | 90  | Press/active feedback                            |
| `dur.fast`       | 180 | Colour, border, opacity on hover                 |
| `dur.base`       | 240 | Standard transitions, tab indicators, accordions |
| `dur.slow`       | 320 | Entrances, menu open, modal in                   |
| `dur.slower`     | 480 | Image scale, large reveals                       |
| `dur.deliberate` | 720 | Hero reveal only                                 |

| Easing          | Curve                               | Character                      | Use                                |
| --------------- | ----------------------------------- | ------------------------------ | ---------------------------------- |
| `ease.standard` | `cubic-bezier(0.4, 0, 0.2, 1)`      | Balanced                       | Most transitions                   |
| `ease.out`      | `cubic-bezier(0.16, 1, 0.3, 1)`     | Decisive arrival, no overshoot | Entrances, reveals                 |
| `ease.in`       | `cubic-bezier(0.4, 0, 1, 1)`        | Accelerating departure         | Exits                              |
| `ease.precise`  | `cubic-bezier(0.22, 0.61, 0.36, 1)` | Mechanical, controlled         | Timeline spine, progress, count-up |
| `ease.linear`   | `linear`                            | Constant                       | Spinners, marquee only             |

**No spring or bounce easing anywhere.** Overshoot is playful; playful is not the brief.

Stagger: 60ms between siblings, **capped at 5 items** (beyond five, the last item's delay becomes a perceptible wait). Distance tokens: 8px (micro), 16px (standard), 24px (maximum).

## 8.3 Specified animations

| #   | Animation                 | Specification                                                                                                                                                                                                          | Purpose                                                                                                                                                  |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Hero reveal**           | On load, 120ms delay. Eyebrow → headline → lead → actions → data stack, staggered 80ms. Each: opacity 0→1 with Y +16px→0, `dur.deliberate`, `ease.out`. Background drawing field fades 0→5% over 1200ms. Total ≤ 1.1s. | Establishes composure and hierarchy in the first second.                                                                                                 |
| 2   | **Section reveal**        | Triggered at 15% viewport entry, once. Opacity 0→1, Y +16px→0, `dur.slow`, `ease.out`. Children stagger 60ms.                                                                                                          | Directs attention as the user descends.                                                                                                                  |
| 3   | **Timeline spine draw**   | Scroll-linked. The brass rule's height maps to the section's scroll progress; nodes scale 0.6→1 and fill as the line reaches them. `ease.precise`.                                                                     | Genuine progress feedback — the one fully earned scroll-linked effect.                                                                                   |
| 4   | **Statistic count-up**    | 900ms, `ease.precise`, at 40% entry, once. Tabular figures prevent width jitter.                                                                                                                                       | Makes scale felt rather than read.                                                                                                                       |
| 5   | **Project card hover**    | Image scale 1→1.03 `dur.slower` `ease.out`; border colour `dur.fast`; title underline draws left→right `dur.base`.                                                                                                     | Affordance. Card does not lift or tilt.                                                                                                                  |
| 6   | **Arrow translate**       | +3px X on hover, `dur.fast`, `ease.out`.                                                                                                                                                                               | The system's signature micro-interaction. Identical everywhere.                                                                                          |
| 7   | **Nav scroll transition** | Height 80→64px, ground transparent→`ink.800`/88% + blur, hairline fades in. `dur.base`, `ease.standard`.                                                                                                               | Orientation: signals "you have left the top."                                                                                                            |
| 8   | **Nav progress line**     | 2px brass line, width = scroll progress, `ease.linear`, no transition delay.                                                                                                                                           | Reading-position feedback on long pages.                                                                                                                 |
| 9   | **Mobile menu**           | Panel Y −100%→0, `dur.slow`, `ease.out`; items stagger 40ms with opacity + 8px Y. Exit: 180ms, opacity only, no stagger.                                                                                               | Fast exit, considered entrance — exits should always be quicker than entrances.                                                                          |
| 10  | **Parallax**              | **Maximum 8% differential**, applied only to full-bleed photographic bands, and only on pointer devices at ≥1024px. Disabled entirely on touch and under reduced-motion.                                               | A whisper of depth. Anything more is a trick, and heavy parallax destroys scroll performance on mid-range Android — a real constraint for this audience. |
| 11  | **Image load**            | Dominant-colour placeholder → opacity 0→1 over `dur.base`. No blur-up (it costs an extra decode for a fashionable effect).                                                                                             | Prevents flash.                                                                                                                                          |
| 12  | **Page transition**       | 180ms opacity out → 240ms opacity in, plus scroll-to-top. **No shared-element or curtain transitions.**                                                                                                                | Continuity without theatre; keeps navigation feeling instant.                                                                                            |
| 13  | **Accordion**             | Height `dur.base` `ease.standard`, content opacity `dur.fast` delayed 60ms; glyph rotates 90°.                                                                                                                         | Clarifies the disclosure relationship.                                                                                                                   |
| 14  | **Tab indicator**         | 2px brass rule slides between tabs, `dur.base`, `ease.standard`.                                                                                                                                                       | Shows the relationship between the tabs.                                                                                                                 |
| 15  | **Filter result update**  | Removed items fade out 120ms; grid reflows 240ms `ease.standard`; new items fade in 180ms staggered 40ms, capped at 5. Result count updates in a polite live region.                                                   | Makes filtering legible instead of jarring.                                                                                                              |
| 16  | **Mode toggle**           | Ground and text colours cross-fade `dur.base`. No layout change, no per-element stagger, no icon spin.                                                                                                                 | Calm, instant-feeling.                                                                                                                                   |
| 17  | **Focus ring**            | Appears instantly (no transition).                                                                                                                                                                                     | Never animate focus — it delays feedback for the users who most depend on it.                                                                            |

## 8.4 Scrolling behaviour

- **Native scrolling only. No scroll-hijacking, no smooth-scroll libraries, no scroll-snapped full-page sections.** Scroll-jacking is the most common way premium AEC sites become unusable — it breaks find-in-page, keyboard paging, momentum expectations and screen-reader navigation. Prohibited.
- Anchor links use native smooth behaviour with a scroll offset equal to the sticky nav height, disabled under reduced motion.
- Scroll-linked effects are limited to exactly three: the nav progress line, the timeline spine, and the ≤8% parallax bands. All three are `transform`/`opacity`-only, and must be measured for 60fps on a mid-range Android device before sign-off.
- `content-visibility` on below-fold sections to keep long pages responsive.

## 8.5 Reduced motion

`prefers-reduced-motion: reduce` produces a **complete, designed experience**, not a stripped one:

| Element                | Reduced-motion behaviour                                     |
| ---------------------- | ------------------------------------------------------------ |
| Hero + section reveals | Content renders at final state immediately. No opacity fade. |
| Timeline spine         | Fully drawn, nodes pre-filled.                               |
| Count-up               | Final values shown immediately.                              |
| Card hover             | Colour and border changes retained; image scale removed.     |
| Parallax               | Disabled.                                                    |
| Page transition        | Instant, no fade.                                            |
| Menu / modal           | Instant appearance, no slide.                                |
| Loading shimmer        | Static tint.                                                 |
| Spinner                | Opacity pulse instead of rotation.                           |
| Marquee                | Static wrapping grid.                                        |
| Nav progress line      | Retained — it conveys information, not decoration.           |

**Design gate: the site is reviewed in reduced-motion mode as a first-class deliverable.** If it looks unfinished without animation, the animation was doing structural work it should never have been given.

---

# SECTION 9 — USER EXPERIENCE PRINCIPLES

## 9.1 UX thesis

Visitors are **senior, time-poor, and often evaluating him against alternatives.** The controlling insight: **a government official or board member needs to reach a confidence judgement in under 90 seconds, and needs a shareable artefact to justify that judgement to a committee.**

Therefore the site optimises for two things above all: **fast credibility** and **transferability** (deep links, filter state in URLs, a downloadable profile, clean link previews). Delight is a distant third.

## 9.2 Navigation strategy

- **Flat and shallow.** Every meaningful page is ≤ 2 clicks from the home page. Executives do not explore; they locate.
- **6 primary items maximum**, matching the Phase 1 IA. Persistent, never hidden on scroll.
- **Breadcrumbs on project detail pages only** (`Work / Defence / BNS Sher-E-Bangla`), doubling as structured data.
- **In-page section navigation** on long pages: a sticky right-margin marker list showing current position (a "you are on sheet 3 of 7" device consistent with the drawing-sheet language). Desktop only.
- **Every state is addressable.** Filters, tabs and sorts all serialise to the URL. A procurement officer must be able to send `/work?sector=defence` to a colleague.
- **Every page ends with a forward path.** No dead ends — the end of a project page offers related projects and a contact route.

## 9.3 Page flow: the home page as a nine-movement argument

| #   | Section                     | Register                | Job                                                                                                                                |
| --- | --------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hero                        | Record (ink)            | Position him in one sentence                                                                                                       |
| 2   | Proof strip                 | Record (ink)            | Establish scale with four honest numbers                                                                                           |
| 3   | Positioning statement       | **View** (limestone)    | One paragraph, first person: what he does and for whom                                                                             |
| 4   | Client institutions         | Record (limestone band) | Borrow institutional trust — Army, Navy, BGB, BEPZA, CoxDA, ministries                                                             |
| 5   | Selected work               | Record (limestone)      | Six flagship projects; route to the full index                                                                                     |
| 6   | Career trajectory           | Record (ink)            | The timeline. Eight years as COO, rendered as length.                                                                              |
| 7   | **Nation-building chapter** | **View** (full-bleed)   | The emotional climax: cyclone shelters, Ashrayan housing, a girls' school, a hospital extension. Maximum whitespace, minimum copy. |
| 8   | Operating principles        | **View** (limestone)    | Three principles from his own leadership philosophy. Serif, quiet, no imagery.                                                     |
| 9   | Engagement                  | Record (ink)            | Three explicit paths: consulting · project delivery · speaking. One primary action.                                                |

Note the register alternation: R-R-V-R-R-R-V-V-R. Movement 7 is deliberately placed _after_ the timeline, so that by the time the visitor sees the cyclone shelters, they already know the man has the authority to have built them. Sequence is doing argumentative work here.

## 9.4 Information density strategy

Density is **tuned per register, not globally minimised.** The Record is dense because volume is the asset; the View is sparse because contemplation is the asset. A globally sparse site would understate a 30-project career; a globally dense site would read as a CV dump. The alternation is the strategy.

## 9.5 Attention management

- **One primary action per viewport.** Two competing CTAs halve both.
- **Brass appears at most twice per viewport.** Its scarcity is what makes it function as an attention tool.
- **Section markers are the wayfinding constant** — the visitor always knows which "sheet" they are on.
- **First 12 words of each section carry the whole point.** Users scan first lines. Write to that.
- **No interruptions, ever.** No exit-intent modals, no newsletter pop-ups, no chat widgets, no cookie-consent theatre beyond what law requires. An executive site that interrupts a Ministry official mid-read has failed at the only thing it was built for.

## 9.6 Call-to-action strategy

| Placement               | Action                                            | Priority  |
| ----------------------- | ------------------------------------------------- | --------- |
| Nav (persistent)        | `Contact`                                         | Secondary |
| Hero                    | `View selected work`                              | Primary   |
| Hero                    | `Download profile`                                | Secondary |
| After timeline          | `Full career detail`                              | Tertiary  |
| After work index        | `Discuss a project`                               | Primary   |
| Project detail end      | `Related work` + `Enquire about similar delivery` | Secondary |
| Home engagement section | `Request a consultation`                          | Primary   |
| Footer                  | Email, phone, LinkedIn                            | Utility   |

Three distinct engagement paths — **consulting**, **project delivery**, **speaking** — because these audiences have genuinely different intents (per Phase 1's audience ranking) and a single generic "Contact" collapses them into a lower-quality enquiry pool.

## 9.7 Trust-building mechanisms

Ranked by actual effect on a senior evaluator:

1. **Named institutional clients.** Bangladesh Army, Navy, BGB, BEPZA, CoxDA, ministries. Nothing else on the site comes close.
2. **Verifiable specificity.** Named projects in named places at stated scales. Specificity is the only cure for scepticism.
3. **Tenure made visual.** Eight years at COO level, rendered as physical length.
4. **Credential provenance.** BUET · NSU EMBA · PMP · PMI · IEB.
5. **Honest gaps.** `Imagery restricted by client agreement` builds more trust with a defence client than a stock photograph destroys.
6. **Craft as proxy.** A flawlessly aligned, fast, accessible site is itself evidence of the precision he claims. This is the most underrated trust mechanism available: **the website is a work sample.**
7. **A maintained `Last updated` stamp.** Signals a living professional presence.
8. **Substantive writing.** Two or three real essays outrank twenty LinkedIn-style posts.

## 9.8 Reading experience

66ch measure · 1.62 line-height for long-form · `body.large` (17–19px) minimum for essays · sub-headings every 3–4 paragraphs · pull quotes to reset attention · reading time in mono in the fact strip · a `Save as PDF` route for essays (this audience prints and circulates) · light mode as the authored default for all long-form.

## 9.9 Identity and disambiguation (a UX problem, not just SEO)

A second professional shares this exact name (an architect, associated with Space Zero Ltd). A visitor arriving from a search result may be uncertain they have the right person. Design responses:

- The hero states discipline and current role explicitly — not just the name.
- A persistent, unambiguous professional descriptor accompanies the name in the nav, footer, page titles and social preview cards.
- The site is the canonical identity source: `Person` structured data with `sameAs` to the correct LinkedIn profile, `alumniOf`, `jobTitle`, `worksFor`, `knowsAbout`.
- Social preview cards carry name **plus** discipline plus current role — never the name alone.

## 9.10 Accessibility strategy

**Target: WCAG 2.2 Level AA, with AAA for all body text contrast.**

| Area                    | Commitment                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Contrast**            | All body text ≥ 7:1. All large text ≥ 4.5:1. All UI boundaries and focus indicators ≥ 3:1. Verified ratios in §2.6.                                                                                                                                                                                                                                        |
| **Keyboard**            | Every function keyboard-reachable. Logical DOM order = visual order. Visible dual-ring focus on every focusable element. Focus trapped in modals, restored on close. Skip-to-content as the first tab stop. No keyboard traps anywhere.                                                                                                                    |
| **Screen readers**      | Semantic landmarks (`header`/`nav`/`main`/`aside`/`footer`). One `h1` per page, no skipped heading levels. ARIA only where semantics are insufficient — and never as a substitute for a real element. Live regions for filter counts, search results and form status. All decorative graphics (drawing fields, hatch, grid overlays) marked `aria-hidden`. |
| **Images**              | Descriptive alt text authored per image, distinct from the caption. Decorative images get empty alt. The map has a data-table equivalent.                                                                                                                                                                                                                  |
| **Motion**              | Full reduced-motion design (§8.5). No motion exceeds 5s or repeats more than 3× without a control.                                                                                                                                                                                                                                                         |
| **Touch**               | 44×44px minimum, 8px minimum spacing between adjacent targets.                                                                                                                                                                                                                                                                                             |
| **Zoom**                | Usable to 200% zoom and at 320px CSS width without horizontal scroll or content loss.                                                                                                                                                                                                                                                                      |
| **Forms**               | Persistent visible labels, programmatic label association, inline errors bound with `aria-describedby`, `role="alert"` on error appearance, no time limits.                                                                                                                                                                                                |
| **Language**            | `lang` declared; `lang` switched on any Bangla passage so screen readers pronounce it correctly.                                                                                                                                                                                                                                                           |
| **Colour independence** | Nothing is conveyed by colour alone. Full monochrome usability is a review gate.                                                                                                                                                                                                                                                                           |
| **Testing**             | Automated (axe) on every route in CI · manual keyboard-only pass · NVDA + VoiceOver pass on the five core routes · 200% zoom pass · monochrome pass · reduced-motion pass.                                                                                                                                                                                 |

**Privacy (adjacent, and a trust decision):** self-hosted fonts, no third-party map tiles, no session recording, no ad or social pixels, privacy-respecting analytics only. A site read by defence-adjacent officials must not leak referrer data to advertising networks — this is a security consideration, not a preference.

## 9.11 Performance targets (a design constraint, not an engineering afterthought)

Bangladesh's mobile network reality makes performance a _brand_ attribute — a slow site directly contradicts the precision claim.

| Metric                   | Target                          |
| ------------------------ | ------------------------------- |
| LCP                      | < 1.8s on 4G mid-range Android  |
| CLS                      | < 0.02                          |
| INP                      | < 150ms                         |
| Total JS (initial route) | < 120 KB compressed             |
| Fonts                    | < 180 KB                        |
| Largest image            | < 220 KB                        |
| Lighthouse (mobile)      | ≥ 95 across all four categories |

The design must be _achievable_ within these numbers. Any design decision that cannot be — a full-screen video hero, four font families, a heavy scroll library — is rejected at the design stage rather than negotiated away during build. **This is the most common failure point on premium AEC sites: a beautiful design that cannot ship fast.**

---

# SECTION 10 — DESIGN INSPIRATION: PRINCIPLES, NOT PASTICHE

For each reference: the principle worth taking, and the trap to avoid.

## 10.1 Foster + Partners — evidentiary restraint

**Take:** the work speaks; the practice does not editorialise. Project pages are quiet, factual, precisely typeset, image-led. Sober navigation, no marketing language.
**Avoid:** their near-total absence of human presence. An individual's site _needs_ a face and a voice; a 1,500-person firm does not.
**Applies to:** project index and detail pages, tone of voice.

## 10.2 Arup — technical authority through information design

**Take:** complexity presented clearly. Data, diagrams and engineering substance treated as content worth designing, not as an appendix. Credibility from _depth_.
**Avoid:** corporate-blue palette and stock-photo diversity montages. Generic.
**Applies to:** fact strips, tables, statistics, the technical register.

## 10.3 SOM — structure as identity

**Take:** grid so disciplined it becomes the brand. The layout itself communicates structural thinking.
**Avoid:** coldness. Zero warmth, zero personality. On a personal site this is fatal.
**Applies to:** grid system, alignment laws, the visible-grid Ruled field.

## 10.4 BIG — narrative diagram

**Take:** every project has a _story_ — a constraint and a resolution. That narrative framing is why their work is memorable, and it directly informs our Brief / Constraint / Delivery structure.
**Avoid:** their entire visual language. Playful, colourful, energetic — the exact opposite of this brief.
**Applies to:** project detail content structure only.

## 10.5 Porsche & Bentley — restraint as luxury signal

**Take:** deep neutral grounds, one metallic accent used scarcely, generous space around a single hero object, motion that is smooth and slow rather than energetic. Porsche in particular proves that _precision engineering_ and _luxury_ are the same story told twice.
**Avoid:** automotive configurator complexity and heavy 3D. Also avoid Bentley's ornamental flourish, which would read as pretension on a working engineer.
**Applies to:** brass-scarcity rule, dark-ground hero, motion pacing.

## 10.6 Apple — hierarchy and typographic confidence

**Take:** ruthless hierarchy — one message per viewport, huge type, vast air, obsessive alignment. And the discipline that everything is in service of the object.
**Avoid:** scroll-jacked product theatre, single-typeface neutrality, and — critically — the _aesthetic itself_, which is now so ubiquitous that adopting it makes a brand invisible. Apple's _method_ is timeless; Apple's _look_ is a genre.
**Applies to:** per-viewport hierarchy, whitespace discipline.

## 10.7 McKinsey / BCG — executive credibility patterns

**Take:** insight-led content architecture (publications as the trust engine), serious editorial typography, structured author bios, and _shareability_ — everything designed to be forwarded to a committee.
**Avoid:** their visual blandness and template-driven sameness. Consultancy sites are trustworthy but forgettable; this site must be both.
**Applies to:** IA for the writing section, author bio patterns, shareability.

## 10.8 Editorial design — Apartamento, Cereal, The Gentlewoman, Domus

**Take:** the chapter opener as a pause. Asymmetric margins. Text at a proper measure. The confidence to leave a page nearly empty. Marginalia and captions treated as designed elements. This tradition is the single strongest antidote to "website looks like a template."
**Avoid:** print conventions that fail on screen — justified columns, tiny type, multi-column text that forces vertical ping-ponging.
**Applies to:** The View register, chapter openers, asymmetric layout, marginalia.

## 10.9 Swiss / International Typographic Style — Müller-Brockmann, Ruder, Hofmann

**Take:** the grid as an ethical position; objective typography; hierarchy through size and weight rather than colour and ornament; the belief that clarity is a form of respect for the reader. This is the deepest philosophical alignment available for an engineer's brand — Swiss design and structural engineering share a worldview.
**Avoid:** dogmatic asceticism. Pure Swiss modernism can read as institutional and impersonal; it needs the warmth the brass and limestone families supply.
**Applies to:** the entire foundational system.

## 10.10 Synthesis

**Swiss grid discipline** + **editorial pacing** + **Foster's evidentiary restraint** + **Porsche's accent scarcity** + **Arup's information depth**, expressed through the **fair-face concrete** material concept. That combination is not a look any competitor is using, and it is derived from the client's own portfolio rather than borrowed. It is defensible in a boardroom, which is the real test.

---

# SECTION 11 — MOOD BOARDS: THREE DIRECTIONS

## Option A — MODERN EXECUTIVE

**In one line:** the polished operator. Corporate confidence, current, safe.

|                           |                                                                                                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Palette**               | Ink + cool grey + `blueprint.700` as the primary accent. Brass absent or minimal. Light-mode dominant.                                                                                                                                                                          |
| **Type**                  | Sans throughout — Plex Sans or Söhne at all levels. No serif.                                                                                                                                                                                                                   |
| **Layout**                | Symmetric, centred, card-dense. Conventional 12-column with even margins.                                                                                                                                                                                                       |
| **Imagery**               | Portrait-forward. Studio lighting. Clean backgrounds.                                                                                                                                                                                                                           |
| **Motion**                | Minimal fades. Functional only.                                                                                                                                                                                                                                                 |
| **Feels like**            | A very well-made LinkedIn profile. McKinsey partner page.                                                                                                                                                                                                                       |
| **Advantages**            | Fastest to build and to maintain. Zero risk of misread. Instantly legible to recruiters and corporate HR. Cheapest photography requirement. Excellent accessibility by default.                                                                                                 |
| **Disadvantages**         | **Forgettable.** No distinct visual point of view. Competes in the most crowded aesthetic category on the internet. Understates 17 years of physical building. Fails the "unforgettable" requirement in the brief. Reads more employee-seeking-role than principal-of-standing. |
| **Best audience**         | Recruiters, corporate boards, HR committees.                                                                                                                                                                                                                                    |
| **Long-term suitability** | Good — ages slowly because it is generic. But it will never be _admired_, and it will need a rebrand the moment he wants to be seen as a principal rather than a candidate.                                                                                                     |

## Option B — ARCHITECTURAL LUXURY _(the Fair Face direction)_

**In one line:** the builder as institution. Material, editorial, precise.

|                           |                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Palette**               | Ink + Limestone + scarce Brass + Blueprint for information. Dark-first by chapter. Warm off-white for reading.                                                                                                                                                                                                                                                                                                                                                      |
| **Type**                  | Display serif (Newsreader / GT Sectra) + technical sans (Plex Sans) + mono (Plex Mono). Three registers.                                                                                                                                                                                                                                                                                                                                                            |
| **Layout**                | Asymmetric drawing-sheet grid. Content block plus title-block margin. Visible column grid on Record sections. Full-bleed chapter openers.                                                                                                                                                                                                                                                                                                                           |
| **Imagery**               | Architecture and construction lead; portrait supports. Desaturated, material, verticals corrected. Drone plan views as signature.                                                                                                                                                                                                                                                                                                                                   |
| **Motion**                | Deliberate, ≤24px travel, scroll-linked only where it informs.                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Feels like**            | A monograph published by a serious architectural press. Foster's restraint with editorial warmth and a metallic accent.                                                                                                                                                                                                                                                                                                                                             |
| **Advantages**            | **Distinctive and defensible** — no competitor in this market looks like this. The concept is drawn from the client's own work, so it cannot be accused of arbitrariness. Holds both registers (Record + View) natively, which is the strategic requirement from §0.2. Scales cleanly to essays, publications, awards and speaking. Photography-independent at launch thanks to the drawing fields. Communicates precision, authority and longevity simultaneously. |
| **Disadvantages**         | **Demands discipline.** A 1px misalignment or one stock photograph and the whole premise collapses. Three typefaces require careful budget management. Needs strong copywriting — restrained design with weak words reads as empty. Highest execution bar of the three.                                                                                                                                                                                             |
| **Best audience**         | Government and defence clients, developers, architects, international investors, media, speaking organisers — i.e. the top of the Phase 1 audience ranking.                                                                                                                                                                                                                                                                                                         |
| **Long-term suitability** | **Excellent.** Grounded in Swiss and editorial traditions that are 70+ years stable, and in a material metaphor that cannot date. Will look considered in 2036.                                                                                                                                                                                                                                                                                                     |

## Option C — CORPORATE PRESTIGE

**In one line:** the establishment figure. Heavy, formal, institutional.

|                           |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Palette**               | Deep navy or near-black + gold + cream. Higher accent coverage (8–12%). Ornamental rules and borders.                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Type**                  | High-contrast Didone display (Playfair-class) + traditional serif body.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Layout**                | Strictly symmetric, centred, formal. Framed compositions. Crest-like lockups.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Imagery**               | Formal portraiture. Boardroom and podium contexts.                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Motion**                | Slow, ceremonial fades.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Feels like**            | A private bank, an old law firm, a chamber of commerce, an award programme.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Advantages**            | Reads as immediately senior and established. Culturally legible as "prestige" to a Bangladeshi and South Asian executive audience. Strong for awards, honours and ceremonial contexts. Requires no construction photography.                                                                                                                                                                                                                                                                              |
| **Disadvantages**         | **Reads as old, and slightly as new-money.** Gold at high coverage plus Didone type is the visual signature of luxury _marketing_, not engineering. Actively contradicts the sustainability and modern-practice positioning. High-contrast Didone at body sizes has genuine legibility problems, especially on mobile in bright light. Symmetric formality suppresses the technical, dimensional character that is his actual differentiator. Least suitable for the future blog and publication content. |
| **Best audience**         | Ceremonial and social contexts; older domestic establishment networks.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Long-term suitability** | Moderate. The style itself is old enough not to date further, but it will consistently under-serve the innovation and sustainability narrative, and it will position him as a figure of the past rather than a principal of the present.                                                                                                                                                                                                                                                                  |

## 11.4 Recommendation

# → Option B — ARCHITECTURAL LUXURY (the _Fair Face_ direction), governed by Option A's usability discipline.

**Justification against the brief's own criteria:**

| Requirement                         | How B satisfies it                                                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Authority                           | Institutional serif, ink grounds, named sovereign clients rendered soberly                                                    |
| Leadership                          | The View register gives his actual philosophy real space — A and C both suppress it                                           |
| Trust                               | Verifiable specificity, honest gaps, flawless craft as proxy evidence                                                         |
| Precision                           | Visible grid, absolute alignment, 1px linework, tabular figures — precision is _demonstrated_, not claimed                    |
| Engineering excellence              | Technical mono register, drawing devices, dimension annotation, corrected verticals                                           |
| Long-term vision                    | Timeline encoding tenure as length; a system built to absorb 10 years of future content                                       |
| Professional maturity               | Restraint. No trend markers. No animation theatre.                                                                            |
| Timeless elegance                   | Swiss + editorial foundations; material metaphor rather than stylistic fashion                                                |
| Not startup / not neon / not flashy | No gradients, no glass, no 3D, no neon, no bounce easing                                                                      |
| Not empty-minimal                   | Deliberately _dense_ Record register — volume of work is the asset                                                            |
| Premium and unforgettable           | An asymmetric drawing-sheet layout with brass at 2% and fair-face material logic is not a look anyone in this market is using |

**Governance conditions attached to the recommendation** (these are what convert B from ambitious to shippable, and they are why A's discipline is imported rather than discarded):

1. **Tier 2 open-source type at launch.** Removes licensing as a schedule risk; Tier 1 becomes a later, cheap upgrade because only tokens change.
2. **Every component ships with a no-asset state** (§0.3). The site must be complete and premium with zero photographs on day one.
3. **Alignment is a CI gate, not a taste debate.** Visual-regression tests on the five core routes. In a fair-face system, misalignment is a defect, not a preference.
4. **Copy is commissioned before high-fidelity design.** Restrained design amplifies good writing and exposes bad writing. Placeholder copy must not survive into design review.
5. **Motion, accessibility and performance budgets are acceptance criteria**, signed off before build begins — not negotiated during it.

**What is imported from A:** its symmetric clarity for the two ceremonial contexts (chapter openers, contact), its conventional and predictable navigation, and its bias toward legibility over expression in every genuine conflict.
**What is imported from C:** exactly one thing — the metallic accent, reduced from a theme to a 2% ceremonial trace.

---

# SECTION 12 — FUTURE SCALABILITY

The system must absorb ten years of content without a redesign. Each future content type is pre-mapped to existing patterns — **no future addition requires a new visual language.**

| Future content                 | Uses existing patterns                                                                                     | New primitives required                                                            | Notes                                                                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Articles / blog**            | `container.text`, View register, `body.large`, pull quote, fact strip (reading time, date), section marker | Article index card (a variant of Statement card); tag chips (existing filter chip) | Highest-value addition. Directly supports the thought-leadership positioning in §0.2. Pre-plan the index/detail templates now. |
| **Publications / whitepapers** | Credential card grid, fact strip, download button                                                          | Citation block (mono, hanging indent)                                              | Uses the existing table and download patterns.                                                                                 |
| **Media coverage**             | Index list, external-link icon, fact strip                                                                 | Outlet wordmark treatment (reuses client-wordmark rules)                           | Begin with the theincap.com item once verified. Never republish full articles — link out, quote briefly, attribute.            |
| **Awards / honours**           | Credential card, timeline node, statistic                                                                  | Award card with year + body + citation line                                        | Currently empty. The section must remain hidden until real awards exist — an empty Awards page actively damages credibility.   |
| **Events / speaking**          | Timeline (for past), card grid (for upcoming), fact strip (date/venue/topic)                               | Event card with date block; past/upcoming state                                    | Requires a speaking topics module — three named talks.                                                                         |
| **Books**                      | Full-bleed hero, `container.text`, statistic (editions/copies)                                             | Book cover treatment at 2:3, buy-link row                                          | Distant, but the system already accommodates it.                                                                               |
| **Podcast / video**            | Gallery grid, lightbox, 16:9 poster                                                                        | Audio player (2px radius, brass progress rule, mono timestamps); episode list      | Video posters follow photography grade. Never autoplay. Always captioned — a hard accessibility requirement.                   |
| **Consulting services**        | Statement cards, accordion (scope detail), enquiry form with service pre-selected                          | Service card with scope list + engagement model                                    | Highest commercial-value addition. Reuses the enquiry-type field already specified in §5.8.                                    |
| **Recruitment**                | Table (open roles), accordion (role detail), form                                                          | Role card; application form (a longer variant of the enquiry form)                 | Only relevant if he moves to a principal/founder position.                                                                     |
| **Case studies (long-form)**   | Project detail template extended: Brief / Constraint / Delivery / Outcome + image sequence + data table    | Metric callout row (reuses statistics)                                             | The natural upgrade path for project pages once photography and permissions arrive.                                            |
| **Testimonials**               | Quote pattern + attribution block                                                                          | None                                                                               | Blocked on written consent (§5.10).                                                                                            |
| **Bangla localisation**        | Entire system, with the Bangla type rules in §3.7                                                          | Language switch in nav and footer; `hreflang`; per-locale routing                  | Architecture reserved now, activated later.                                                                                    |

**The scalability rules that make this work:**

1. **New content types compose from the existing 24 components.** Adding a component requires justification against the existing set.
2. **The section marker system numbers chapters, not pages** — a new chapter inserts without renumbering the visual system.
3. **One card grammar** (media area · eyebrow · title · fact strip · optional body) serves projects, articles, events, awards and services. Only the fact-strip contents change.
4. **Filter and index patterns are content-agnostic** — the same index serves 30 projects, 40 articles or 12 talks.
5. **Empty sections do not ship.** A navigation item appears only when its content exists. A visible-but-empty Awards or Media page is worse than its absence.
6. **The token layer is the only place values live.** A future brand refresh — including the Tier 1 typography upgrade — changes tokens, never layouts.

---

# SECTION 13 — DESIGN RISKS AND MITIGATIONS

| #   | Risk                                                                                                                | Severity     | Likelihood        | Mitigation                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------- | ------------ | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **No photography at launch.** Every premium AEC reference leans on imagery.                                         | **Critical** | **High**          | Every component has a designed no-asset state (§0.3, §5.4, §5.5). Drawing fields, dense typographic indexes and the timeline carry the site alone. Commission P1–P4 portraits as priority one; detail/texture photography is the cheapest high-value second wave. |
| 2   | **Defence and government publication restrictions.** A large share of his best work may be unpublishable in images. | **High**     | **High**          | Per-project permission field. Text-complete projects with `Imagery restricted by client agreement`. This _increases_ trust with sovereign clients. Obtain written clearance before any defence imagery goes live.                                                 |
| 3   | **Client-logo usage rights.** Displaying Army/Navy/BGB insignia may require permission.                             | High         | Medium            | Confirm rights per organisation. Fallback: **typographic client names** in the Record register rather than insignia — which is arguably more elegant and completely eliminates the risk. Never recolour or animate an insignia.                                   |
| 4   | **Fair-face concept collapses under imprecise execution.** The concept sets a standard the build must meet.         | **High**     | Medium            | Visual-regression CI on five routes; alignment as a review gate; 1px audit before launch; token-only values with no magic numbers.                                                                                                                                |
| 5   | **Restraint reads as emptiness with weak copy.** Option B is highly copy-dependent.                                 | High         | Medium            | Commission professional copy before high-fidelity design. Never present placeholder-copy comps for approval — clients approve what they read.                                                                                                                     |
| 6   | **Personal Gmail and home address published.** `adit.eng@gmail.com` and a residential address in Shantibag.         | **High**     | **High**          | Recommend a custom-domain email and a professional or city-only address. **The residential address must not be published.** Non-negotiable privacy and personal-security recommendation.                                                                          |
| 7   | **Namesake collision.** A second professional shares the name.                                                      | Medium       | High              | Discipline + role always accompany the name (§9.9). Canonical `Person` structured data with correct `sameAs`. Social cards carry name + discipline + role.                                                                                                        |
| 8   | **Unverified media claim.** The theincap.com article could not be verified.                                         | Medium       | Medium            | Do not publish until the client confirms it and provides the correct URL and date. Never cite an unverified source on a credibility site.                                                                                                                         |
| 9   | **Metrics honesty.** Pressure to add impressive-sounding figures.                                                   | **High**     | Medium            | The §5.7 honesty rules are enforced at design review. Only resume-traceable or client-verified figures ship. A single fabricated metric, if challenged by a procurement officer, destroys the entire site's credibility.                                          |
| 10  | **Three typefaces harm performance.**                                                                               | Medium       | Medium            | Variable fonts, subsetting, ≤180 KB budget, exactly two preloads, metric-matched fallbacks, self-hosted. Budget is an acceptance criterion.                                                                                                                       |
| 11  | **Dark-first hero fails in Dhaka daylight on mobile.**                                                              | Medium       | Medium            | Dark ground uses `ink.900` (not pure black) with AAA text; the mode toggle is prominent and persistent; the reading register defaults to light. Field-test on a mid-range Android in direct sunlight before sign-off.                                             |
| 12  | **Scroll-linked motion degrades on mid-range Android.**                                                             | Medium       | Medium            | Only three scroll effects, all transform/opacity, parallax capped at 8% and pointer-only. Measured at 60fps on target hardware before sign-off.                                                                                                                   |
| 13  | **Referee privacy breach.** Two named referees with personal phone numbers appear on the résumé.                    | **Critical** | Low (if governed) | **Never publish.** Testimonial component ships hidden pending written, quotable consent. The profile PDF must also have referee details removed before it becomes a public download.                                                                              |
| 14  | **Content decay.** Site looks abandoned within 18 months.                                                           | Medium       | High              | A `Last updated` stamp; a lightweight content-editing path; a realistic cadence agreed at handoff (one essay per quarter is achievable; one per month is not).                                                                                                    |
| 15  | **Brass overuse during high-fidelity design.** The most likely way this system degrades in practice.                | Medium       | **High**          | The 2% coverage rule is a numeric review gate, checked per screen. Also: brass is never the sole signal of any state.                                                                                                                                             |
| 16  | **Two-register system misread as inconsistency.**                                                                   | Low          | Medium            | Document the alternation logic in the style guide; enforce that each register's tokens are complete and never mixed within a section.                                                                                                                             |
| 17  | **Transliteration inconsistency** (Chattogram/Chittagong etc., present in the source résumé).                       | Low          | **High**          | A locked place-name glossary, client-approved, applied site-wide. Inconsistency here directly undermines the precision claim.                                                                                                                                     |

---

# SECTION 14 — RECOMMENDATIONS BEFORE UI DESIGN BEGINS

**Blocking — high-fidelity design should not start without these:**

1. **Approve the creative direction** (Option B, _Fair Face_) in principle.
2. **Commission copywriting.** Hero statement, positioning paragraph, three operating principles, and Brief/Constraint/Delivery narrative for the six flagship projects. Restrained design cannot be evaluated with lorem ipsum.
3. **Resolve publication permissions** for defence and government projects — text and imagery, separately.
4. **Decide the contact identity.** Custom-domain email; professional or city-only address. Confirm the residential address is withheld.
5. **Confirm the typography tier.** Tier 2 recommended for launch.
6. **Client-approve the place-name glossary.**
7. **Verify or drop the media item** (theincap.com).

**High priority — should be underway in parallel:**

8. **Book the portrait session.** Frames P1–P4, one photographer, per §6.2. This is the single highest-impact asset acquisition.
9. **Audit existing project imagery.** Any phone photographs, site progress shots, or drone footage the client already holds. Even modest source material, put through the §6.4 grade, beats placeholders.
10. **Verify the four launch statistics** with the client (17 years · 5 executive roles · 30+ projects · 11 districts) and lock the exact project count.
11. **Confirm PMP status** — expected certification date, and how to present an in-progress credential honestly.
12. **Agree the accessibility, motion and performance budgets** as written acceptance criteria.
13. **Decide the engagement paths.** Is he seeking consulting work, board positions, speaking engagements, or none of these? This materially changes CTA hierarchy, and Phase 1 could not resolve it from the documents.

**Medium priority:**

14. Build the token library and a Figma component library before any page comps — components first, pages second.
15. Design the five core routes at 390 / 768 / 1440 simultaneously, not desktop-then-mobile.
16. Design the reduced-motion and no-asset states as _presented deliverables_, not as afterthoughts.
17. Design the downloadable profile PDF in the same system, in parallel.
18. Draft the first two essays — the View register cannot be evaluated without real text in it.
19. Prepare a client presentation that leads with the _Fair Face_ concept and its origin in his own project list. The concept's provenance is the most persuasive thing in the deck.

---

# SECTION 15 — DESIGN SELF-REVIEW

Honest critique of this document, with the fixes already applied above.

### Weaknesses identified and corrected

**1. The system was originally photography-dependent.**
_Found:_ the first pass specified hero, cards and chapter openers around imagery that does not exist. The most likely real-world outcome was a launch full of grey placeholder boxes.
_Fixed:_ the no-asset state is now a first-class, designed state for every affected component (§0.3, §5.4A, §5.5, §5.3). The drawing-field background system exists specifically to carry the site without photographs. The project index — text-first, dense — is now the _default_ project view precisely because it needs no imagery and better communicates volume.

**2. Brass was specified as a single colour, and it was inaccessible.**
_Found:_ using `brass.500` (#A98252) as the accent throughout produces 3.24:1 on light — a failure for body text. This is the exact trap that produces beautiful, non-compliant executive sites.
_Fixed:_ brass split into _identity brass_ (`brass.500`, rules and marks only) and _functional brass_ (`brass.700` light / `brass.400` dark, for text), with computed ratios and explicit permitted-use columns in §2.6.

**3. "Premium = minimal" was an unexamined assumption.**
_Found:_ the instinct toward vast whitespace throughout would have actively harmed this client, whose asset is a _large_ body of verifiable work. A sparse site understates 30+ projects.
_Fixed:_ density is now tuned per register (§4.6, §9.4). The Record register is deliberately dense; the View register is sparse. The alternation is the strategy, and it is now the explicit reasoning behind the home page's nine-movement sequence.

**4. The leadership dimension was nearly lost.**
_Found:_ an early structure treated the site as a project portfolio. But the client's own self-description leads with _servant leadership, authentic leadership, communication, youth advocacy_ — construction comes second.
_Fixed:_ the dual-register model (§1.2) exists specifically to hold both, with a governing alternation rule. This is now the site's central structural idea rather than a content afterthought.

**5. Focus states were under-specified for a two-ground system.**
_Found:_ a single-colour focus ring is invisible on either `ink.900` or `lime.050` depending on the choice.
_Fixed:_ mandatory dual-ring focus (§2.4), verified on all five surface layers, with `blueprint.800` / `blueprint.400` as mode-specific ring colours.

**6. Motion was over-specified relative to the brand.**
_Found:_ an early draft included shared-element page transitions, blur-up image loads and a magnetic cursor. Each is fashionable; each contradicts §8.1 Law 1.
_Fixed:_ deleted. Scroll-linked effects reduced to three, each with an informational justification. Parallax capped at 8% and disabled on touch.

**7. Legal, ethical and privacy exposure was initially treated as a footnote.**
_Found:_ the résumé contains two referees with personal mobile numbers, a private email and a home address. A naive build would publish all of them, and defence project imagery besides.
_Fixed:_ elevated to hard governance — testimonials ship hidden pending written consent (§5.10); the residential address is withheld (§13.6); per-project publication permission is a required field; the profile PDF must be scrubbed of referee details; client-insignia rights confirmed per organisation.

**8. Performance was implied rather than budgeted.**
_Found:_ three typefaces, full-bleed imagery, a map and scroll effects can easily produce a beautiful 4-second LCP — which would directly contradict the precision claim on the very devices this audience uses.
_Fixed:_ explicit numeric budgets in §9.11, declared as _design_ constraints that reject non-compliant design decisions at the comp stage rather than during build.

**9. The nation-building narrative was under-weighted.**
_Found:_ an early draft treated cyclone shelters, Ashrayan housing, the Dimla girls' school and the hospital extension as ordinary index entries. They are the most emotionally powerful facts in the entire file.
_Fixed:_ promoted to a dedicated chapter, positioned _after_ the timeline so the visitor already accepts his authority when they encounter it (§9.3, movement 7), with the site's maximum whitespace and minimum copy.

**10. The Bangla script requirement was nearly deferred.**
_Found:_ treating Bangla as "phase 3" would have locked in Latin-only line-heights and a caps-dependent eyebrow token — both of which break Bangla.
_Fixed:_ §3.7 specifies the additive line-height rule, the size-step-down rule, the Latin-only constraint on the caps eyebrow, and a recommended pairing. The architecture is reserved now even though launch is English-only.

### Weaknesses acknowledged and _not_ resolvable at this stage

- **The hero statement is a placeholder.** The single most important sentence on the site cannot be written from a résumé; it requires a client interview. Flagged as blocking (§14.2).
- **Project narratives do not exist.** Brief/Constraint/Delivery is the differentiating structure, and every word of it must come from interviews.
- **No competitive visual audit of Bangladeshi peers.** Phase 1's competitor research covered international AEC and luxury references. Whether any Dhaka-based executive already occupies an adjacent visual position is unverified. Worth 2–3 hours before the client presentation.
- **The 3-typeface decision carries residual risk.** It is correct strategically and defensible on budget, but it is the first thing to cut if the performance budget proves unattainable on target hardware. Fallback: drop the display serif to two weights, or collapse mono into the sans with tabular figures enabled.
- **Untested with real users.** Every UX claim here is grounded in established practice and in the audience model from Phase 1, not in testing with actual Bangladeshi government officials or developers. Recommend 5 moderated sessions on the prototype — a small spend against a six-figure project.

### One deliberate risk this document accepts

**Option B demands more discipline than Option A, and a poorly executed B is worse than a well-executed A.** This document accepts that risk, and prices it: the five governance conditions in §11.4 exist precisely to prevent it. If those five conditions cannot be met — copy commissioned, alignment gated in CI, no-asset states shipped, budgets as acceptance criteria, type tier settled — then **Option A is the correct choice instead**, and choosing it would be professional judgement rather than failure.

---

## DELIVERABLES INDEX

| #   | Deliverable                         | Location                                        |
| --- | ----------------------------------- | ----------------------------------------------- |
| 1   | Creative Direction Document         | §1                                              |
| 2   | Complete Design Philosophy          | §1.1–1.4, §8.1, §9.1                            |
| 3   | Brand Style Guide                   | §2, §3, §7                                      |
| 4   | Colour System                       | §2                                              |
| 5   | Typography System                   | §3                                              |
| 6   | Layout System                       | §4.3, §4.6                                      |
| 7   | Grid Specification                  | §4.1, §4.2, §4.4, §4.5                          |
| 8   | Component Design Language           | §5                                              |
| 9   | Motion Design Guidelines            | §8                                              |
| 10  | Photography Guidelines              | §6                                              |
| 11  | Iconography Guidelines              | §7                                              |
| 12  | UX Principles                       | §9.1–9.9                                        |
| 13  | Accessibility Strategy              | §9.10, §2.6, §8.5                               |
| 14  | Responsive Design Strategy          | §4.2, §5 (per-component mobile behaviour), §6.5 |
| 15  | Mood Board Comparison               | §11.1–11.3                                      |
| 16  | Recommended Final Design Direction  | §11.4                                           |
| 17  | Future Expansion Strategy           | §12                                             |
| 18  | Design Risks                        | §13                                             |
| 19  | Suggestions before UI Design begins | §14                                             |
| —   | Design Self-Review                  | §15                                             |

**End of Phase 2. No implementation has begun.**

**Phase 3 gate:** Phase 3 (UI design in Figma) should not open until items 1–7 of §14 are resolved.
