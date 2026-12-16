# Alter — Database Schema Reference

**Engine:** Supabase PostgreSQL 15+ (portable to any standard PostgreSQL 15+ host)  
**Migrations:**
- `database/migrations/001_initial_schema.sql` — Core tables, enums, constraints, indexes, triggers, default-deny RLS
- `database/migrations/001_initial_schema.down.sql` — Full rollback script (dev/staging only)
- `database/migrations/002_auth_allowlist_hook.sql` — Supabase **Before User Created** Google SSO allowlist hook
- `database/migrations/003_storage_buckets.sql` — `private-media` & `public-media` bucket bootstrap

## Enum Types
| Enum | Values |
| --- | --- |
| `user_role` | `super_admin`, `editor`, `author` |
| `content_kind` | `article`, `essay`, `criticism` |
| `content_status` | `draft`, `review`, `scheduled`, `published`, `updated`, `archived` |
| `visual_mode` | `photo`, `illustration`, `monochrome` |
| `accent_tone` | `verdigris`, `rust`, `amber`, `indigo`, `ink` |
| `media_vis` | `private`, `public` |
| `photo_treat` | `none`, `mono`, `indigo-duotone` |

## Tables & Relationships
| Table | Purpose | Key Constraints & Relations |
| --- | --- | --- |
| `admin_allowlist` | Explicit Google SSO email gatekeeper | PK `email` (lowercased), `granted_role`, `is_enabled`, deferred FK `added_by → users(id)` |
| `users` | Authenticated admins/editors (RBAC) | `auth_uid UNIQUE` (Supabase `auth.users.id`), `email UNIQUE`, `role`, `is_active`, `mfa_enrolled` |
| `media_assets` | Editorial images & illustrations | `bucket_name IN ('private-media','public-media')`, `storage_key UNIQUE`, `mime_type` allowlist, max 15 MB, `bg_hex` check, `public_url` required when `visibility = 'public'` |
| `authors` | Public editorial bylines | `slug UNIQUE`, decoupled from login accounts, `avatar_media_id → media_assets(id)` |
| `categories` | Editorial beats (`society`, `policy`, `education`) | `slug UNIQUE`, `accent_tone`, `sort_order`, `is_active` |
| `tags` | Free-form cross-beat topics | `slug UNIQUE`, `label` |
| `content_items` | Unified table for Articles, Essays & Criticism | `legacy_id UNIQUE`, `slug UNIQUE`, FK `category_id`, FK `primary_author_id`, media FKs, `body_blocks JSONB`, `body_markdown`, `body_headings JSONB`, `stats JSONB`, `sources JSONB`, `search_tsv` stored generated `TSVECTOR`, optimistic `version`, lifecycle checks (`published_at` required when live; `scheduled_for` required when scheduled) |
| `content_tags` | Many-to-many join | Composite PK `(content_id, tag_id)` with `ON DELETE CASCADE` |
| `content_revisions` | Immutable version history | `UNIQUE (content_id, version_number)`, stores full `body_blocks`, `body_markdown`, `meta_snapshot` |
| `publication_settings` | Singleton publication config | `id = 1 CHECK (id = 1)`, `copyright_line`, `featured_content_id`, `public_cache_ttl_sec` |
| `sync_events` | Cross-platform delta sync cursor | Monotonic `seq BIGSERIAL`, `event_type IN ('upsert','tombstone')` |
| `audit_logs` | Immutable admin action & auth log | Tracks `actor_id`, `actor_email`, `actor_role`, `action`, `entity_type`, `entity_id`, `details`, `ip_address` |

## Key Indexes
- `idx_content_public_feed` — partial index on `(published_at DESC, id) WHERE status IN ('published', 'updated')`
- `idx_content_category_public` — partial index by category for published feed
- `idx_content_kind_public` — partial index by `article | essay | criticism`
- `idx_content_featured_public` — partial index for homepage lead selection
- `idx_content_scheduled_due` — partial index on `scheduled_for ASC WHERE status = 'scheduled'`
- `idx_content_search_tsv` — `GIN` index on generated `search_tsv`
- `idx_revisions_content_ver`, `idx_sync_events_entity`, `idx_audit_logs_created_at`, `idx_media_visibility`

## Row-Level Security (RLS)
Every table in `public` has `ENABLE ROW LEVEL SECURITY` with **zero permissive policies** for `anon` or `authenticated`. Direct browser PostgREST queries are denied by default; only Alter's Express API server accesses the database.
