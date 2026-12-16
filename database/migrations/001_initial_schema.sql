-- =============================================================================
-- Alter Central Publishing Platform — Initial PostgreSQL Schema (Migration 001)
-- Target: Supabase PostgreSQL 15+ (portable to any standard PostgreSQL 15+ host)
-- Notes:
--   * All timestamps stored in UTC (TIMESTAMPTZ).
--   * Row-Level Security (RLS) is enabled with default-deny policies so direct
--     client/PostgREST access cannot read or modify tables; all traffic flows
--     through Alter's Express API server.
--   * Run inside a single transaction via psql / Supabase SQL Editor.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Enum Types
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super_admin', 'editor', 'author');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE content_kind AS ENUM ('article', 'essay', 'criticism');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE content_status AS ENUM ('draft', 'review', 'scheduled', 'published', 'updated', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE visual_mode AS ENUM ('photo', 'illustration', 'monochrome');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE accent_tone AS ENUM ('verdigris', 'rust', 'amber', 'indigo', 'ink');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE media_vis AS ENUM ('private', 'public');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE photo_treat AS ENUM ('none', 'mono', 'indigo-duotone');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 2. Shared updated_at Trigger Function
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. Administrator Allowlist & Users (RBAC)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_allowlist (
  email        TEXT PRIMARY KEY CHECK (email = lower(email) AND position('@' IN email) > 1),
  granted_role user_role NOT NULL,
  is_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  notes        TEXT NOT NULL DEFAULT '',
  added_by     UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid      UUID UNIQUE NOT NULL,          -- Supabase auth.users.id
  email         TEXT UNIQUE NOT NULL CHECK (email = lower(email)),
  display_name  TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'author',
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enrolled  BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Deferred FK so admin_allowlist can be seeded before users exist
DO $$ BEGIN
  ALTER TABLE admin_allowlist
    ADD CONSTRAINT fk_admin_allowlist_added_by
    FOREIGN KEY (added_by) REFERENCES users(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 4. Media Library Assets
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_assets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name  TEXT NOT NULL DEFAULT 'private-media'
               CHECK (bucket_name IN ('private-media', 'public-media')),
  storage_key  TEXT UNIQUE NOT NULL,
  visibility   media_vis NOT NULL DEFAULT 'private',
  public_url   TEXT,
  derivatives  JSONB NOT NULL DEFAULT '{}'::jsonb,   -- { thumb, card, hero, og }
  mime_type    TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp', 'image/avif')),
  size_bytes   INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 15728640),
  width        INTEGER CHECK (width IS NULL OR width > 0),
  height       INTEGER CHECK (height IS NULL OR height > 0),
  alt_text     TEXT NOT NULL DEFAULT '',
  caption      TEXT NOT NULL DEFAULT '',
  credit       TEXT NOT NULL DEFAULT '',
  bg_hex       TEXT CHECK (bg_hex IS NULL OR bg_hex ~ '^#[0-9A-Fa-f]{6}$'),
  treatment    photo_treat NOT NULL DEFAULT 'none',
  focal_point  TEXT NOT NULL DEFAULT 'center center',
  uploaded_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  is_legacy    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_public_media_has_url CHECK (
    visibility <> 'public' OR (bucket_name = 'public-media' AND public_url IS NOT NULL)
  )
);

-- -----------------------------------------------------------------------------
-- 5. Authors, Categories & Tags
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS authors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name            TEXT NOT NULL,
  role_title      TEXT NOT NULL DEFAULT '',
  bio             TEXT NOT NULL DEFAULT '',
  avatar_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  social_links    JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  label       TEXT NOT NULL,
  short_label TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  accent_tone accent_tone NOT NULL DEFAULT 'verdigris',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tags (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  label      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. Unified Content Items (Articles, Essays, Criticism)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS content_items (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id             TEXT UNIQUE,                 -- e.g., 'post-movement' for safe idempotent migration
  slug                  TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  content_kind          content_kind NOT NULL DEFAULT 'essay',
  dispatch_number       TEXT,
  category_id           UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  primary_author_id     UUID NOT NULL REFERENCES authors(id) ON DELETE RESTRICT,
  tag_label             TEXT NOT NULL DEFAULT '',
  visual_mode           visual_mode NOT NULL DEFAULT 'photo',

  -- B3 Editorial Headline & Cover
  title                 TEXT NOT NULL CHECK (char_length(title) > 0),
  short_title           TEXT NOT NULL CHECK (char_length(short_title) > 0),
  cover_lines           JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_accent_line     TEXT,
  subtitle              TEXT NOT NULL DEFAULT '',
  excerpt               TEXT NOT NULL DEFAULT '',

  -- Portable Body & Reader Metadata
  body_blocks           JSONB NOT NULL DEFAULT '[]'::jsonb,
  body_markdown         TEXT NOT NULL DEFAULT '',
  body_headings         JSONB NOT NULL DEFAULT '[]'::jsonb,
  stats                 JSONB NOT NULL DEFAULT '[]'::jsonb,
  sources               JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Visual Plates
  hero_media_id         UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  illustration_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  inset_media_id        UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  inset_meta            JSONB,

  -- Editorial Flags & Notes
  read_time_minutes     INTEGER NOT NULL DEFAULT 5 CHECK (read_time_minutes >= 1 AND read_time_minutes <= 240),
  featured              BOOLEAN NOT NULL DEFAULT FALSE,
  sensitivity_note      TEXT,
  as_of_note            TEXT,

  -- Lifecycle & Optimistic Concurrency
  status                content_status NOT NULL DEFAULT 'draft',
  version               INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  published_at          TIMESTAMPTZ,
  first_published_at    TIMESTAMPTZ,
  scheduled_for         TIMESTAMPTZ,
  archived_at           TIMESTAMPTZ,
  created_by            UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_by            UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- SEO
  seo_title             TEXT,
  seo_description       TEXT,
  og_media_id           UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  canonical_url         TEXT,
  noindex               BOOLEAN NOT NULL DEFAULT FALSE,

  -- Search
  search_keywords       TEXT NOT NULL DEFAULT '',
  search_tsv            TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(short_title, '') || ' ' || coalesce(subtitle, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(excerpt, '') || ' ' || coalesce(search_keywords, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(body_markdown, '')), 'D')
  ) STORED,

  CONSTRAINT chk_published_has_date CHECK (
    status NOT IN ('published', 'updated') OR published_at IS NOT NULL
  ),
  CONSTRAINT chk_scheduled_has_future_slot CHECK (
    status <> 'scheduled' OR scheduled_for IS NOT NULL
  )
);

CREATE TABLE IF NOT EXISTS content_tags (
  content_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  tag_id     UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (content_id, tag_id)
);

-- -----------------------------------------------------------------------------
-- 7. Immutable Content Revisions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS content_revisions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id     UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL CHECK (version_number >= 1),
  status_at_save content_status NOT NULL,
  title          TEXT NOT NULL,
  body_blocks    JSONB NOT NULL,
  body_markdown  TEXT NOT NULL,
  meta_snapshot  JSONB NOT NULL DEFAULT '{}'::jsonb,
  change_summary TEXT NOT NULL DEFAULT '',
  created_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (content_id, version_number)
);

-- -----------------------------------------------------------------------------
-- 8. Publication Settings (Singleton Row id = 1)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS publication_settings (
  id                   SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name            TEXT NOT NULL DEFAULT 'Alter',
  tagline              TEXT NOT NULL DEFAULT 'Independent dispatches and essays on education, society, policy, and culture.',
  sub_tagline          TEXT NOT NULL DEFAULT 'A sanctuary for focused reading in Bangladesh and South Asia.',
  copyright_line       TEXT NOT NULL DEFAULT '© Alter. An Editorial of Naz.',
  default_og_media_id  UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  featured_content_id  UUID REFERENCES content_items(id) ON DELETE SET NULL,
  rss_enabled          BOOLEAN NOT NULL DEFAULT FALSE,
  public_cache_ttl_sec INTEGER NOT NULL DEFAULT 300 CHECK (public_cache_ttl_sec >= 0 AND public_cache_ttl_sec <= 86400),
  updated_by           UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 9. Cross-Platform Delta Sync Log & Admin Audit Log
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sync_events (
  seq         BIGSERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('content', 'category', 'tag', 'author', 'settings', 'media')),
  entity_id   UUID NOT NULL,
  slug        TEXT,
  event_type  TEXT NOT NULL CHECK (event_type IN ('upsert', 'tombstone')),
  version     INTEGER,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_email TEXT,
  actor_role  user_role,
  action      TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id   UUID,
  details     JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 10. Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_content_public_feed
  ON content_items (published_at DESC, id)
  WHERE status IN ('published', 'updated');

CREATE INDEX IF NOT EXISTS idx_content_category_public
  ON content_items (category_id, published_at DESC)
  WHERE status IN ('published', 'updated');

CREATE INDEX IF NOT EXISTS idx_content_kind_public
  ON content_items (content_kind, published_at DESC)
  WHERE status IN ('published', 'updated');

CREATE INDEX IF NOT EXISTS idx_content_featured_public
  ON content_items (featured, published_at DESC)
  WHERE status IN ('published', 'updated');

CREATE INDEX IF NOT EXISTS idx_content_scheduled_due
  ON content_items (scheduled_for ASC)
  WHERE status = 'scheduled' AND scheduled_for IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_content_admin_status
  ON content_items (status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_content_search_tsv
  ON content_items USING GIN (search_tsv);

CREATE INDEX IF NOT EXISTS idx_content_tags_tag_id
  ON content_tags (tag_id);

CREATE INDEX IF NOT EXISTS idx_revisions_content_ver
  ON content_revisions (content_id, version_number DESC);

CREATE INDEX IF NOT EXISTS idx_sync_events_entity
  ON sync_events (entity_type, entity_id, seq DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON audit_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_media_visibility
  ON media_assets (visibility, created_at DESC);

-- -----------------------------------------------------------------------------
-- 11. updated_at Triggers
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TRIGGER trg_admin_allowlist_updated_at BEFORE UPDATE ON admin_allowlist
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_media_assets_updated_at BEFORE UPDATE ON media_assets
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_authors_updated_at BEFORE UPDATE ON authors
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_content_items_updated_at BEFORE UPDATE ON content_items
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER trg_publication_settings_updated_at BEFORE UPDATE ON publication_settings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- 12. Row-Level Security (Default Deny for Direct Client/PostgREST Access)
-- All application traffic goes through Alter's Express API server.
-- -----------------------------------------------------------------------------
ALTER TABLE admin_allowlist      ENABLE ROW LEVEL SECURITY;
ALTER TABLE users                ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets         ENABLE ROW LEVEL SECURITY;
ALTER TABLE authors              ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories           ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items        ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_tags         ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_revisions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE publication_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs           ENABLE ROW LEVEL SECURITY;

-- Note: With RLS enabled and zero permissive policies for anon/authenticated,
-- Supabase PostgREST denies all direct browser reads/writes by default.
-- Only the trusted server-side Postgres connection / service_role bypasses RLS.

COMMIT;
