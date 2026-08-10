-- Two-phase second-factor enrolment.
--
-- `totpEnabledAt` records that a second factor works. It does NOT record that
-- the user has their recovery codes, and conflating the two lost them: the
-- admin unlocked the moment the code verified, the enrolment screen was
-- replaced by the page the user had originally asked for, and the ten codes —
-- which exist in plaintext for exactly one render and are stored only as
-- hashes — went with it.
--
-- Null while the codes are outstanding. The gate stays up until it is set.
ALTER TABLE "users" ADD COLUMN "recoveryCodesAcknowledgedAt" TIMESTAMP(3);

-- Accounts that already have a working second factor are treated as having
-- acknowledged, rather than being sent back through enrolment on next sign-in.
-- Backfilling the enrolment time is the honest value: it is when they were
-- last shown, under the previous one-phase flow.
UPDATE "users"
   SET "recoveryCodesAcknowledgedAt" = "totpEnabledAt"
 WHERE "totpEnabledAt" IS NOT NULL;
