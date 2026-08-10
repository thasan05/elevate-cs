# ADR-014 — Translation rows rather than per-field JSONB

**Status:** Accepted
**Date:** 2026-08-06
**Amends:** 04-TECHNICAL-ARCHITECTURE.md §3.9

## Context

Phase 4 §3.9 specified localisation as "JSONB per localised field, keyed by
locale", following the pattern the previously-chosen CMS provides natively.
ADR-013 replaced that CMS with a bespoke one, so the storage shape was no
longer given and had to be decided on its merits.

Bangla is not a launch requirement (Phase 3 §21.8 places it around
launch + 18 months). It is, however, a **schema** requirement now: retrofitting
localisation converts every text column on every table, and that migration is
the kind that gets postponed indefinitely because it is never a good week to
attempt it.

## Options considered

### A — Per-field JSONB: `name jsonb` holding `{ "en": "…", "bn": "…" }`

- Compact; one row per entity regardless of locale count.
- **Fatal for this system:** a JSONB-wrapped column cannot participate in a
  normal btree index, cannot be sorted without an expression index per locale,
  and cannot be fed to a generated `tsvector` column without unwieldy
  extraction. The Work index sorts by name. Search reads `search_vector`.
  Both would need rebuilding around JSON extraction.
- Every query gains a `->>'en'` accessor, which is easy to forget and silently
  returns `null` rather than failing.

### B — Translation rows: `locale` column plus a self-referencing `translationOf`

- One row per entity per locale, unique on `(slug, locale)`.
- Every column stays a plain indexable, sortable, full-text-searchable column.
- Queries add `WHERE locale = $1`, which is a normal predicate on an indexed
  column rather than a JSON traversal.
- Adding Bangla is `INSERT`, never a migration.
- Costs: more rows; a fallback rule is needed when a translation is missing;
  relations (project → capabilities) must be attached to the source row rather
  than duplicated per translation.

### C — Separate `*_translations` tables per entity

Cleanest normalisation, most tables, most joins. Rejected as disproportionate
for two locales and roughly six translatable entities.

## Decision

**Option B.** Enabled from day one with a single locale (`en`).

The deciding factor is search. Postgres ships **no Bengali text-search
configuration** (§1.7), so Bangla content already relies on the `simple`
configuration plus trigram similarity. Option A would have layered JSON
extraction on top of an already-degraded search path — combining two
compromises into something unworkable — while Option B keeps `search_vector`
a plain generated column on a plain text column, per locale.

The secondary factor is failure mode. A forgotten `->>'en'` returns `null`
silently. A forgotten `WHERE locale = …` returns _too many rows_, which is
visible immediately in any list view.

## Consequences

- `Project`, `Article`, `Capability`, `Credential`, `CareerRole`,
  `PageContent` and `NavigationItem` all carry `locale`.
- Unique constraints are `(slug, locale)`, enforced as partial unique indexes
  excluding soft-deleted rows.
- **Relations attach to the source row, not the translation.** A project's
  capabilities, media and statistics are shared; only prose is translated.
  This avoids duplicating the evidence graph and keeps the Expertise counts
  correct across locales.
- A fallback policy is owed before Bangla ships: if a `bn` translation is
  absent, serve `en` with `hreflang` still declared, rather than 404.
- `hreflang` emission is stubbed in the SEO layer and inactive while there is
  one locale.

## Cost of being wrong

Low. If translation rows prove awkward at scale, migrating to per-field JSONB
is a data migration with no application-shape change beyond the accessors.
Migrating in the other direction — JSONB to rows — is the expensive one, which
is a further argument for starting here.
