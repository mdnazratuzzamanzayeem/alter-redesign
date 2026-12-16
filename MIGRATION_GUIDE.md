# Alter — Legacy Content Migration Guide

All 4 existing essays, 3 categories, and 5 WebP editorial plates are preserved verbatim via repeatable scripts in `/scripts/`.

## 1. Migration Pipeline
1. **Export existing React articles & metadata to JSON (no DB required):**
   ```bash
   npm run migrate:export
   ```
   Generates `database/seed/legacy_content.json` with SHA-256 checksums, structured `body_blocks`, canonical `body_markdown`, and precomputed H2/H3 `body_headings`.

2. **Validate payload without writing to PostgreSQL:**
   ```bash
   npm run migrate:dry-run
   ```
   Verifies all 4 essays exist, block/heading counts are non-zero, and corrected numbers (`41.17%`, `68,157`) in `post-collapse` remain intact.

3. **Apply SQL schema migrations in Supabase SQL Editor (in order):**
   - `database/migrations/001_initial_schema.sql`
   - `database/migrations/002_auth_allowlist_hook.sql`
   - `database/migrations/003_storage_buckets.sql`

4. **Seed initial administrator & migrate content (idempotent, transactional):**
   ```bash
   INITIAL_ADMIN_EMAIL=you@gmail.com npm run migrate:run
   ```
   - Uses `ON CONFLICT DO NOTHING` on `categories`, `authors`, `media_assets`, `content_items`, `content_revisions`, and `publication_settings` — **never overwrites or deletes existing editorial edits**.
   - Uploads the 5 WebP plates to `public-media/legacy/` with `upsert: false`.

5. **Verify 1:1 database parity:**
   ```bash
   npm run migrate:verify
   ```
   Compares every essay slug, block count, heading count, initial revision row, category count, and legacy media count against `database/seed/legacy_content.json`.

## 2. Preserved Content Inventory
| Legacy ID | Slug | Dispatch | Category | Media |
| --- | --- | --- | --- | --- |
| `post-movement` | `the-country-half-its-people-cannot-freely-move-through` | `04` | `society` | `walkway-mono.webp` |
| `post-period` | `why-does-half-the-population-bleed-in-silence` | `03` | `society` | `period-crescent.webp` |
| `post-tabs` | `free-tabs-for-ssc-toppers` | `02` | `policy` | `tabs-exploded.webp` |
| `post-collapse` | `the-silent-collapse` | `01` | `education` | `exam-hall.webp`, `exam-papers.webp` |

## 3. Rollback Procedures
- **Safe dev-only full schema rollback:** Execute `database/migrations/001_initial_schema.down.sql` **only on disposable dev/staging databases** or immediately after confirming a valid `pg_dump` backup.
- **Rolling back only unedited seeded records:** Before editing any post in Studio, you may remove seeded rows matching `legacy_id IS NOT NULL AND version = 1` inside a transaction (`DELETE FROM content_items WHERE legacy_id IS NOT NULL AND version = 1;`). Never run destructive deletes on live content without a verified backup.
- **Production recovery:** Restore the latest verified dump via `scripts/restore-db.sh` (see `BACKUP_STRATEGY.md`).
