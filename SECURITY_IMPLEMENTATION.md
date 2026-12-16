# Alter — Security Implementation Reference

## 1. Admin Authentication Stack (Google SSO + Allowlist + Mandatory TOTP MFA)
1. **Google OAuth only:** Email/password auth is disabled in Supabase Dashboard. `server/auth.ts` explicitly rejects any verified token whose `app_metadata.provider` is not `'google'`.
2. **Pre-signup allowlist hook:** `database/migrations/002_auth_allowlist_hook.sql` provides `public.hook_before_user_created_allowlist` to reject non-allowlisted Google accounts inside Supabase Auth before rows persist in `auth.users`.
3. **Server-side allowlist enforcement:** Every request to `/api/admin/v1/*` verifies the JWT via `supabase.auth.getUser(token)` and checks `admin_allowlist` (`is_enabled = TRUE`) in PostgreSQL. Non-allowlisted attempts are denied (`403 NOT_ALLOWLISTED`) and recorded in `audit_logs`.
4. **Mandatory TOTP MFA (`aal2`):**
   - `GET /api/admin/v1/auth/me` accepts `aal1` strictly so Alter Studio can guide allowlisted admins into TOTP enrollment or 6-digit verification.
   - **Every other `/api/admin/v1/*` endpoint** runs `requireMfaAal2`, returning `403 MFA_REQUIRED` unless `mfaEnrolled = true` AND the verified JWT's `aal` claim equals `'aal2'`.
5. **DB-backed RBAC:** Roles (`super_admin`, `editor`, `author`) come exclusively from PostgreSQL `users.role` via `requireRole(...)`.

## 2. Credential & Secret Boundaries
- **Server-only env vars** (never prefixed with `VITE_`): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_HOST`, `SUPABASE_DB_PORT`, `SUPABASE_DB_USER`, `SUPABASE_DB_PASSWORD`, `SUPABASE_DB_NAME`, `PREVIEW_JWT_SECRET`, `CRON_SECRET`.
- **Public website (`dist/`):** Receives **only** `VITE_API_BASE_URL`.
- **Alter Studio (`dist-studio/`):** Receives **only** `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` (publishable anon key).
- **Database defense-in-depth:** Default-deny RLS is enabled on all 12 tables in `public`, so even accidental anon-key calls against Supabase PostgREST cannot read drafts, allowlists, users, or audit logs.
- **Git hygiene:** `.gitignore` blocks `.env*`, `backups/`, `*.dump`, `*.sql.gz`, `*.enc`, `dist-studio/`, and `dist-server/`.

## 3. API & Operational Protections
- **Strict CORS allowlist:** `/api/admin/*` permits only exact `PUBLIC_ORIGIN` / `STUDIO_ORIGIN` origins (never `*`).
- **Headers & indexing:** `helmet` enabled on Express; Alter Studio ships `X-Robots-Tag: noindex, nofollow, noarchive` and `Cache-Control: no-store`.
- **SQL injection prevention:** All PostgreSQL queries use parameterized placeholders (`$1`, `$2`, ...).
- **Input validation:** Every query string, path ID/slug, and JSON mutation body is validated with `zod` (`server/validation.ts`), including safe `http(s)`/relative URL checks.
- **Optimistic concurrency:** `PATCH /api/admin/v1/content/:id` and lifecycle transitions enforce `expectedVersion` (`409 VERSION_CONFLICT`).
- **Rate limiting:** Applied separately to `/api/v1/search`, `/api/v1/sync`, and `/api/admin/v1/*`.
- **Preview isolation:** Unpublished previews use HMAC-SHA256 signed tokens with 15-minute expiry scoped to a single content UUID.
- **Internal cron endpoint:** `POST /api/internal/v1/publish-scheduled` verifies `CRON_SECRET` via `crypto.timingSafeEqual`.

## 4. Required Manual Supabase Setup (Do Not Commit Secrets)
1. Create a free Supabase project (recommended region: `ap-south-1` or `ap-southeast-1`).
2. **Authentication → Providers:** Enable **Google** OAuth (credentials from Google Cloud Console); **disable Email** sign-in.
3. **Authentication → URL Configuration:** Add `https://studio.<domain>/` (and `http://localhost:3001/` for local dev) to Redirect URLs.
4. **Authentication → Hooks:** After running `002_auth_allowlist_hook.sql`, enable **Before User Created** → `public.hook_before_user_created_allowlist`.
5. **Authentication → Multi-Factor Auth:** Confirm TOTP is enabled (free default). Do **not** enable SMS/Phone MFA (paid add-on).
6. Add server-only secrets in your API host's environment panel (never in source files) and public `VITE_*` vars in Cloudflare Pages build settings.
