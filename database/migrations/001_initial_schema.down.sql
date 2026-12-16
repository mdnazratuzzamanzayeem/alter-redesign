-- =============================================================================
-- Alter Central Publishing Platform — Rollback Migration 001
-- WARNING: Destroys all tables and data created by 001_initial_schema.sql.
-- Only run on disposable dev/staging databases or after a verified pg_dump backup.
-- =============================================================================

BEGIN;

DROP TABLE IF EXISTS audit_logs           CASCADE;
DROP TABLE IF EXISTS sync_events          CASCADE;
DROP TABLE IF EXISTS publication_settings CASCADE;
DROP TABLE IF EXISTS content_revisions    CASCADE;
DROP TABLE IF EXISTS content_tags         CASCADE;
DROP TABLE IF EXISTS content_items        CASCADE;
DROP TABLE IF EXISTS tags                 CASCADE;
DROP TABLE IF EXISTS categories           CASCADE;
DROP TABLE IF EXISTS authors              CASCADE;
DROP TABLE IF EXISTS media_assets         CASCADE;
DROP TABLE IF EXISTS admin_allowlist      CASCADE;
DROP TABLE IF EXISTS users                CASCADE;

DROP FUNCTION IF EXISTS set_updated_at() CASCADE;

DROP TYPE IF EXISTS photo_treat    CASCADE;
DROP TYPE IF EXISTS media_vis      CASCADE;
DROP TYPE IF EXISTS accent_tone    CASCADE;
DROP TYPE IF EXISTS visual_mode    CASCADE;
DROP TYPE IF EXISTS content_status CASCADE;
DROP TYPE IF EXISTS content_kind   CASCADE;
DROP TYPE IF EXISTS user_role      CASCADE;

COMMIT;
