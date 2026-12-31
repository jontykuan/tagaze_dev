-- Purely additive migration for wiring-01a (K 2026-12-31 Ruling 3):
-- Freezes party member snapshots at mission dispatch time; NULL for legacy in_progress rows.
ALTER TABLE "MissionSession" ADD COLUMN "memberSnapshotsJson" TEXT;
