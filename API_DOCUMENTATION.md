# Alter — Central Content API Documentation (v1)

**Base URL:** `https://api.<domain>` (local dev: `http://localhost:3000`)  
**Consumers:** Web (`alter.<domain>`), Alter Studio (`studio.<domain>`), Android, iOS, Windows, macOS.  
**Envelope:**
- Success: `{ "data": <payload>, "meta": { ... } }`
- Error: `{ "error": { "code": "ERROR_CODE", "message": "Human-readable message" } }`

## Health
- `GET /api/health` — Returns `{ ok, service, apiVersion, databaseConfigured, authConfigured }` (no credentials or hostnames exposed).

---

## 1. Public Read-Only API (`/api/v1/*`)
Strictly serves **published/updated** records (`status IN ('published', 'updated')`). Drafts, reviews, scheduled posts, and archived items return `404`. Supports `ETag` / `304 Not Modified` and cross-origin `GET`.

| Endpoint | Query Params | Purpose | Cache-Control |
| --- | --- | --- | --- |
| `GET /api/v1/meta` | — | Site settings, active categories + published counts, `latestSeq` | `s-maxage=300, swr=600` |
| `GET /api/v1/featured` | — | Lead featured dispatch + 3 non-duplicate recent items | `s-maxage=120, swr=300` |
| `GET /api/v1/content` | `kind`, `category`, `tag`, `featured`, `limit` (1–50), `cursor` | Cursor-paginated published feed | `s-maxage=120, swr=300` |
| `GET /api/v1/content/:slug` | — | Full dispatch (`bodyBlocks`, `bodyMarkdown`, `bodyHeadings`, `stats`, `sources`, `media`, `seo`) + `related[]` | `s-maxage=300, swr=600` |
| `GET /api/v1/content/:slug/related` | `limit` (1–12) | Related published dispatches | `s-maxage=300, swr=600` |
| `GET /api/v1/categories` | — | Active categories with published counts | `s-maxage=600, swr=1200` |
| `GET /api/v1/tags` | — | Public tags used by published content | `s-maxage=600, swr=1200` |
| `GET /api/v1/search` | `q` (required), `category`, `kind`, `limit` (1–30) | PostgreSQL FTS search (`40 req/min` rate limit) | `s-maxage=60` |
| `GET /api/v1/media/:id` | — | Public media asset metadata & derivative URLs (`404` if private) | `max-age=3600, immutable` |
| `GET /api/v1/sync` | `since_seq` (default `0`), `limit` (1–100) | Delta sync feed: `upserts[]`, `tombstones[]`, `events[]`, `latestSeq`, `hasMore` (`60 req/min`) | `max-age=15` |
| `GET /api/v1/preview` | `token` (HMAC-signed, 15m TTL) | Preview unpublished item | `private, no-store` |

---

## 2. Protected Admin API (`/api/admin/v1/*`)
Strict CORS allowlist (`STUDIO_ORIGIN`), `Cache-Control: private, no-store`, `X-Robots-Tag: noindex`, `120 req/min` rate limit.  
Requires `Authorization: Bearer <supabase_access_token>`.

### Authentication Gate
- `GET /api/admin/v1/auth/me` — Requires valid Google SSO JWT + active `admin_allowlist` entry. Permits `aal1` strictly so Studio can route to TOTP setup or verification. Returns `{ allowlisted, role, aal, mfaEnrolled, mfaVerified }`.

**All endpoints below additionally require `mfaEnrolled = true` AND `aal = 'aal2'`** (`403 MFA_REQUIRED` otherwise).

### Dashboard & Content
| Endpoint | Allowed Roles | Purpose |
| --- | --- | --- |
| `GET /api/admin/v1/overview` | All admins | Counts by status/kind, scheduled count, media count, recent revisions |
| `GET /api/admin/v1/content` | All (`author` sees own only) | Filter by `status` or `kind` |
| `POST /api/admin/v1/content` | All admins | Create draft + initial revision `v1` |
| `GET /api/admin/v1/content/:id` | All (`author` own only) | Full editable record |
| `PATCH /api/admin/v1/content/:id` | All (`author` own drafts only) | Update with `expectedVersion` optimistic lock (`409` on mismatch) |
| `POST /api/admin/v1/content/:id/submit-review` | All admins | `draft → review` |
| `POST /api/admin/v1/content/:id/schedule` | `editor`, `super_admin` | Schedule future UTC timestamp |
| `POST /api/admin/v1/content/:id/publish` | `editor`, `super_admin` | Publish atomically + revision + `sync_events` upsert |
| `POST /api/admin/v1/content/:id/archive` | `editor`, `super_admin` | Archive + emit `sync_events` tombstone |
| `POST /api/admin/v1/content/:id/preview-token` | All admins | Generate 15-min HMAC preview link |
| `GET /api/admin/v1/content/:id/revisions` | All admins | List immutable version snapshots |
| `POST /api/admin/v1/content/:id/revisions/:version/restore` | `editor`, `super_admin` | Forward-restore old version into `v(current+1)` |

### Taxonomy, Media, Settings & Security
- `GET/POST /api/admin/v1/categories` (`POST`: `editor`, `super_admin`)
- `GET/POST /api/admin/v1/tags` (`POST`: `editor`, `super_admin`)
- `GET/POST /api/admin/v1/authors` (`POST`: `editor`, `super_admin`)
- `GET /api/admin/v1/media`, `PATCH /api/admin/v1/media/:id` (`PATCH`: `editor`, `super_admin`) — *binary upload endpoint with `sharp` WebP derivatives arrives in Phase 3*
- `GET /api/admin/v1/settings` (`editor`, `super_admin`), `PATCH /api/admin/v1/settings` (`super_admin`)
- `GET/POST /api/admin/v1/allowlist` (`super_admin` only)
- `GET /api/admin/v1/users` (`super_admin` only)
- `GET /api/admin/v1/audit-logs` (`editor`, `super_admin`)

---

## 3. Internal Worker Endpoint (`/api/internal/v1/*`)
- `POST /api/internal/v1/publish-scheduled` — Requires `Authorization: Bearer <CRON_SECRET>` (constant-time check). Atomically promotes due `scheduled` items using `FOR UPDATE SKIP LOCKED`.

## Common Error Codes
`DATABASE_NOT_CONFIGURED (503)` · `AUTH_NOT_CONFIGURED (503)` · `UNAUTHORIZED (401)` · `INVALID_TOKEN (401)` · `NOT_ALLOWLISTED (403)` · `MFA_REQUIRED (403)` · `FORBIDDEN (403)` · `NOT_FOUND (404)` · `VERSION_CONFLICT (409)` · `RATE_LIMITED (429)` · `VALIDATION_ERROR (400)`.
