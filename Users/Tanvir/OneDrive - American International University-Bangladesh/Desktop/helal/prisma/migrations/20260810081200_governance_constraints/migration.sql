-- =============================================================================
-- GOVERNANCE CONSTRAINTS
--
-- Runs AFTER the Prisma-generated init migration. Everything here is what
-- Prisma cannot express: CHECK constraints, cross-table triggers, partial
-- indexes, generated tsvector columns, and privilege grants.
--
-- WHY THIS FILE EXISTS
-- Phases 2 and 3 established rules that are ethical and legal commitments
-- rather than preferences. Rules enforced only by documentation are violated
-- eventually — by a tired editor at 11pm, or by an agency in year four that
-- never read the brand documents. Rules enforced by the database cannot be.
--
-- Application layers get rewritten. Constraints outlive them.
--
-- Proven by tests/integration/governance.test.ts.
-- Reference: 04-TECHNICAL-ARCHITECTURE.md §3.4, §13.3
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Extensions
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS pgcrypto;


-- =============================================================================
-- 1. SAME-ROW CHECK CONSTRAINTS
-- =============================================================================

-- 1.1 -- TESTIMONIALS: consent is not optional.
-- The résumé lists two private referees together with their personal mobile
-- numbers. Publishing them as endorsements would breach both privacy and
-- professional ethics. This constraint makes it impossible through any code
-- path, present or future.
ALTER TABLE testimonials
  ADD CONSTRAINT testimonial_requires_written_consent
  CHECK (
    status <> 'PUBLISHED'
    OR ("consentStatus" = 'GRANTED' AND "consentDocumentId" IS NOT NULL)
  );

-- 1.2 -- PROJECTS: no publication without written text clearance.
-- PENDING is the default, so the safe state is also the default state.
ALTER TABLE projects
  ADD CONSTRAINT project_requires_text_permission
  CHECK (status <> 'PUBLISHED' OR "textPermission" = 'GRANTED');

-- 1.3 -- PROJECTS: a flagship sheet must actually be a flagship sheet.
-- Prevents the half-filled case study that Phase 3 identified as a specific
-- failure mode. A RECORD-tier sheet is honest; a FLAGSHIP with empty
-- narrative sections is not.
ALTER TABLE projects
  ADD CONSTRAINT flagship_requires_full_narrative
  CHECK (
    "sheetTier" <> 'FLAGSHIP'
    OR status <> 'PUBLISHED'
    OR ("briefBody" IS NOT NULL AND "constraintBody" IS NOT NULL AND "deliveryBody" IS NOT NULL)
  );

-- 1.4 -- PROJECTS: chronology must be coherent.
ALTER TABLE projects
  ADD CONSTRAINT project_years_ordered
  CHECK ("yearStart" IS NULL OR "yearEnd" IS NULL OR "yearEnd" >= "yearStart");

-- 1.5 -- PROJECTS: a restriction must explain itself.
-- The public restriction caption is what converts a gap into a trust signal.
-- A bare "restricted" with no note reads as evasion.
ALTER TABLE projects
  ADD CONSTRAINT restricted_imagery_requires_note
  CHECK (
    "imageryPermission" <> 'RESTRICTED'
    OR status <> 'PUBLISHED'
    OR ("permissionNote" IS NOT NULL AND length(trim("permissionNote")) > 0)
  );

-- 1.6 -- MEDIA: alt text and EXIF stripping are publication preconditions.
--
-- The EXIF half is a priority-1 security control, not hygiene. Drone imagery
-- carries GPS coordinates, altitude and timestamps by default, and a
-- meaningful share of this portfolio is cantonments, a naval base and a
-- border-guard headquarters. The disclosure would be accidental and
-- irreversible, because EXIF is invisible in every normal viewing workflow.
ALTER TABLE media
  ADD CONSTRAINT media_publication_preconditions
  CHECK (
    status <> 'PUBLISHED'
    OR (
      "altText" IS NOT NULL
      AND length(trim("altText")) > 0
      AND "exifStripped" = true
    )
  );

-- 1.7 -- MEDIA: an identifiable person requires consent.
ALTER TABLE media
  ADD CONSTRAINT portrait_requires_consent
  CHECK (
    status <> 'PUBLISHED'
    OR category <> 'PORTRAIT'
    OR "consentStatus" = 'GRANTED'
  );

-- 1.8 -- PRESS ITEMS: never republish third-party work.
-- Link out with a short excerpt and attribution. A length cap in the schema is
-- a cheaper guard than a copyright dispute.
ALTER TABLE press_items
  ADD CONSTRAINT press_excerpt_length
  CHECK (excerpt IS NULL OR length(excerpt) <= 300);

ALTER TABLE press_items
  ADD CONSTRAINT press_published_requires_source
  CHECK (status <> 'PUBLISHED' OR "externalUrl" IS NOT NULL);

-- 1.9 -- ENQUIRIES: privacy consent is a precondition of storage.
ALTER TABLE enquiries
  ADD CONSTRAINT enquiry_requires_privacy_consent
  CHECK ("consentPrivacy" = true);

-- 1.10 -- CREDENTIALS: an in-progress credential cannot claim an end year.
-- The résumé lists PMP as "(2026)". If it is not yet held it must not read as
-- held; a credential overstated and then checked during procurement due
-- diligence invalidates everything else on the site.
ALTER TABLE credentials
  ADD CONSTRAINT in_progress_credential_has_no_end_year
  CHECK ("isInProgress" = false OR "yearEnd" IS NULL);

-- 1.11 -- REDIRECTS: no self-referential loops.
ALTER TABLE redirects
  ADD CONSTRAINT redirect_not_circular
  CHECK ("fromPath" <> "toPath");

ALTER TABLE redirects
  ADD CONSTRAINT redirect_status_code_valid
  CHECK ("statusCode" IN (301, 302, 307, 308));


-- =============================================================================
-- 2. CROSS-TABLE TRIGGERS
--
-- CHECK constraints cannot reference other rows. These four rules are
-- genuinely cross-table, so they are enforced by triggers instead.
-- =============================================================================

-- 2.1 -- Defence and government imagery requires an attached clearance document.
--
-- The stricter rule for sovereign clients: GRANTED alone is a checkbox, and a
-- checkbox is not evidence. If a dispute ever arises, the clearance document
-- and the audit-log entry recording who attached it are the only proof.
CREATE OR REPLACE FUNCTION enforce_defence_imagery_clearance()
RETURNS TRIGGER AS $$
DECLARE
  requires_clearance BOOLEAN;
BEGIN
  IF NEW.status <> 'PUBLISHED' OR NEW."imageryPermission" <> 'GRANTED' THEN
    RETURN NEW;
  END IF;

  SELECT (o."isDefence" OR o."isGovernment")
    INTO requires_clearance
    FROM organisations o
   WHERE o.id = NEW."clientOrgId";

  IF COALESCE(requires_clearance, false) AND NEW."clearanceMediaId" IS NULL THEN
    RAISE EXCEPTION
      'Project %: imagery permission GRANTED for a defence or government client requires an attached clearance document.',
      NEW.id
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_defence_imagery_clearance
  BEFORE INSERT OR UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION enforce_defence_imagery_clearance();


-- 2.2 -- An estimated statistic may never reach a published page.
--
-- Two directions, because either write order would otherwise create the
-- forbidden state: publishing a project that already holds an estimate, and
-- adding an estimate to an already-published project.
CREATE OR REPLACE FUNCTION enforce_no_estimated_stats_on_publish()
RETURNS TRIGGER AS $$
DECLARE
  offending_label TEXT;
BEGIN
  IF NEW.status <> 'PUBLISHED' THEN
    RETURN NEW;
  END IF;

  SELECT s.label INTO offending_label
    FROM project_stats s
   WHERE s."projectId" = NEW.id AND s.source = 'ESTIMATED'
   LIMIT 1;

  IF offending_label IS NOT NULL THEN
    RAISE EXCEPTION
      'Project %: cannot publish while statistic "%" is sourced as ESTIMATED. Verify the figure or remove it.',
      NEW.id, offending_label
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_no_estimated_stats_on_publish
  BEFORE INSERT OR UPDATE OF status ON projects
  FOR EACH ROW EXECUTE FUNCTION enforce_no_estimated_stats_on_publish();

CREATE OR REPLACE FUNCTION enforce_no_estimated_stat_on_published_project()
RETURNS TRIGGER AS $$
DECLARE
  parent_status TEXT;
BEGIN
  IF NEW.source <> 'ESTIMATED' THEN
    RETURN NEW;
  END IF;

  SELECT p.status::TEXT INTO parent_status FROM projects p WHERE p.id = NEW."projectId";

  IF parent_status = 'PUBLISHED' THEN
    RAISE EXCEPTION
      'Statistic "%" cannot be sourced as ESTIMATED on a published project. Unpublish the project or verify the figure.',
      NEW.label
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_no_estimated_stat_on_published_project
  BEFORE INSERT OR UPDATE ON project_stats
  FOR EACH ROW EXECUTE FUNCTION enforce_no_estimated_stat_on_published_project();


-- 2.3 -- Un-stripped media cannot be attached to a project.
--
-- Belt and braces alongside constraint 1.6: that one guards the media row's
-- own publication, this one guards attachment. An asset can reach a public
-- page through a project relation without ever being "published" itself.
CREATE OR REPLACE FUNCTION enforce_exif_stripped_on_attach()
RETURNS TRIGGER AS $$
DECLARE
  is_stripped BOOLEAN;
BEGIN
  SELECT m."exifStripped" INTO is_stripped FROM media m WHERE m.id = NEW."mediaId";

  IF NOT COALESCE(is_stripped, false) THEN
    RAISE EXCEPTION
      'Media % has not been re-encoded and EXIF-stripped. Aerial and site imagery may carry GPS coordinates.',
      NEW."mediaId"
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_exif_stripped_on_project_media
  BEFORE INSERT OR UPDATE ON project_media
  FOR EACH ROW EXECUTE FUNCTION enforce_exif_stripped_on_attach();

-- The hero image reaches a public page through `projects.heroMediaId`, which
-- bypasses `project_media` entirely — and it is the single most visible image
-- on a project sheet. Found during review of this migration; the original
-- trigger guarded the less exposed path and missed the more exposed one.
CREATE OR REPLACE FUNCTION enforce_exif_stripped_on_hero()
RETURNS TRIGGER AS $$
DECLARE
  is_stripped BOOLEAN;
BEGIN
  IF NEW."heroMediaId" IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT m."exifStripped" INTO is_stripped FROM media m WHERE m.id = NEW."heroMediaId";

  IF NOT COALESCE(is_stripped, false) THEN
    RAISE EXCEPTION
      'Project %: hero media has not been re-encoded and EXIF-stripped.',
      NEW.id
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_exif_stripped_on_hero
  BEFORE INSERT OR UPDATE OF "heroMediaId" ON projects
  FOR EACH ROW EXECUTE FUNCTION enforce_exif_stripped_on_hero();


-- 2.4 -- Organisation marks are shown only with written rights.
-- Displaying Bangladesh Army, Navy or BGB insignia without permission is a
-- real risk. Clearing the mark when rights are absent means the renderer
-- cannot get this wrong: the safe state is enforced at write time.
CREATE OR REPLACE FUNCTION enforce_logo_rights()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW."logoMediaId" IS NOT NULL AND NEW."logoUsageRights" <> 'GRANTED' THEN
    RAISE EXCEPTION
      'Organisation %: a logo cannot be attached while usage rights are %. Seek written permission or use the typographic treatment.',
      NEW.name, NEW."logoUsageRights"
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_logo_rights
  BEFORE INSERT OR UPDATE ON organisations
  FOR EACH ROW EXECUTE FUNCTION enforce_logo_rights();


-- =============================================================================
-- 3. AUDIT LOG — APPEND-ONLY BY PRIVILEGE, NOT BY DISCIPLINE
--
-- The application role may INSERT and SELECT. It may not UPDATE or DELETE.
-- An audit trail the application can rewrite is not an audit trail.
--
-- NOTE FOR DEPLOYMENT: replace :app_role with the runtime database role. The
-- migration runs as the owner, which retains full rights by design — retention
-- purges are an owner-level operation, performed deliberately.
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user) THEN
    EXECUTE format('REVOKE UPDATE, DELETE ON TABLE audit_log FROM %I', current_user);
  END IF;
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'Could not revoke UPDATE/DELETE on audit_log; apply manually for the runtime role.';
END $$;

-- Defence in depth: even an owner-level mistake is blocked by the trigger.
CREATE OR REPLACE FUNCTION prevent_audit_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only. Rows cannot be modified or deleted.'
    USING ERRCODE = 'insufficient_privilege';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_log_immutable
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();


-- =============================================================================
-- 4. PARTIAL INDEXES
--
-- Prisma cannot express partial indexes. These keep the hot indexes small by
-- excluding soft-deleted rows, and — more importantly — allow a slug to be
-- reused after its owner is deleted, which a plain unique index would forbid.
-- =============================================================================

DROP INDEX IF EXISTS "projects_slug_locale_key";
CREATE UNIQUE INDEX projects_slug_locale_active
  ON projects (slug, locale) WHERE "deletedAt" IS NULL;

DROP INDEX IF EXISTS "articles_slug_locale_key";
CREATE UNIQUE INDEX articles_slug_locale_active
  ON articles (slug, locale) WHERE "deletedAt" IS NULL;

DROP INDEX IF EXISTS "capabilities_slug_locale_key";
CREATE UNIQUE INDEX capabilities_slug_locale_active
  ON capabilities (slug, locale) WHERE "deletedAt" IS NULL;

-- At most one AS_DRAWN and one AS_BUILT per project, so the comparison slider
-- can never receive an ambiguous pair.
CREATE UNIQUE INDEX project_single_as_drawn
  ON project_media ("projectId") WHERE "mediaRole" = 'AS_DRAWN';

CREATE UNIQUE INDEX project_single_as_built
  ON project_media ("projectId") WHERE "mediaRole" = 'AS_BUILT';

CREATE UNIQUE INDEX project_single_hero
  ON project_media ("projectId") WHERE "mediaRole" = 'HERO';

-- The list query that drives every index page.
CREATE INDEX projects_published_active
  ON projects (status, "publishedAt" DESC) WHERE "deletedAt" IS NULL;

CREATE INDEX media_active_by_category
  ON media (category, "createdAt" DESC) WHERE "deletedAt" IS NULL;

-- Only one OWNER may exist.
CREATE UNIQUE INDEX single_owner_account
  ON users ((role)) WHERE role = 'OWNER' AND "deletedAt" IS NULL;


-- =============================================================================
-- 5. FULL-TEXT SEARCH
--
-- Postgres FTS rather than a dedicated engine: ~55 documents does not justify
-- a second datastore to run, monitor, secure, back up and keep in sync.
--
-- KNOWN LIMITATION, RECORDED HERE SO IT IS NOT DISCOVERED LATER:
-- Postgres ships no Bengali text-search configuration. Bangla rows must use
-- 'simple', which loses stemming, and rely on trigram similarity. This is the
-- strongest argument for adopting Meilisearch when localisation lands — a
-- decision to revisit at that point, not before. (§1.7)
-- =============================================================================

ALTER TABLE projects
  ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce("locationDetail", '')), 'B') ||
    setweight(to_tsvector('english', coalesce("scopeSummary", '')), 'C')
  ) STORED;

CREATE INDEX projects_search_idx ON projects USING GIN (search_vector);

ALTER TABLE articles
  ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(standfirst, '')), 'B')
  ) STORED;

CREATE INDEX articles_search_idx ON articles USING GIN (search_vector);

-- Trigram indexes give typo tolerance on the fields users actually mistype:
-- project names and place names. Edit distance is capped at 1 in the query
-- layer — Phase 3 requires tight matching over fuzzy noise.
CREATE INDEX projects_name_trgm ON projects USING GIN (name gin_trgm_ops);
CREATE INDEX organisations_name_trgm ON organisations USING GIN (name gin_trgm_ops);
CREATE INDEX districts_name_trgm ON districts USING GIN (name gin_trgm_ops);


-- =============================================================================
-- 6. MAINTAINED COLUMNS
-- =============================================================================

-- updatedAt at the database level as well as through Prisma. A direct SQL fix
-- applied during an incident must not leave a stale timestamp — the `Last
-- updated` stamp on the site is a credibility signal and has to be true.
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  target TEXT;
BEGIN
  FOREACH target IN ARRAY ARRAY[
    'users', 'media', 'sectors', 'districts', 'organisations', 'projects',
    'project_stats', 'career_roles', 'capabilities', 'credentials', 'articles',
    'press_items', 'awards', 'testimonials', 'enquiries', 'navigation_items',
    'page_content', 'settings', 'downloads'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_touch_%I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION touch_updated_at()',
      target, target
    );
  END LOOP;
END $$;

-- Career duration drives the proportional block heights on the timeline, where
-- eight years at one firm must render as visibly the longest thing on the page.
-- Computed once here rather than recomputed in three components.
--
-- Current roles are refreshed nightly by the scheduled job; `now()` is not
-- immutable and so cannot be used in a generated column.
CREATE OR REPLACE FUNCTION compute_role_duration()
RETURNS TRIGGER AS $$
BEGIN
  NEW."durationMonths" := GREATEST(
    1,
    (EXTRACT(YEAR FROM age(COALESCE(NEW."endDate", now()), NEW."startDate")) * 12
     + EXTRACT(MONTH FROM age(COALESCE(NEW."endDate", now()), NEW."startDate")))::INT
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_compute_role_duration
  BEFORE INSERT OR UPDATE OF "startDate", "endDate" ON career_roles
  FOR EACH ROW EXECUTE FUNCTION compute_role_duration();
