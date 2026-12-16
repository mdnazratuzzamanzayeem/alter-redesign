# Alter — Hosting, Free-Tier Economics & Technical Compatibility Architecture

**Companion Doc:** [`CONTENT_ARCHITECTURE.md`](./CONTENT_ARCHITECTURE.md)  
**Priority:** Free-tier first, zero surprise billing, strict origin separation, full exit portability.

---

## 1. Deployment Topology (3 Independent Surfaces, 1 Repository)

| Surface | Domain | Build Output | Recommended Free/Low-Cost Host | Purpose |
| --- | --- | --- | --- | --- |
| **Public Website** | `alter.<domain>` | `dist/` (`vite.config.ts`) | **Cloudflare Pages** (Free: unlimited bandwidth, global CDN, custom domain, auto SSL) | Public B3 publication SPA. Zero admin code bundled. |
| **Alter Studio (Admin CMS)** | `studio.<domain>` | `dist-studio/` (`vite.studio.config.ts`) | **Cloudflare Pages** (separate project, `noindex` headers, custom domain) | Private CMS with Google SSO + TOTP MFA. |
| **Central Express API** | `api.<domain>` | `dist-server/server.js` (compiled `server.ts`) | **Render Free / Koyeb Free / Fly.io / Cloud Run** *(see trade-offs below)* | Single API for Web, Android, iOS, Windows, macOS + `sharp` WebP processor. |
| **Database / Auth / Storage** | Managed | — | **Supabase Free Tier** | PostgreSQL, Google OAuth + TOTP MFA, `private-media` & `public-media` buckets. |

> **Why Cloudflare Pages for `dist/` & `dist-studio/`?**  
> Completely free with **unlimited static bandwidth** and built-in CDN caching — keeping public site traffic off both your Express server and Supabase egress quotas. Also supports per-deployment `_headers` (`X-Robots-Tag: noindex, nofollow, noarchive` strictly on `studio.<domain>`).

### Domain & Cookie Strategy
Deploying all three under the **same registrable domain** (`alter.<domain>`, `studio.<domain>`, `api.<domain>`) allows:
- Clean CORS allowlisting (`https://studio.<domain>` → `https://api.<domain>`).
- Optional **`HttpOnly; Secure; SameSite=Lax`** session cookies for Alter Studio so tokens are shielded from XSS.
- Zero risk of mixing public caching rules with private `no-store` admin responses.

---

## 2. Supabase Free-Tier Limits & What They Mean for Alter

| Resource | Free Tier Allowance ($0/mo) | Realistic Capacity for Alter | Risk Level | Mitigation |
| --- | --- | --- | --- | --- |
| **Active Projects** | 2 projects / org | 1 production + 1 staging (or 1 prod only) | Low | Use local Docker Postgres or staging project sparingly. |
| **Database Size** | **500 MB** | ~25,000–50,000 long-form essays + revisions (text compresses well) | Very Low | Periodically prune old `audit_logs` / intermediate autosave drafts if needed. |
| **Compute** | Shared CPU, ~500 MB RAM | Comfortable for low/moderate read traffic via cached API | Medium | Serve heavy public reads through `Cache-Control` / CDN (`s-maxage=300`). |
| **Monthly Active Users (Auth)** | **50,000 MAU** | Alter only authenticates a handful of admins/editors | Negligible | Well below cap. |
| **TOTP MFA** | **Included Free** | Unlimited TOTP authenticator enrollment/verification | None | Never enable SMS/Phone MFA (paid usage-based add-on). |
| **File Storage** | **1 GB** | ~3,000–5,000 compressed WebP image variants | Medium | Run `sharp` WebP compression; discard oversized RAW uploads; monitor usage. |
| **DB + Cached Egress** | **5 GB DB + 5 GB Cached / mo** | ~25,000–60,000 full photo-heavy page views before hitting cap | **High if viral** | Serve optimized WebP (40–100 KB), immutable caching, lazy-load images, and plan Cloudflare R2 swap if egress climbs. |
| **Image Transformations** | **NOT included (Pro only)** | Blocked on Free tier | **Blocker if assumed** | Use open-source `sharp` in Express to generate static WebP derivatives during upload ($0). |
| **API Requests** | Unlimited | No per-request cap | None | Still rate-limit public `/search` & `/sync` to protect shared CPU. |
| **Inactivity Auto-Pause** | **Pauses after 7 days** of zero/low activity | Stops Postgres + `pg_cron` scheduled jobs until manually restored | **High for quiet periods** | Fine during development; for live launch with app-store clients, upgrade to Pro ($25/mo) once revenue/audience justifies SLA. |
| **Automated Backups / PITR** | **None on Free tier** | Risk of data loss on accidental deletion/corruption | **High** | Schedule a **free GitHub Actions workflow** running weekly/daily `pg_dump` encrypted and saved to private artifact/R2 storage. |

### Zero Surprise Billing Rules
- Do **not** attach a payment method on Supabase Free tier until intentionally upgrading (prevents accidental overage charges).
- Do **not** enable Supabase Image Transformations, SMS/Phone MFA, Read Replicas, Log Drains, or IPv4 add-on (`$4/mo`) on the Free plan.
- Configure explicit alerts at **70% storage (700 MB)** and **70% egress (3.5 GB)**.

---

## 3. Express Backend Hosting Options (Free-Tier Trade-Offs)

| Option | Free Allowance | Cold Start / Sleep | Best For |
| --- | --- | --- | --- |
| **Render Web Service (Free)** | 750 hrs/mo free, 512 MB RAM | Sleeps after 15 min idle (~30–60s cold start) | Staging / early MVP testing |
| **Cloud Run (Google Cloud)** | 2M requests/mo + 360k GB-s free tier | Fast scale-to-zero (~1–3s cold start) | Best free-tier production-like API *(requires billing card attached with strict budget alerts)* |
| **Koyeb / Fly.io** | Free/low micro tier limits vary | Depends on plan; verify current free quota before deploying | Lightweight Node container alternative |
| **Railway / Render Starter ($5–$7/mo)** | Always-on, zero cold start | None | First paid upgrade if cold starts bother mobile/desktop users |

*Tip:* Public readers on Web should never wait on a cold-starting API for articles that are cached at the CDN edge (`Cache-Control: public, s-maxage=300, stale-while-revalidate=600`).

---

## 4. Technical Incompatibilities & Gotchas (Review Before Implementation)

These **7 concrete technical constraints** must be acknowledged and handled before writing backend code:

### 1. AI Studio Single-Origin Preview vs. `studio.<domain>` Separate Subdomain
- **Incompatibility:** AI Studio's workspace runs **one Node/Vite dev server on port 3000** at one preview URL. It cannot create custom DNS subdomains (`studio.<domain>`) or deploy two separate web origins inside this sandbox.
- **Resolution:** Keep both entries cleanly separated inside the repo (`vite.config.ts` → `dist/`, `vite.studio.config.ts` → `dist-studio/`). Production deploys them to two independent origins (`alter.<domain>` and `studio.<domain>`). Inside local dev / AI Studio preview, `studio` runs via a dedicated dev command (`npm run dev:studio`) or strictly isolated dev-only preview route during development, never imported into production `dist/`.

### 2. Supabase Direct DB Connection is IPv6-Only
- **Incompatibility:** Newer Supabase projects make direct database connections (`db.<ref>.supabase.co:5432`) **IPv6-only**. Many Node hosts (Render free, some CI runners, Docker networks) are **IPv4-only**, so direct `pg` connections fail with `ENETUNREACH` unless you pay **$4/mo** for the IPv4 add-on.
- **Resolution:** Connect Express exclusively through **Supavisor Pooler** (Session Mode port `5432` or Transaction Mode port `6543`, both IPv4-compatible and free!). If using Transaction Mode (`6543`), configure `prepare: false` in the Postgres/Drizzle driver so prepared statements don't error.

### 3. Supabase Storage Image Transformations Are Pro-Only
- **Incompatibility:** Resizing images dynamically via Supabase Storage URL params requires the **Pro plan ($25/mo)** plus overage fees beyond 100 origin images.
- **Resolution:** Install open-source **`sharp`** on Express and pre-generate static WebP derivatives (`thumb`, `card`, `hero`, `og`) on upload for **$0**.

### 4. Google OAuth Alone Allows *Any* Google Account to Sign In
- **Incompatibility:** Disabling email/password auth in Supabase does **not** block random Google users from authenticating via the Google OAuth endpoint.
- **Resolution:** Enforce **3 layers of defense**:
  1. Explicit `admin_allowlist` table checked by Express on every auth handshake and every admin API call (auto-rejecting and revoking non-allowlisted sessions).
  2. Supabase Auth **Before User Created** hook (or equivalent DB check) so unauthorized Google accounts are rejected before becoming active rows in `auth.users`.
  3. Mandatory **TOTP MFA (`aal2`)** enforced **server-side** in Express JWT verification (every `/api/admin/v1/*` endpoint rejects `aal1` tokens with `403 MFA_REQUIRED`).

### 5. `pg_cron` & Free-Tier 7-Day Inactivity Pause
- **Incompatibility:** Scheduled publishing (`status = 'scheduled'`) depends on either `pg_cron` inside Supabase or an external cron calling Express. If the Supabase Free project pauses after 7 days of inactivity, scheduled jobs halt silently and the site returns errors until manually unpaused.
- **Resolution:** Document this explicitly. For early MVP, check dashboard health regularly and wire an external free cron (e.g., GitHub Actions scheduled ping/publish check) to trigger the publish worker and keep backup snapshots running. Upgrade to **Supabase Pro ($25/mo)** before commercial/public-critical launch or app-store submission.

### 6. AI Studio Native Provisioning Is Cloud SQL/Firebase (Not Supabase)
- **Incompatibility:** AI Studio's one-click database/auth provisioning tools only provision **Google Cloud SQL** and **Firebase Auth** — they do **not** provision Supabase.
- **Resolution:** Do **not** invoke AI Studio's Cloud SQL or Firebase setup tools. You will create the free Supabase project + Google OAuth credentials in your Supabase/Google Cloud consoles and supply runtime environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_HOST`, `SUPABASE_DB_PORT`, `SUPABASE_DB_USER`, `SUPABASE_DB_PASSWORD`, `SUPABASE_DB_NAME`, `PREVIEW_JWT_SECRET`, `STUDIO_ORIGIN`, `PUBLIC_ORIGIN`).

### 7. No Automated Backups on Supabase Free Tier + Express Prod Build
- **Incompatibility:** Losing or corrupting the free Postgres database has **no built-in restore point**. Also, `package.json` currently uses `"start": "tsx server.ts"` (dev runner, higher RAM), which should be compiled to plain JS (`node dist-server/server.js`) for low-RAM free Node hosts.
- **Resolution:** Add a free automated `pg_dump` backup script/GitHub Action and compile `server.ts` cleanly for production builds.

---

## 5. Cost Roadmap (Free → Growth → Scale)

| Stage | Infrastructure | Monthly Cost | Trigger to Upgrade |
| --- | --- | --- | --- |
| **Phase 1: MVP / Early Launch** | Supabase Free + Cloudflare Pages (×2) + Free/micro Express host + `sharp` static WebP + GitHub Actions `pg_dump` | **$0 / mo** | Domain purchase only (~$10–$15/yr) |
| **Phase 2: Active Publication** | Keep Supabase Free + move media to **Cloudflare R2** (10 GB free, **$0 egress**) + Always-on Express API ($5–$7/mo) | **$5 – $7 / mo** | Cold starts hurting mobile apps or egress nearing 5 GB |
| **Phase 3: Mission-Critical / App Stores** | **Supabase Pro** (no pausing, daily backups, 8 GB DB, 100 GB storage, 250 GB egress) + Cloudflare Pages + R2 + Always-on API | **$30 – $35 / mo** | Launching Android/iOS/Desktop apps or needing guaranteed uptime & backups |
| **Phase 4: High Scale** | Dedicated Postgres (Neon/RDS/Cloud SQL/Supabase Compute) + CDN + R2 + autoscaled API | **$80 – $250+ / mo** | 500k+ monthly reads |

---

## 6. Exit & Migration Portability Strategy (No Vendor Lock-In)

Because **every client talks exclusively to Alter's Express API** (`/api/v1/*`, `/api/admin/v1/*`), moving off Supabase later requires **zero changes** to the Web SPA, Android, iOS, Windows, or macOS apps:

1. **Database:** Run `pg_dump` → `pg_restore` into any PostgreSQL 15+ host (Cloud SQL, Neon, AWS RDS, self-hosted VPS). Update `SUPABASE_DB_*` connection env vars in Express.
2. **Storage:** Copy `private-media` and `public-media` buckets via S3-compatible sync (`rclone` / AWS CLI) to **Cloudflare R2**, AWS S3, or GCS. Update the storage adapter inside Express (`src/server/storage/`).
3. **Authentication:** Swap only the JWT verifier module (`src/server/auth/`) from Supabase Auth to Auth0, Clerk, Keycloak, or Firebase Auth. Keep the exact `users` + `admin_allowlist` + `role` + `aal2` contract unchanged.

---

## 7. Required Environment Variables (Zero Secrets in Frontend)

### Express API (`api.<domain>`) — Server-Only
```env
NODE_ENV=production
PORT=3000
PUBLIC_ORIGIN=https://alter.<domain>
STUDIO_ORIGIN=https://studio.<domain>

# Supabase (SERVER ONLY — NEVER prefix with VITE_)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=           # Secret! Full bypass of RLS
SUPABASE_DB_HOST=aws-0-<region>.pooler.supabase.com
SUPABASE_DB_PORT=6543                # 6543 Transaction (prepare:false) or 5432 Session
SUPABASE_DB_USER=postgres.<project-ref>
SUPABASE_DB_PASSWORD=
SUPABASE_DB_NAME=postgres

# Security & Scheduling
PREVIEW_JWT_SECRET=                  # Random 64-byte hex secret
CRON_SECRET=                         # Random secret authenticating scheduled publish trigger
```

### Public Website (`dist/`) — Public Build Args Only
```env
VITE_API_BASE_URL=https://api.<domain>
```

### Alter Studio (`dist-studio/`) — Public OAuth Args Only (No Service Keys!)
```env
VITE_API_BASE_URL=https://api.<domain>
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=              # Publishable anon key only (safe ONLY with RLS default-deny)
```

---

## 8. Pre-Implementation Checklist

Before starting Phase 1 implementation:
- [ ] Confirm acceptance of the 7 technical incompatibilities in Section 4.
- [ ] Create free **Supabase** project (region closest to South Asia, e.g., `ap-south-1` Mumbai or `ap-southeast-1` Singapore).
- [ ] Configure **Google OAuth** client (Google Cloud Console) and link it inside Supabase Auth; **disable** Email/Password provider.
- [ ] Create two Supabase Storage buckets: `private-media` (private) and `public-media` (public read).
- [ ] Prepare initial administrator Google email(s) to seed into `admin_allowlist` as `super_admin`.
- [ ] Confirm target custom domain (e.g., `alter.<domain>`, `studio.<domain>`, `api.<domain>`) for redirect URLs & CORS.
