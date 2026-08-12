-- =============================================================================
-- GOVERNANCE RULES
--
-- The ethical and legal commitments of this project, written as database
-- rules rather than as documentation. Everything here exists because the
-- alternative — a code review catching it every time, for ever — is not a
-- control.
--
-- ── WHY EVERY RULE IS A TRIGGER ──────────────────────────────────────────
-- Under Postgres these were 13 CHECK constraints plus 9 plpgsql functions.
-- SQLite cannot ALTER TABLE ADD CONSTRAINT: a CHECK can only be declared when
-- the table is created. Adding one afterwards means recreating the table and
-- copying its rows.
--
-- It CAN add triggers to an existing table. So every rule is a trigger, which
-- means this file stays append-only and the init migration beside it stays
-- exactly as Prisma generated it — regenerable whenever the schema changes,
-- with no hand-edits to lose.
--
-- The translation costs nothing and gains something: a violated CHECK reports
-- a constraint name, whereas RAISE(ABORT, …) reports a sentence explaining
-- what was refused and why.
--
-- `BEFORE INSERT OR UPDATE` has no SQLite equivalent either, so each rule is
-- two triggers. They are kept adjacent and identical in body; if you change
-- one, change the other.
--
-- ── WHAT DID NOT SURVIVE THE MOVE, STATED PLAINLY ────────────────────────
--   • Full-text search. `tsvector`, `to_tsvector` and `pg_trgm` have no
--     SQLite equivalent. Search is now LIKE-based in the repository. At 28
--     projects and a handful of articles that is not a real downgrade; if the
--     corpus grows past a few hundred rows, FTS5 is the upgrade path.
--
--   • `REVOKE UPDATE, DELETE ON audit_log`. SQLite has no roles or
--     privileges. The append-only guarantee now rests entirely on the
--     triggers in section 3, which is weaker: anything that can open the file
--     can drop them. That is inherent to a single-file database and is the
--     honest cost of removing the server.
--
--   • `touch_updated_at`. Prisma's `@updatedAt` already sets the column on
--     every write through the application. A SQLite trigger would have to
--     write a datetime literal, and matching the exact format Prisma expects
--     across versions is a fragile thing to depend on — a corrupted timestamp
--     is worse than a missing one.
--
--   • `compute_role_duration`. Moved to application code. This is a
--     deliberate line: the database enforces what must never be violated, and
--     the application computes what is merely convenient. A wrong consent
--     flag is an ethical breach; a wrong duration is a cosmetic bug.
-- =============================================================================


-- =============================================================================
-- 1. ROW-LEVEL RULES
-- =============================================================================

-- 1.1 -- TESTIMONIALS: consent is not optional.
-- The résumé lists two private referees together with their personal mobile
-- numbers. Publishing them as endorsements would breach both privacy and
-- professional ethics. This makes it impossible through any code path,
-- present or future.
CREATE TRIGGER testimonial_requires_written_consent_ins
BEFORE INSERT ON testimonials FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED'
 AND (NEW."consentStatus" <> 'GRANTED' OR NEW."consentDocumentId" IS NULL)
BEGIN
  SELECT RAISE(ABORT, 'A testimonial cannot be published without granted consent and an attached consent document.');
END;

CREATE TRIGGER testimonial_requires_written_consent_upd
BEFORE UPDATE ON testimonials FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED'
 AND (NEW."consentStatus" <> 'GRANTED' OR NEW."consentDocumentId" IS NULL)
BEGIN
  SELECT RAISE(ABORT, 'A testimonial cannot be published without granted consent and an attached consent document.');
END;


-- 1.2 -- PROJECTS: no publication without written text clearance.
-- PENDING is the default, so the safe state is also the default state.
CREATE TRIGGER project_requires_text_permission_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."textPermission" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A project cannot be published without written text clearance from the client.');
END;

CREATE TRIGGER project_requires_text_permission_upd
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."textPermission" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A project cannot be published without written text clearance from the client.');
END;


-- 1.3 -- PROJECTS: a flagship sheet must actually be a flagship sheet.
-- A RECORD-tier sheet is honest; a FLAGSHIP with empty narrative sections is
-- not.
CREATE TRIGGER flagship_requires_full_narrative_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."sheetTier" = 'FLAGSHIP' AND NEW."status" = 'PUBLISHED'
 AND (NEW."briefBody" IS NULL OR NEW."constraintBody" IS NULL OR NEW."deliveryBody" IS NULL)
BEGIN
  SELECT RAISE(ABORT, 'A FLAGSHIP sheet needs its brief, constraint and delivery sections before it can be published. Publish it as RECORD tier instead.');
END;

CREATE TRIGGER flagship_requires_full_narrative_upd
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."sheetTier" = 'FLAGSHIP' AND NEW."status" = 'PUBLISHED'
 AND (NEW."briefBody" IS NULL OR NEW."constraintBody" IS NULL OR NEW."deliveryBody" IS NULL)
BEGIN
  SELECT RAISE(ABORT, 'A FLAGSHIP sheet needs its brief, constraint and delivery sections before it can be published. Publish it as RECORD tier instead.');
END;


-- 1.4 -- PROJECTS: chronology must be coherent.
CREATE TRIGGER project_years_ordered_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."yearStart" IS NOT NULL AND NEW."yearEnd" IS NOT NULL AND NEW."yearEnd" < NEW."yearStart"
BEGIN
  SELECT RAISE(ABORT, 'A project cannot end before it starts.');
END;

CREATE TRIGGER project_years_ordered_upd
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."yearStart" IS NOT NULL AND NEW."yearEnd" IS NOT NULL AND NEW."yearEnd" < NEW."yearStart"
BEGIN
  SELECT RAISE(ABORT, 'A project cannot end before it starts.');
END;


-- 1.5 -- PROJECTS: a restriction must explain itself.
-- The public restriction caption is what converts a gap into a trust signal.
-- A bare "restricted" with no note reads as evasion.
CREATE TRIGGER restricted_imagery_requires_note_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."imageryPermission" = 'RESTRICTED' AND NEW."status" = 'PUBLISHED'
 AND (NEW."permissionNote" IS NULL OR length(trim(NEW."permissionNote")) = 0)
BEGIN
  SELECT RAISE(ABORT, 'Restricted imagery needs a note explaining the restriction. An unexplained gap reads as evasion.');
END;

CREATE TRIGGER restricted_imagery_requires_note_upd
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."imageryPermission" = 'RESTRICTED' AND NEW."status" = 'PUBLISHED'
 AND (NEW."permissionNote" IS NULL OR length(trim(NEW."permissionNote")) = 0)
BEGIN
  SELECT RAISE(ABORT, 'Restricted imagery needs a note explaining the restriction. An unexplained gap reads as evasion.');
END;


-- 1.6 -- MEDIA: alt text and EXIF stripping are publication preconditions.
--
-- The EXIF half is a priority-1 security control, not hygiene. Drone imagery
-- carries GPS coordinates, altitude and timestamps by default, and a
-- meaningful share of this portfolio is cantonments, a naval base and a
-- border-guard headquarters. The disclosure would be accidental and
-- irreversible, because EXIF is invisible in every normal viewing workflow.
CREATE TRIGGER media_publication_preconditions_ins
BEFORE INSERT ON media FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED'
 AND (NEW."altText" IS NULL OR length(trim(NEW."altText")) = 0 OR NEW."exifStripped" <> 1)
BEGIN
  SELECT RAISE(ABORT, 'Media cannot be published without alt text and without having been re-encoded to strip EXIF.');
END;

CREATE TRIGGER media_publication_preconditions_upd
BEFORE UPDATE ON media FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED'
 AND (NEW."altText" IS NULL OR length(trim(NEW."altText")) = 0 OR NEW."exifStripped" <> 1)
BEGIN
  SELECT RAISE(ABORT, 'Media cannot be published without alt text and without having been re-encoded to strip EXIF.');
END;


-- 1.7 -- MEDIA: an identifiable person requires consent.
CREATE TRIGGER portrait_requires_consent_ins
BEFORE INSERT ON media FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."category" = 'PORTRAIT' AND NEW."consentStatus" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A portrait cannot be published without the subject''s granted consent.');
END;

CREATE TRIGGER portrait_requires_consent_upd
BEFORE UPDATE ON media FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."category" = 'PORTRAIT' AND NEW."consentStatus" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A portrait cannot be published without the subject''s granted consent.');
END;


-- 1.8 -- PRESS ITEMS: never republish third-party work.
-- Link out with a short excerpt and attribution. A length cap in the schema is
-- a cheaper guard than a copyright dispute.
CREATE TRIGGER press_excerpt_length_ins
BEFORE INSERT ON press_items FOR EACH ROW
WHEN NEW."excerpt" IS NOT NULL AND length(NEW."excerpt") > 300
BEGIN
  SELECT RAISE(ABORT, 'A press excerpt is capped at 300 characters. Link to the original rather than republishing it.');
END;

CREATE TRIGGER press_excerpt_length_upd
BEFORE UPDATE ON press_items FOR EACH ROW
WHEN NEW."excerpt" IS NOT NULL AND length(NEW."excerpt") > 300
BEGIN
  SELECT RAISE(ABORT, 'A press excerpt is capped at 300 characters. Link to the original rather than republishing it.');
END;

CREATE TRIGGER press_published_requires_source_ins
BEFORE INSERT ON press_items FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."externalUrl" IS NULL
BEGIN
  SELECT RAISE(ABORT, 'A published press item must link to its source.');
END;

CREATE TRIGGER press_published_requires_source_upd
BEFORE UPDATE ON press_items FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."externalUrl" IS NULL
BEGIN
  SELECT RAISE(ABORT, 'A published press item must link to its source.');
END;


-- 1.9 -- ENQUIRIES: privacy consent is a precondition of storage.
CREATE TRIGGER enquiry_requires_privacy_consent_ins
BEFORE INSERT ON enquiries FOR EACH ROW
WHEN NEW."consentPrivacy" <> 1
BEGIN
  SELECT RAISE(ABORT, 'An enquiry cannot be stored without privacy consent.');
END;

CREATE TRIGGER enquiry_requires_privacy_consent_upd
BEFORE UPDATE ON enquiries FOR EACH ROW
WHEN NEW."consentPrivacy" <> 1
BEGIN
  SELECT RAISE(ABORT, 'An enquiry cannot be stored without privacy consent.');
END;


-- 1.10 -- CREDENTIALS: an in-progress credential cannot claim an end year.
-- The résumé lists PMP as "(2026)". If it is not yet held it must not read as
-- held; a credential overstated and then checked during procurement due
-- diligence invalidates everything else on the site.
CREATE TRIGGER in_progress_credential_has_no_end_year_ins
BEFORE INSERT ON credentials FOR EACH ROW
WHEN NEW."isInProgress" = 1 AND NEW."yearEnd" IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'A credential still in progress cannot carry an end year — it would read as already held.');
END;

CREATE TRIGGER in_progress_credential_has_no_end_year_upd
BEFORE UPDATE ON credentials FOR EACH ROW
WHEN NEW."isInProgress" = 1 AND NEW."yearEnd" IS NOT NULL
BEGIN
  SELECT RAISE(ABORT, 'A credential still in progress cannot carry an end year — it would read as already held.');
END;


-- 1.11 -- REDIRECTS: no self-referential loops, and only real status codes.
CREATE TRIGGER redirect_not_circular_ins
BEFORE INSERT ON redirects FOR EACH ROW
WHEN NEW."fromPath" = NEW."toPath"
BEGIN
  SELECT RAISE(ABORT, 'A redirect cannot point at itself.');
END;

CREATE TRIGGER redirect_not_circular_upd
BEFORE UPDATE ON redirects FOR EACH ROW
WHEN NEW."fromPath" = NEW."toPath"
BEGIN
  SELECT RAISE(ABORT, 'A redirect cannot point at itself.');
END;

CREATE TRIGGER redirect_status_code_valid_ins
BEFORE INSERT ON redirects FOR EACH ROW
WHEN NEW."statusCode" NOT IN (301, 302, 307, 308)
BEGIN
  SELECT RAISE(ABORT, 'A redirect status code must be 301, 302, 307 or 308.');
END;

CREATE TRIGGER redirect_status_code_valid_upd
BEFORE UPDATE ON redirects FOR EACH ROW
WHEN NEW."statusCode" NOT IN (301, 302, 307, 308)
BEGIN
  SELECT RAISE(ABORT, 'A redirect status code must be 301, 302, 307 or 308.');
END;


-- =============================================================================
-- 2. CROSS-TABLE RULES
--
-- These reference other rows, which is why they were triggers under Postgres
-- too — a CHECK constraint cannot see outside its own row.
-- =============================================================================

-- 2.1 -- Defence and government imagery requires an attached clearance document.
--
-- The stricter rule for sovereign clients: GRANTED alone is a checkbox, and a
-- checkbox is not evidence. If a dispute ever arises, the clearance document
-- and the audit-log entry recording who attached it are the only proof.
CREATE TRIGGER trg_defence_imagery_clearance_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."imageryPermission" = 'GRANTED'
 AND NEW."clearanceMediaId" IS NULL
 AND COALESCE((SELECT o."isDefence" OR o."isGovernment" FROM organisations o WHERE o.id = NEW."clientOrgId"), 0) = 1
BEGIN
  SELECT RAISE(ABORT, 'Imagery permission GRANTED for a defence or government client requires an attached clearance document.');
END;

CREATE TRIGGER trg_defence_imagery_clearance
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED' AND NEW."imageryPermission" = 'GRANTED'
 AND NEW."clearanceMediaId" IS NULL
 AND COALESCE((SELECT o."isDefence" OR o."isGovernment" FROM organisations o WHERE o.id = NEW."clientOrgId"), 0) = 1
BEGIN
  SELECT RAISE(ABORT, 'Imagery permission GRANTED for a defence or government client requires an attached clearance document.');
END;


-- 2.2 -- An estimated statistic may never reach a published page.
--
-- Two directions, because either write order would otherwise create the
-- forbidden state: publishing a project that already holds an estimate, and
-- adding an estimate to an already-published project.
CREATE TRIGGER trg_no_estimated_stats_on_publish
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."status" = 'PUBLISHED'
 AND EXISTS (SELECT 1 FROM project_stats s WHERE s."projectId" = NEW.id AND s."source" = 'ESTIMATED')
BEGIN
  SELECT RAISE(ABORT, 'This project carries an ESTIMATED statistic. Verify it or remove it before publishing.');
END;

CREATE TRIGGER trg_no_estimated_stat_on_published_project_ins
BEFORE INSERT ON project_stats FOR EACH ROW
WHEN NEW."source" = 'ESTIMATED'
 AND EXISTS (SELECT 1 FROM projects p WHERE p.id = NEW."projectId" AND p."status" = 'PUBLISHED')
BEGIN
  SELECT RAISE(ABORT, 'An ESTIMATED statistic cannot be added to a published project.');
END;

CREATE TRIGGER trg_no_estimated_stat_on_published_project
BEFORE UPDATE ON project_stats FOR EACH ROW
WHEN NEW."source" = 'ESTIMATED'
 AND EXISTS (SELECT 1 FROM projects p WHERE p.id = NEW."projectId" AND p."status" = 'PUBLISHED')
BEGIN
  SELECT RAISE(ABORT, 'An ESTIMATED statistic cannot be added to a published project.');
END;


-- 2.3 -- EXIF stripping, on both routes to a public page.
--
-- Belt and braces alongside rule 1.6: that one guards the media row's own
-- publication, these guard attachment. An asset can reach a public page
-- through a project relation without ever being "published" itself.
CREATE TRIGGER trg_exif_stripped_on_project_media_ins
BEFORE INSERT ON project_media FOR EACH ROW
WHEN COALESCE((SELECT m."exifStripped" FROM media m WHERE m.id = NEW."mediaId"), 0) <> 1
BEGIN
  SELECT RAISE(ABORT, 'This media has not been re-encoded and EXIF-stripped. Aerial and site imagery may carry GPS coordinates.');
END;

CREATE TRIGGER trg_exif_stripped_on_project_media
BEFORE UPDATE ON project_media FOR EACH ROW
WHEN COALESCE((SELECT m."exifStripped" FROM media m WHERE m.id = NEW."mediaId"), 0) <> 1
BEGIN
  SELECT RAISE(ABORT, 'This media has not been re-encoded and EXIF-stripped. Aerial and site imagery may carry GPS coordinates.');
END;

-- The hero image reaches a public page through `projects.heroMediaId`, which
-- bypasses `project_media` entirely — and it is the single most visible image
-- on a project sheet. The original Postgres trigger guarded the less exposed
-- path and missed the more exposed one.
CREATE TRIGGER trg_exif_stripped_on_hero_ins
BEFORE INSERT ON projects FOR EACH ROW
WHEN NEW."heroMediaId" IS NOT NULL
 AND COALESCE((SELECT m."exifStripped" FROM media m WHERE m.id = NEW."heroMediaId"), 0) <> 1
BEGIN
  SELECT RAISE(ABORT, 'The hero media has not been re-encoded and EXIF-stripped.');
END;

CREATE TRIGGER trg_exif_stripped_on_hero
BEFORE UPDATE ON projects FOR EACH ROW
WHEN NEW."heroMediaId" IS NOT NULL
 AND COALESCE((SELECT m."exifStripped" FROM media m WHERE m.id = NEW."heroMediaId"), 0) <> 1
BEGIN
  SELECT RAISE(ABORT, 'The hero media has not been re-encoded and EXIF-stripped.');
END;


-- 2.4 -- Organisation marks are shown only with written rights.
-- Displaying Bangladesh Army, Navy or BGB insignia without permission is a
-- real risk. The safe state is enforced at write time so the renderer cannot
-- get this wrong.
CREATE TRIGGER trg_logo_rights_ins
BEFORE INSERT ON organisations FOR EACH ROW
WHEN NEW."logoMediaId" IS NOT NULL AND NEW."logoUsageRights" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A logo cannot be attached while usage rights are not GRANTED. Seek written permission or use the typographic treatment.');
END;

CREATE TRIGGER trg_logo_rights
BEFORE UPDATE ON organisations FOR EACH ROW
WHEN NEW."logoMediaId" IS NOT NULL AND NEW."logoUsageRights" <> 'GRANTED'
BEGIN
  SELECT RAISE(ABORT, 'A logo cannot be attached while usage rights are not GRANTED. Seek written permission or use the typographic treatment.');
END;


-- =============================================================================
-- 3. AUDIT LOG — APPEND-ONLY
--
-- Under Postgres this was enforced by privilege: the application role could
-- INSERT and SELECT but not UPDATE or DELETE. SQLite has no roles, so it now
-- rests on these two triggers alone.
--
-- That is weaker and worth naming: anything that can open the database file
-- can drop a trigger. It still defeats every route the application itself
-- has, which is what an audit trail is actually for — an audit trail the
-- application can rewrite is not an audit trail.
-- =============================================================================

CREATE TRIGGER trg_audit_log_immutable_upd
BEFORE UPDATE ON audit_log FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'audit_log is append-only. Rows cannot be modified.');
END;

CREATE TRIGGER trg_audit_log_immutable_del
BEFORE DELETE ON audit_log FOR EACH ROW
BEGIN
  SELECT RAISE(ABORT, 'audit_log is append-only. Rows cannot be deleted.');
END;


-- =============================================================================
-- 4. PARTIAL UNIQUE INDEXES
--
-- These enforce uniqueness only among rows that are actually live. That both
-- excludes soft-deleted rows and — more importantly — allows a slug to be
-- reused after its owner is deleted, which a plain unique index would forbid.
-- =============================================================================

DROP INDEX IF EXISTS "projects_slug_locale_key";
CREATE UNIQUE INDEX projects_slug_locale_active
  ON projects ("slug", "locale") WHERE "deletedAt" IS NULL;

DROP INDEX IF EXISTS "articles_slug_locale_key";
CREATE UNIQUE INDEX articles_slug_locale_active
  ON articles ("slug", "locale") WHERE "deletedAt" IS NULL;

DROP INDEX IF EXISTS "capabilities_slug_locale_key";
CREATE UNIQUE INDEX capabilities_slug_locale_active
  ON capabilities ("slug", "locale") WHERE "deletedAt" IS NULL;

-- At most one AS_DRAWN and one AS_BUILT per project, so the comparison slider
-- can never receive an ambiguous pair.
CREATE UNIQUE INDEX project_single_as_drawn
  ON project_media ("projectId") WHERE "mediaRole" = 'AS_DRAWN';

CREATE UNIQUE INDEX project_single_as_built
  ON project_media ("projectId") WHERE "mediaRole" = 'AS_BUILT';

CREATE UNIQUE INDEX project_single_hero
  ON project_media ("projectId") WHERE "mediaRole" = 'HERO';

-- Only one OWNER may exist.
CREATE UNIQUE INDEX single_owner_account
  ON users ("role") WHERE "role" = 'OWNER' AND "deletedAt" IS NULL;

-- The list queries that drive every index page.
CREATE INDEX projects_published_active
  ON projects ("status", "publishedAt" DESC) WHERE "deletedAt" IS NULL;

CREATE INDEX media_active_by_category
  ON media ("category", "createdAt" DESC) WHERE "deletedAt" IS NULL;
