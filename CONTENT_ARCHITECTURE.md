# Alter — Centralised Publishing & Cross-Platform Content Architecture

**Status:** Approved Decisions Recorded — Ready for Incompatibility Review Before Implementation  
**Design Identity:** B3 — Contemporary Graphic Expression (must remain preserved across all clients)  
**Target Platforms:** Web, Android, iOS, Windows, macOS  
**Confirmed Stack:** **Supabase** (PostgreSQL + Auth + Storage, Free-Tier First) + **Retained & Adapted Express API** (`server.ts`) + **Separate `studio.<domain>` Admin Deployment**  
**Companion Doc:** See [`HOSTING_ARCHITECTURE.md`](./HOSTING_ARCHITECTURE.md) for deployment topology, free-tier caps, billing traps, backups, exit portability, and technical incompatibilities.

---

## 1. Executive Summary & Locked Decisions

Alter operates as a **single-source, multi-platform digital publication**. Every piece of journalism—**Article**, **Essay**, or **Criticism**—is authored, reviewed, scheduled, published, updated, and archived **once** inside the private **Alter Studio** (`studio.<domain>`) and distributed to Web, Android, iOS, Windows, and macOS from one central REST API backed by Supabase PostgreSQL.

### Final Architectural Decisions
1. **Hosting & Data Platform — Supabase (Free-Tier First, Portable):**
   - **Database:** Supabase PostgreSQL (canonical relational source of truth).
   - **Authentication:** Supabase Auth (Google OAuth SSO + TOTP MFA).
   - **Media Storage:** Supabase Storage (`private-media` & `public-media` buckets).
   - **Portability:** Zero direct database or Supabase-table queries from Web, Android, iOS, Windows, or macOS clients. All clients talk exclusively to Alter's versioned Express REST API so Alter can swap Postgres/Storage/Auth providers later with **backend-only changes**.
2. **Admin Isolation — Separate Subdomain & Deployment (`studio.<domain>`):**
   - Lives inside the same repository initially (`studio/` + `vite.studio.config.ts`).
   - Built into an independent bundle (`dist-studio/`) and deployed separately to `studio.<domain>`.
   - Zero Admin Studio code, routes, or links ever ship inside the public website bundle (`dist/`).
3. **Admin Authentication — Google SSO + Allowlist + Mandatory TOTP MFA:**
   - Google OAuth sign-in only (no email/password authentication in v1).
   - Explicit server-side administrator email/account allowlisting (`admin_allowlist` table).
   - Mandatory TOTP-based MFA (`aal2` enforced strictly on every `/api/admin/v1/*` endpoint — `aal1` tokens are rejected).
   - Server-side role verification against PostgreSQL `users.role` on every admin request.
4. **Backend Strategy — Retain & Adapt Existing Express Server (`server.ts`):**
   - Detailed evaluation in Section 3 below.

---

## 2. Current-State Assessment (Repository Inventory)

| Layer | Current Implementation | Target State |
| --- | --- | --- |
| **Frontend Runtime** | React 19 + TypeScript + Vite 8 + Tailwind CSS v4 (`src/`). | Preserved verbatim for public site; shared B3 UI tokens & `EditorialBlockRenderer` reused by Alter Studio preview. |
| **Content Metadata** | Hardcoded array in `src/data/essays.ts` (4 essays, 3 categories). | Migrated into Supabase PostgreSQL (`content_items`, `categories`, `authors`, `tags`). |
| **Article Bodies** | 4 static JSX files in `src/components/articles/ArticlePost*.tsx`. | Converted into platform-agnostic `body_blocks` JSONB + canonical `body_markdown`. |
| **Media Assets** | 5 bundled WebP files in `src/assets/images/`. | Migrated into Supabase Storage `public-media` bucket + `media_assets` table with static responsive WebP derivatives. |
| **Backend Server** | `server.ts` (Express 4 + Vite middleware in dev, static `dist/` in prod, `GET /api/health`). | Retained & adapted into central API server (`/api/v1/*` public + `/api/admin/v1/*` protected + scheduled publish worker). |
| **Admin Dashboard** | None. | Independent React + TS entry (`studio/index.html`, `src-studio/`) deployed separately to `studio.<domain>`. |

---

## 3. Express Backend (`server.ts`) Evaluation: Retain & Adapt vs. Remove

### Options Evaluated
- **Option 1 — Remove Express and call Supabase directly from browsers/apps:**
  - *Pros:* Fewer moving parts initially; zero Node server to host.
  - *Cons:* Leaks database shape/table coupling into all 5 platform apps (Web, Android, iOS, Windows, macOS); makes migrating off Supabase painful; cannot safely run atomic multi-table publish + media-promotion + `sync_events` transactions from a client; cannot run `sharp` WebP derivative generation (forces paid Supabase Image Transformations!); harder to enforce uniform rate limiting, `ETag` caching, preview JWT signing, and strict allowlist + `aal2` checks in one audited layer.
- **Option 2 — Replace Express with Supabase Edge Functions (Deno):**
  - *Pros:* Hosted inside Supabase free tier (500K invocations/mo).
  - *Cons:* Requires rewriting existing TypeScript/Node backend to Deno; cold-start and CPU limits hinder `sharp` image processing; increases vendor lock-in to Supabase runtime conventions.
- **Option 3 — Retain & Adapt Existing Express (`server.ts`) *(Selected)*:**
  - *Pros:*
    1. Preserves the repository's existing TypeScript/Express stack and local dev flow.
    2. Isolates `SUPABASE_SERVICE_ROLE_KEY`, DB pool credentials, preview JWT signing secret, and allowlist enforcement **100% server-side**.
    3. Gives **Web, Android, iOS, Windows, and macOS** one vendor-independent, versioned REST API contract (`/api/v1/*`).
    4. Runs free open-source `sharp` WebP resizing server-side, completely avoiding Supabase's **Pro-only** Image Transformations fee.
    5. Performs atomic publish/schedule/archive/restore transactions alongside `sync_events`, `content_revisions`, and `audit_logs`.
    6. Supports standard HTTP `ETag`, `Cache-Control`, `helmet`, strict CORS, and `express-rate-limit`.
    7. Makes future migration away from Supabase a **single-layer backend swap** with zero client app rewrites.
  - *Action Needed for Production:* Add a lightweight build step (`esbuild`/`tsc`) so production runs compiled JavaScript (`node dist-server/server.js`) instead of `tsx server.ts` for lower RAM usage and faster cold starts.

**Decision:** **Retain and adapt `server.ts`.**

---

## 4. System Architecture

```text
  ┌──────────────────────────┐         ┌──────────────────────────────┐
  │ Public Website           │         │ Alter Studio (Admin CMS)     │
  │ alter.<domain>           │         │ studio.<domain>              │
  │ React + Vite (dist/)     │         │ React + Vite (dist-studio/)  │
  │ Public B3 SPA (NO admin) │         │ Google SSO + TOTP MFA        │
  └────────────┬─────────────┘         │ (noindex, strict CSP)        │
               │                       └──────────────┬───────────────┘
               │ HTTPS (public)                       │ HTTPS + Bearer JWT (aal2)
               ▼                                      ▼
  ┌───────────────────────────────────────────────────────────────────┐
  │             Central Express API Server (api.<domain>)             │
  │  Public Read API:  /api/v1/*   (published/updated ONLY, cached)   │
  │  Protected Admin:  /api/admin/v1/* (JWT + allowlist + aal2 + RBAC)│
  │  Media Processor:  sharp static WebP derivatives (zero paid APIs) │
  │  Scheduler Worker: promotes due 'scheduled' items atomically      │
  └──────┬─────────────────────┬──────────────────────┬───────────────┘
         │                     │                      │
         ▼                     ▼                      ▼
  ┌────────────────┐  ┌──────────────────┐  ┌────────────────────────┐
  │ Supabase Auth  │  │ Supabase Postgres│  │ Supabase Storage       │
  │ Google OAuth   │  │ Supavisor Pooler │  │ private-media (drafts) │
  │ TOTP MFA (free)│  │ RLS Enabled      │  │ public-media (live)    │
  └────────────────┘  └──────────────────┘  └──────────┬─────────────┘
                                                       │
               ┌───────────────────────────────────────┘
               │ CDN / Immutable Cache Headers
               ▼
  [ Web SPA ]   [ Android ]   [ iOS ]   [ Windows ]   [ macOS ]
   (IndexedDB)   (Room)       (SwiftData) (SQLite)     (SQLite)
```

---

## 5. Central Database Schema (Supabase PostgreSQL)

All tables live in the `public` schema with **Row-Level Security (RLS) enabled and default-deny** for `anon`/`authenticated` Supabase roles. Because all reads/writes go through the Express API (using a dedicated server DB pool or service role strictly server-side), direct browser/PostgREST access to tables is locked down as defense in depth.

### 5.1 Enums
```sql
CREATE TYPE user_role      AS ENUM ('super_admin', 'editor', 'author');
CREATE TYPE content_kind   AS ENUM ('article', 'essay', 'criticism');
CREATE TYPE content_status AS ENUM ('draft', 'review', 'scheduled', 'published', 'updated', 'archived');
CREATE TYPE visual_mode    AS ENUM ('photo', 'illustration', 'monochrome');
CREATE TYPE accent_tone    AS ENUM ('verdigris', 'rust', 'amber', 'indigo', 'ink');
CREATE TYPE media_vis      AS ENUM ('private', 'public');
CREATE TYPE photo_treat    AS ENUM ('none', 'mono', 'indigo-duotone');
```

### 5.2 Authentication, Allowlist & RBAC Tables

#### `admin_allowlist` (Explicit Google SSO Gatekeeper)
Only emails present and `is_enabled = true` here may complete admin onboarding or access Alter Studio.
```sql
CREATE TABLE admin_allowlist (
  email        TEXT PRIMARY KEY,            -- Lowercased Google email
  granted_role user_role NOT NULL,          -- Role assigned on first verified sign-in
  is_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  notes        TEXT,
  added_by     UUID,                        -- FK -> users(id) ON DELETE SET NULL
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

#### `users` (Linked to `auth.users.id` — never exposed publicly)
```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_uid        UUID UNIQUE NOT NULL,     -- Supabase auth.users.id
  email           TEXT UNIQUE NOT NULL,
  display_name    TEXT NOT NULL,
  role            user_role NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  mfa_enrolled    BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 5.3 Editorial Content Tables

#### `authors` (Public editorial bylines — decoupled from login accounts)
```sql
CREATE TABLE authors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT UNIQUE NOT NULL,
  name            TEXT NOT NULL,
  role_title      TEXT,
  bio             TEXT,
  avatar_media_id UUID,                     -- FK -> media_assets(id) ON DELETE SET NULL
  social_links    JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

#### `categories`
```sql
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT UNIQUE NOT NULL,         -- 'society', 'policy', 'education'
  label       TEXT NOT NULL,                -- 'Society & Rights'
  short_label TEXT NOT NULL,                -- 'Society'
  description TEXT NOT NULL DEFAULT '',
  accent_tone accent_tone NOT NULL DEFAULT 'verdigris',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

#### `tags` & `content_tags`
```sql
CREATE TABLE tags (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       TEXT UNIQUE NOT NULL,
  label      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE content_tags (
  content_id UUID NOT NULL,
  tag_id     UUID NOT NULL,
  PRIMARY KEY (content_id, tag_id)
);
```

#### `media_assets`
```sql
CREATE TABLE media_assets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name  TEXT NOT NULL DEFAULT 'private-media', -- 'private-media' | 'public-media'
  storage_key  TEXT UNIQUE NOT NULL,
  visibility   media_vis NOT NULL DEFAULT 'private',
  public_url   TEXT,                        -- Populated once promoted to public-media
  derivatives  JSONB NOT NULL DEFAULT '{}'::jsonb, -- Pre-generated { thumb, card, hero, og } WebP keys/URLs
  mime_type    TEXT NOT NULL,
  size_bytes   INTEGER NOT NULL,
  width        INTEGER,
  height       INTEGER,
  alt_text     TEXT NOT NULL DEFAULT '',
  caption      TEXT NOT NULL DEFAULT '',
  credit       TEXT NOT NULL DEFAULT '',
  bg_hex       TEXT,
  treatment    photo_treat NOT NULL DEFAULT 'none',
  focal_point  TEXT DEFAULT 'center center',
  uploaded_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

#### `content_items` (Unified for Articles, Essays, and Criticism)
```sql
CREATE TABLE content_items (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  TEXT UNIQUE NOT NULL,
  content_kind          content_kind NOT NULL DEFAULT 'essay',
  dispatch_number       TEXT,
  category_id           UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  primary_author_id     UUID NOT NULL REFERENCES authors(id) ON DELETE RESTRICT,
  tag_label             TEXT NOT NULL DEFAULT '',
  visual_mode           visual_mode NOT NULL DEFAULT 'photo',

  -- B3 headline & cover settings
  title                 TEXT NOT NULL,
  short_title           TEXT NOT NULL,
  cover_lines           JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_accent_line     TEXT,
  subtitle              TEXT NOT NULL DEFAULT '',
  excerpt               TEXT NOT NULL DEFAULT '',

  -- Portable body & precomputed reader metadata
  body_blocks           JSONB NOT NULL DEFAULT '[]'::jsonb,
  body_markdown         TEXT NOT NULL DEFAULT '',
  body_headings         JSONB NOT NULL DEFAULT '[]'::jsonb, -- Precomputed H2/H3 TOC tree
  stats                 JSONB NOT NULL DEFAULT '[]'::jsonb,
  sources               JSONB NOT NULL DEFAULT '[]'::jsonb,

  -- Visual plates
  hero_media_id         UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  illustration_media_id UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  inset_media_id        UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  inset_meta            JSONB,

  -- Editorial notes & flags
  read_time_minutes     INTEGER NOT NULL DEFAULT 5,
  featured              BOOLEAN NOT NULL DEFAULT FALSE,
  sensitivity_note      TEXT,
  as_of_note            TEXT,

  -- Lifecycle & optimistic locking
  status                content_status NOT NULL DEFAULT 'draft',
  version               INTEGER NOT NULL DEFAULT 1,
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

  -- Full-text search
  search_keywords       TEXT NOT NULL DEFAULT '',
  search_tsv            TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(short_title, '') || ' ' || coalesce(subtitle, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(excerpt, '') || ' ' || coalesce(search_keywords, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(body_markdown, '')), 'D')
  ) STORED
);

CREATE INDEX idx_content_public_feed
  ON content_items (published_at DESC, id)
  WHERE status IN ('published', 'updated');

CREATE INDEX idx_content_category_public
  ON content_items (category_id, published_at DESC)
  WHERE status IN ('published', 'updated');

CREATE INDEX idx_content_kind_public
  ON content_items (content_kind, published_at DESC)
  WHERE status IN ('published', 'updated');

CREATE INDEX idx_content_scheduled_due
  ON content_items (scheduled_for ASC)
  WHERE status = 'scheduled' AND scheduled_for IS NOT NULL;

CREATE INDEX idx_content_search_tsv ON content_items USING GIN (search_tsv);
```

#### `content_revisions`, `publication_settings`, `sync_events`, `audit_logs`
```sql
CREATE TABLE content_revisions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id     UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  status_at_save content_status NOT NULL,
  title          TEXT NOT NULL,
  body_blocks    JSONB NOT NULL,
  body_markdown  TEXT NOT NULL,
  meta_snapshot  JSONB NOT NULL,
  change_summary TEXT NOT NULL DEFAULT '',
  created_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (content_id, version_number)
);

CREATE TABLE publication_settings (
  id                   SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name            TEXT NOT NULL DEFAULT 'Alter',
  tagline              TEXT NOT NULL,
  sub_tagline          TEXT NOT NULL,
  copyright_line       TEXT NOT NULL DEFAULT '© Alter. An Editorial of Naz.',
  default_og_media_id  UUID REFERENCES media_assets(id) ON DELETE SET NULL,
  featured_content_id  UUID REFERENCES content_items(id) ON DELETE SET NULL,
  rss_enabled          BOOLEAN NOT NULL DEFAULT FALSE,
  public_cache_ttl_sec INTEGER NOT NULL DEFAULT 300,
  updated_by           UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sync_events (
  seq         BIGSERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL,                -- 'content' | 'category' | 'settings' | 'media'
  entity_id   UUID NOT NULL,
  slug        TEXT,
  event_type  TEXT NOT NULL,                -- 'upsert' | 'tombstone'
  version     INTEGER,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_role  user_role,
  action      TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id   UUID,
  details     JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

> **Note on Supavisor & Portability:** Because this uses pure PostgreSQL (no Supabase-only column types or triggers required for app logic), the exact schema runs on any standard PostgreSQL 15+ host. When connecting from Express over IPv4 via Supabase's Transaction Pooler (port `6543`), disable prepared statements (`prepare: false`).

---

## 6. Structured Content Block Schema & Editor

Body content is stored as typed JSON blocks (`body_blocks`) plus canonical Markdown (`body_markdown`), allowing Web, Android, iOS, Windows, and macOS to render native B3 editorial layouts without scraping HTML:

- `paragraph` (inline links, bold, italic, code)
- `heading` (`level: 2 | 3`, deterministic `anchor` for the clickable Contents rail)
- `quote` (text + attribution)
- `list` (`bullet | ordered`)
- `image` (`mediaId`, caption, credit, `mono | indigo-duotone | none`, `rect | arch`)
- `illustration` (`mediaId`, `bgHex`, caption, credit)
- `chart` (`sparkline | bar | comparison`, title, sourceNote, B3 accent token, series data)
- `table` (headers, rows, highlightColumn, caption)
- `callout` (`note | warning | source`)

### Editor (Alter Studio)
- **Tiptap (ProseMirror)** rich-text editor with Markdown toggle/import/export and slash commands.
- **No coding required:** forms for categories, tags, author bio, dispatch number, cover lines, stats strip, source citations, SEO metadata, and media credits.
- **Optimistic locking & autosave:** Debounced draft saves include `expectedVersion` (`409 VERSION_CONFLICT` if edited elsewhere).
- **Live B3 Preview:** Renders the exact public `ArticlePage` + `EditorialBlockRenderer` via a short-lived signed preview token (15-min expiry).

---

## 7. Content Lifecycle & Publishing Workflow

`Draft → Review → Scheduled → Published → Updated | Archived`

- **Unpublished Isolation:** Every `/api/v1/*` query enforces `status IN ('published', 'updated')`. Drafts, reviews, scheduled posts, and archived items return `404`.
- **Atomic Publish Transaction:** Promotes linked media from `private-media` → `public-media`, recomputes `body_headings` & `read_time_minutes`, updates timestamps/status, writes a `content_revisions` snapshot, appends `sync_events` (`upsert`), and logs to `audit_logs`.
- **Scheduled Publications:** Triggered via Supabase `pg_cron` (free tier) or Express/external cron calling an authenticated internal endpoint using `FOR UPDATE SKIP LOCKED` to avoid duplicate publishing. (See `HOSTING_ARCHITECTURE.md` regarding Free Tier 7-day inactivity pause.)
- **Revisions & Restore:** Restoring revision `vN` creates a new forward revision `v(current+1)` — history is never deleted.
- **Archiving:** Moves status to `archived` and emits a `sync_events` **`tombstone`** event so offline mobile/desktop apps remove the item on next sync.

---

## 8. Shared Cross-Platform Content API

### Public Read-Only API (`/api/v1/*`) — Used by Web, Android, iOS, Windows, macOS
| Method & Endpoint | Purpose | Caching |
| --- | --- | --- |
| `GET /api/v1/meta` | Site settings, latest `seq` cursor, active categories & counts | `s-maxage=300, swr=600` + `ETag` |
| `GET /api/v1/featured` | Lead hero dispatch + next 3 unique dispatches | `s-maxage=120, swr=300` + `ETag` |
| `GET /api/v1/content` | Paginated published feed (`kind`, `category`, `tag`, `featured`, `cursor`, `limit`) | `s-maxage=120, swr=300` + `ETag` |
| `GET /api/v1/content/:slug` | Full article payload (blocks, headings, stats, sources, media, SEO) + related | `s-maxage=300, swr=600` + `ETag` |
| `GET /api/v1/content/:slug/related` | Related published items | `s-maxage=300` |
| `GET /api/v1/categories` | Active categories with published counts | `s-maxage=600` |
| `GET /api/v1/tags` | Public tags with counts | `s-maxage=600` |
| `GET /api/v1/search?q=...` | PostgreSQL FTS search (`websearch_to_tsquery`) | `s-maxage=60`, rate-limited |
| `GET /api/v1/media/:id` | Public media URLs + pre-generated WebP derivatives | `max-age=3600, immutable` |
| `GET /api/v1/sync?since_seq=N` | Delta sync feed (`upserts[]`, `tombstones[]`, `latestSeq`, `hasMore`) | `max-age=15` |
| `GET /api/v1/preview?token=...` | Signed short-lived unpublished preview | `private, no-store` |

### Protected Admin API (`/api/admin/v1/*`) — Used ONLY by `studio.<domain>`
Every route runs middleware chain:  
`rateLimit → verifySupabaseJwt → requireAllowlistActive → requireMfaAal2 → requireRole(...) → zodValidate → handler → auditLog`

Endpoints cover: `/overview`, `/content` CRUD (Articles, Essays, Criticism), lifecycle transitions (`/submit-review`, `/request-changes`, `/schedule`, `/publish`, `/archive`, `/preview-token`), `/revisions` + `/restore`, `/categories`, `/tags`, `/authors`, `/media` (server-processed `sharp` WebP uploads into `private-media` + promotion to `public-media`), `/settings`, `/allowlist` & `/users` (`super_admin` only), and `/audit-logs`.

---

## 9. Admin Authentication Flow (Google SSO + Allowlist + Mandatory TOTP MFA)

1. Admin visits `studio.<domain>` (public site never links here).
2. Clicks **Continue with Google** → Supabase Auth Google OAuth (email/password provider **disabled** in Supabase Dashboard).
3. Redirect returns to `studio.<domain>/auth/callback` with session token (`aal1`).
4. Studio calls `POST /api/admin/v1/auth/session`:
   - Express verifies the Supabase JWT signature (via Supabase JWKS / `getUser()`).
   - Checks `admin_allowlist` for the verified Google email (`is_enabled = true`).
   - **If not allowlisted:** Express immediately revokes/deletes the unauthorized session, logs a security event in `audit_logs`, and returns `403 NOT_AUTHORIZED` — even if Google OAuth succeeded.
   - **Defense in depth:** Also configure Supabase Auth's **Before User Created** hook (or restrict `auth.users` signup via DB/hook check) so random Google accounts cannot linger in `auth.users`.
5. **If allowlisted but no TOTP enrolled (`mfa_enrolled = false`):**
   - Studio displays **only** the mandatory TOTP Enrollment screen (QR code + manual key using Supabase Auth's **free** built-in TOTP APIs).
   - User verifies their first 6-digit code → session upgrades to **`aal2`**.
6. **If allowlisted and TOTP enrolled:**
   - Studio prompts for the 6-digit TOTP code (`mfa.challengeAndVerify`) to upgrade session from `aal1` → `aal2`.
7. **Server-Side Enforcement:** Every `/api/admin/v1/*` data route rejects any JWT whose `aal` claim is not `'aal2'`. Client-side redirects are UX only; the server is the security boundary.
8. **Session Handling:** Short-lived access tokens (`1 hour`), secure token storage, explicit idle timeout + sign-out revocation. Note: Supabase Auth uses PKCE (`flowType: 'pkce'`) for browser OAuth to protect authorization codes. For maximum XSS resistance, Express can exchange/verify sessions via `HttpOnly; Secure; SameSite=Lax` cookies (preferred for `studio.<domain>` when deployed alongside `api.<domain>` on the same registrable domain!).

---

## 10. Separate Admin Studio Structure (Same Repo, Separate Deploy)

```text
/
├── index.html                  # Public site entry (alter.<domain>)
├── vite.config.ts              # Public build -> dist/
├── src/                        # Public B3 website (ZERO admin code)
│   ├── lib/contentClient.ts    # Typed reader for /api/v1/* + IndexedDB cache
│   ├── components/b3/          # Shared B3 design system + EditorialBlockRenderer
│   └── pages/
├── studio/                     # Alter Studio entry (studio.<domain>)
│   ├── index.html              # Independent HTML with X-Robots-Tag: noindex
│   └── main.tsx
├── src-studio/                 # Private CMS code (never imported by src/)
│   ├── pages/                  # Overview, Articles, Essays, Criticism, Media,
│   │                           # Categories, Drafts, Scheduled, Published,
│   │                           # Revisions, Settings, MfaGate
│   └── editor/                 # Tiptap + Markdown block editor
├── vite.studio.config.ts       # Studio build -> dist-studio/
├── server.ts                   # Central Express API (api.<domain>)
└── scripts/
    └── seed-initial-content.ts # Idempotent migration of 4 existing essays
```

- **Studio Screens:** Overview, Articles, Essays, Criticism, Categories & Tags, Media Library, Drafts, Scheduled Publications, Published & Updated, Revision History (diff + restore), Publication Settings, Admin Allowlist/Users, Audit Log.
- **Headers on `studio.<domain>`:** `X-Robots-Tag: noindex, nofollow, noarchive`, strict CSP, `Cache-Control: no-store`.

---

## 11. Media Management (Free-Tier Friendly — Zero Paid Image APIs)

Because **Supabase Storage Image Transformations are Pro-only ($25/mo+)**, Alter generates static responsive WebP derivatives **for free**:
1. Editor uploads image to Express (`POST /api/admin/v1/media/upload`, multipart, max 10 MB, MIME + magic-byte validation).
2. Express uses open-source **`sharp`** to strip EXIF metadata and output optimized WebP variants (`thumb` 480w, `card` 800w, `hero` 1600w, `og` 1200×630).
3. Express uploads variants to Supabase Storage **`private-media`** bucket (signed URLs for Studio/Preview only).
4. On **Publish**, referenced assets are copied/moved to **`public-media`** with `Cache-Control: public, max-age=31536000, immutable`.
5. Original raw masters are optionally pruned or compressed so storage stays well under the **1 GB Free Tier limit**.

---

## 12. Cross-Platform Synchronisation & Offline Reading

- All 5 platforms (Web, Android, iOS, Windows, macOS) sync via `GET /api/v1/sync?since_seq=<n>` using the monotonic `sync_events.seq` cursor.
- Upserts refresh new/edited articles; tombstones purge archived/unpublished items from local offline caches.
- `ETag` / `304 Not Modified` minimizes bandwidth and Supabase egress.
- **Offline Stores:** Web (Service Worker + IndexedDB), Android (Room + WorkManager), iOS (SwiftData/GRDB + `BGAppRefreshTask`), Windows/macOS (SQLite).
- Push notifications (FCM/APNs) remain optional Phase 2 hooks triggered on `published` events.

---

## 13. Migration Plan for Existing Content (Zero Data Loss)

Idempotent script `scripts/seed-initial-content.ts` migrates all existing content verbatim:
- **Categories (3):** `society`, `policy`, `education`.
- **Default Author (1):** `Alter Editorial Desk`.
- **Dispatches (4):** `post-movement` (No. 04), `post-period` (No. 03), `post-tabs` (No. 02), `post-collapse` (No. 01) — converted from JSX into `body_blocks` + `body_markdown` preserving every heading, list, quote, stat, source citation, and the `post-collapse` comparison table (`41.17%`, `68,157`).
- **Images (5 WebP plates):** `walkway-mono.webp`, `exam-hall.webp`, `exam-papers.webp`, `tabs-exploded.webp`, `period-crescent.webp` uploaded to `public-media/legacy/`.
- Creates initial `content_revisions` (`v1`) and `sync_events` (`upsert`) entries so every platform hydrates identically.

---

## 14. Security Summary

- Zero `SUPABASE_SERVICE_ROLE_KEY`, DB passwords, or signing secrets in frontend bundles (`dist/` or `dist-studio/`).
- Only `VITE_API_BASE_URL` (public site) and `VITE_API_BASE_URL` + `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (Studio only, for Google OAuth + TOTP) are exposed to clients.
- All Supabase tables have **RLS enabled with default-deny** so accidental anon-key usage cannot read drafts, allowlists, users, or audit logs.
- Rate limiting (`express-rate-limit`), strict CORS allowlist, Helmet headers, Zod input validation, HTML/Markdown sanitization, and magic-byte upload checks.
