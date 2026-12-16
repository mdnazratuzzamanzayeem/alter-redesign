# Alter — B3 Implementation Progress

**Direction:** B3 — Contemporary Graphic Expression (*Photo × Geometry × Illustration*)  
**Backup Location:** `/_backup_original/` (recoverable snapshot created prior to edits; workspace had no `.git` repository, user authorized proceeding without Git)

## Completed Milestones

### 1. Visual Assets & Brand Identity
- Generated three text-free editorial documentary visual plates in `/src/assets/images/`:
  - `editorial_walkway_mono_1797353134934.jpg` (Mode M architectural arch colonnade for `post-movement`)
  - `editorial_exam_hall_1797353134418.jpg` (Mode P Indigo duotone study for `post-collapse`)
  - `editorial_exam_papers_1797353135516.jpg` (Mode P horizontal arch inset for `post-collapse`)
- Created sharp geometric brand mark (`/public/favicon.svg`, `/src/components/b3/AlterWordmark.tsx`).
- Synced `/public/site.webmanifest` and `/index.html` metadata and Google Fonts (`Space Grotesk`, `Barlow Condensed`, `Inter`, `JetBrains Mono`, `Noto Sans Bengali`).

### 2. Design System & Token Architecture
- Replaced legacy glassmorphism CSS with complete B3 tokens in `/src/index.css`:
  - Light theme: **Gallery Bone** (`#F2F1EC` canvas, `#FAF9F5` surface, `#111112` obsidian ink)
  - Dark theme: **Darkroom Ink** (`#101112` canvas, `#18191B` surface, `#F3F1EB` bone ink)
  - Reader-only tone: **Sepia** (`#EFE7D6` canvas, scoped to `ArticlePage` via `data-reader-tone="sepia"`)
  - Spot-ink accents with WCAG-safe Amber text token (`--accent-amber-ink: #7D5E14` on light)
  - `@custom-variant dark` wired to `[data-theme="dark"]`
  - Print chapbook styles (`@media print`) and `prefers-reduced-motion` safeguards

### 3. Single-Source Data & Content Fixes
- Created `/src/data/essays.ts` with typed `ESSAYS`, `SORTED_ESSAYS`, `CATEGORY_META`, `SITE_META`, ISO dates, verified stat callouts, sources dossiers, and accurate `sparklinePoints` (`[80, 78, 79, 75, 76, 70, 65, 58.83]`).
- Fixed arithmetic and copy discrepancies in `ArticlePostCollapse.tsx` (`41.17% of candidates failed`, `68,157` general-board GPA-5 reduction, removed redundant wording) and typo in `ArticlePostTabs.tsx` (`"The part nobody's talking about yet"`).
- Removed legacy `--glass-border` / `--text-main` references across all four essay components.

### 4. Core B3 Components
- `AlterWordmark.tsx` — unified geometric arch + Amber dot wordmark.
- `EditorialArt.tsx` — `CategoryLabel` (sharp square dots, no pills), `ArchPhotoPlate` (`hero`, `card`, `inset`), `ConceptualIllustration` (CSS-token uniform `1.5px` stroke SVGs for `post-tabs` and `post-period`), `DataSparkline`, `EssayVisualThumb`.
- `ReadingProgress.tsx` — GPU `scaleX()` 3px bar (`Rust → Verdigris`, or `Rust` in Mode M).
- `EssayCard.tsx` — open gallery card (`0px` corners, hairline border, semantic `<a href>`).
- `TopMasthead.tsx` — opaque `64px` desktop / `56px` mobile masthead with search shortcut, Research Desk button, theme toggle, and full-screen mobile sheet.
- `MobileTabBar.tsx` — opaque `<768px` 4-tab bar automatically hidden inside essay reader routes.
- `SearchOverlay.tsx` — sharp `0px` command overlay (`/` or `Cmd/Ctrl+K`) with keyboard navigation (`↑/↓/Enter/Esc`).
- `EditorialAssistantDrawer.tsx` — preserves `POST /api/chat` (role/model selectors + Google Search grounding toggle) and `POST /api/analyze-essay` with safe React markdown block rendering and source citations.
- `SiteFooter.tsx` — 3-column colophon footer with Research Desk link and editorial plate transparency note.
- `ContactForm.tsx` — sharp `0px` inputs, left-aligned accessible labels, fixed `feedbackMsg` timeout clearing, `sr-only` honeypot, and transparent Web3Forms disclosure.

### 5. Pages & History API Routing
- `HomePage.tsx`: Asymmetric `7/5` Mode M hero spread, subtle `-36px` overlapping 3-column mixed-medium showcase, Archive Ledger index (`01–04`), and Obsidian Research Desk band.
- `JournalPage.tsx`: Underline category tabs, inline search filter, match count, empty state, URL-synced filtering (`/journal`, `/topics/:category`).
- `ArticlePage.tsx`: Framed Obsidian cover band, sticky reader controls (`← Back`, `ReadingProgress`, `A/A+/A++`, `Bone/Sepia/Dark`, `Share`, `Analyze`), 3-zone desktop reader with `IntersectionObserver` chapter rail, mid-essay `post-collapse` arch photo + Verdigris `58.83%` sparkline block, `Sources & Methodology` dossier, adjacent dispatch links, and related reading.
- `AboutPage.tsx`, `ContactPage.tsx`, `LegalPage.tsx` (Privacy + Terms), `NotFoundPage.tsx`.
- `App.tsx` & `main.tsx`: Mounted live B3 publication with real History API URLs, dynamic `<title>` / `<meta>` updates, and `localStorage` persistence for theme, reader tone, and font scale.

### 6. Server Hardening
- `/server.ts` preserves `POST /api/chat` and `POST /api/analyze-essay` with `GET /api/health`, `256kb` JSON body limit, per-IP rate limiting (20/min), input sanitization, URL deduplication in `extractSources()`, and sanitized 500 error responses.

## Deferred / Not Executed Automatically
- Production deployment / publishing (awaiting explicit user approval).
- Earlier `/src/preview/*` art-direction studio files remain untouched on disk for reference but are no longer mounted in `src/main.tsx`.
