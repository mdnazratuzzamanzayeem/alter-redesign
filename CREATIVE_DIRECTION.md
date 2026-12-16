# Alter — Official Creative Direction Specification (`B3`)

> **Document Status**: **Authoritative Creative Direction (Locked)** — Approved selection: **B3 — Contemporary Graphic Expression** *(evolved from Direction B — Experimental Expression)*.  
> **Phase**: Pre-Implementation Specification Only. **No application code, CSS, components, or live site styles have been modified.**  
> **Repository / Branch Status**: This workspace is not initialized as a Git repository (`fatal: not a git repository`). No `redesign` branch exists and no commits were made to `main`. This file is saved directly in the project root.  
> **Preceding Reference Documents**: `PROJECT_AUDIT.md`, `CONTENT_INVENTORY.md`, `FEATURE_INVENTORY.md`, `TECHNICAL_ISSUES.md`, `DESIGN_RESEARCH.md`, `CREATIVE_DIRECTIONS.md`.  
> **Primary Visual Reference Mockups** *(art-direction studies only; minor AI-rendered text quirks and placeholder typos inside images are not real copy)*:
> - Desktop Homepage: `/src/assets/images/b3_desktop_home_1797340972530.jpg`
> - Mobile Homepage: `/src/assets/images/b3_mobile_home_1797340972363.jpg`
> - Article Cover (*No. 01 · Education*): `/src/assets/images/b3_article_cover_1797340973676.jpg`
> - Article Reading Experience: `/src/assets/images/b3_article_reader_1797340973901.jpg`

---

## 1. Selected Direction & Rationale

### Selected Identity
**B3 — Contemporary Graphic Expression** (*Photo × Geometry × Illustration*)

B3 synthesizes **documentary photography**, **disciplined geometric framing and overlays**, **selective conceptual illustration**, and **authoritative editorial typography** on a calm, matte gallery-paper canvas. It keeps the cultural conviction and graphic memorability of Direction B (*Experimental Expression*) while removing the rigid typography-only starkness of raw brutalism and avoiding the asset fragility of illustration-only zines.

### Why B3 Fits Alter (Evidence-Based Rationale)
1. **Matches Alter's Full Editorial Range**: Alter publishes four structurally different kinds of journalism—human-rights investigations (*post-movement*), public-health & stigma essays (*post-period*), policy/hardware/e-waste audits (*post-tabs*), and education-system post-mortems (*post-collapse*). B3 handles all four inside **one coherent system** via three governed visual modes (Photo × Geometry, Illustration × Geometry, and Monochrome Restraint).
2. **Fixes Alter's Core Visual Tension**: The current app wraps urgent investigative reporting inside soft `rounded-3xl` frosted-glass cards (`TECHNICAL_ISSUES.md` / `DESIGN_RESEARCH.md`), which read like a SaaS dashboard and strain mobile GPUs. B3 replaces glassmorphism with **sharp `0px` editorial framing, `1px` structural rules, crisp matte paper, and intentional geometric image masks**.
3. **Preserves Reading Sanctuary**: B3 puts expressive energy into **covers, homepage hero compositions, and structured visual breaks**, then drops back to a **quiet, glare-free `64ch` reading canvas**—honoring Alter's founding promise (*"a sanctuary for focused reading"*).
4. **Future-Proofs Content Growth**: One week Alter can lead with a monochrome documentary photo of Dhaka commuter walkways; the next, an isometric hardware illustration; the next, a restrained typographic data report—without inventing new templates or breaking brand recognition.
5. **Resolves Audit & Accessibility Gaps**: Built natively around real URLs, semantic `<a href>` navigation, bylines, `Published` / `As of` timestamps, clickable source dossiers, WCAG 2.1 AA+ contrast, fluid native mobile scale (eliminating `zoom: 0.67`), and explicit `prefers-reduced-motion` support.

---

## 2. Brand Identity

### Creative Philosophy
> **"Journalism framed with gallery precision and civic urgency."**

Every visual mark on Alter has a job: **frame** real-world evidence, **orient** the reader, **clarify** a statistic, or **protect** emotional focus. Decoration without structural or narrative meaning is prohibited.

### Brand Personality
- **Direct, never sensationalist** — states uncomfortable truths plainly without tabloid screaming.
- **Art-directed, never ornamental** — sharp visual craft serves serious reporting rather than eclipsing it.
- **Independent & South Asian** — grounded in Bangladesh and regional realities; respects cultural nuance and Bengali linguistic heritage.
- **Calmly urgent** — visually arresting at entry, composed and humane throughout 2,500-word essays.

### Emotional Atmosphere
- **Entry / Homepage / Covers**: Focused, architectural, awake, contemporary, trustworthy—like stepping into an independent civic photography & print exhibition.
- **Inside Essays**: Steady, spacious, respectful, unhurried—like reading a well-printed monograph in natural afternoon light.

### Recognisable Signature Elements
1. **The Arch-Masked Documentary Plate**: High-contrast monochrome or indigo-duotone photo cropped cleanly inside a vertical semicircle-top arch (`border-radius: 9999px 9999px 0 0` or SVG `<clipPath>`).
2. **Intersecting Geometric Trio**: Controlled overlap of **one primary filled semicircle/block** (`Verdigris` or `Rust`), **one hollow ring or concentric arc** (`Amber`), and **one `1px` coordinate line with terminal dot/arrow** (`Rust` or `Ink`).
3. **Dispatch Index Stamp**: Compact uppercase monospace metadata line (`NO. 04 · SOCIETY & RIGHTS · 12 MIN READ`) anchoring every essay as part of a numbered archive.
4. **Segmented Reading Progress Rule**: Razor-thin `3px` top edge track shifting smoothly through `Rust` → `Verdigris` (or monochrome in sensitive mode) as the reader advances.
5. **The `ALTER` Geometric Wordmark**: Tight, wide-shouldered bold geometric sans (`Space Grotesk`, uppercase, crisp letter-spacing)—**never switching to serif across viewports** (resolving the mismatch seen between the B3 desktop and mobile mockups).

### Brand Voice Alignment (Addressing `CONTENT_INVENTORY.md`)
- Standardize name strictly as **`Alter`** (replace legacy `Alter Studio` in Terms of Service).
- Replace studio/agency copy (`"high-fashion editorial magazine"`, `"Have a project in mind"`) with honest independent-publication language (`"independent dispatches, investigations, and essays"`, `"reader letters, tips, pitches, or corrections"`).
- Standardize heading casing (**Title Case** for essay titles & major H2s; **sentence case** for subtitles, standfirsts, and form hints) and choose one consistent spelling convention (recommended: **British English**, matching existing *post-movement* usage and South Asian editorial norms).

---

## 3. Resolved Design Ambiguities & Conflicts

The original B3 mockups and earlier documents contained several inconsistencies and accessibility risks. These decisions are **now locked**:

| # | Ambiguity / Conflict Found | Official Resolution |
|---|---|---|
| **R-01** | **Amber `#C8A24B` on Gallery Bone `#F2F1EC` is only `2.13:1`** — fails WCAG AA text AND `3:1` UI-graphic thresholds. | Lock `#C8A24B` strictly for **decorative geometric fills/rings on light ground**, **strokes over Verdigris (`3.19:1`)**, **display accents on Obsidian (`7.84:1`)**, and **fill blocks carrying `#111112` ink (`7.84:1`)**. Introduce **`--color-accent-amber-ink: #7D5E14` (`5.33:1`)** for readable amber-tinted text on light surfaces. |
| **R-02** | **Wordmark mismatch**: `b3_desktop_home` used geometric sans `ALTER`, while `b3_mobile_home` rendered a serif `ALTER`. | Lock **one unified wordmark** across Web, Desktop, and Mobile: **`Space Grotesk` Bold (700), uppercase, `tracking-[0.06em]`**, shipped as an **outlined SVG logo** (also fixing `public/favicon.svg`, which broke by referencing an unloaded font — `T-14`). |
| **R-03** | **Foreign ornament leak**: `b3_article_reader` drew a vertical diamond rule in the right margin (borrowed from Direction C's Literary Salon). | **Remove diamond ornaments completely.** Replace with B3's own minimalist **coordinate line with hollow/solid terminal dot or fine quarter-arc**—or leave the right margin completely quiet. |
| **R-04** | **Misleading sparkline direction**: `b3_article_reader` showed an *upward* sparkline inside the `58.83%` block for *The Silent Collapse* (a *drop* in HSC pass rate). | **Strict Data-Truth Rule**: No decorative fake charts. Every sparkline, bar, diagonal trend marker, or figure block MUST encode verified numerical data and true directional slope (`up` / `down`), with accessible `<title>`/`<desc>` or companion text table fallback. |
| **R-05** | **Card border clash with Original B**: Original B put `1px solid #000` boxes around every card, while `b3_desktop_home` floats open borderless cards on Bone paper. | Adopt **open gallery framing on desktop** (separation via whitespace, crop alignment, and selective `1px` horizontal/vertical hairlines—*no* heavy box-around-everything grid). Use subtle `1px` hairline frames **only** for data tables, stat strips, form controls, and compact mobile feed dividers. |
| **R-06** | **Dark-mode contrast tuning**: Exploratory Rust (`#E06252`) and Indigo (`#7484AD`) sat slightly close to `5:1` on dark surfaces. | Lift dark-mode tokens to **Rust `#E46B5C` (`5.90:1` on canvas / `5.49:1` on surface)** and **Indigo `#8E9DC4` (`6.99:1` / `6.51:1`)** for comfortable darkroom legibility. |
| **R-07** | **Hero-to-grid overlap risk**: In `b3_desktop_home`, the dark lecture-hall card overlaps the bottom of the hero band. Over-aggressive overlap can clip headlines/buttons on tablets or short laptops. | Allow **max `32–48px` vertical image overlap strictly on desktop (`lg:` ≥ 1024px)** and **only** where the hero bottom holds whitespace or photo bleed (never text or buttons). Tablet and mobile collapse cleanly with zero overlap. |
| **R-08** | **Editorial voice for trauma-sensitive topics**: Bright amber/verdigris graphic masks risk trivializing sexual violence investigations (*post-movement*). | Formalize **3 governed essay visual modes** (`Mode P`, `Mode I`, `Mode M` — see §8.1). Sensitive essays auto-switch to **Mode M (Monochrome Restraint)** with muted Rust strictly for verified data/progress and a mandatory editorial note above the prose. |
| **R-09** | **Optional third reading tone**: Earlier discussions floated Direction C's Sepia tone. | **Keep Light (`Gallery Bone`) & Dark (`Darkroom Ink`) as global site themes**, and add **optional `Warm Paper / Sepia` strictly inside the Article Reader settings** (`Bone · Sepia · Darkroom`), never changing homepage art direction or breaking brand consistency. |
| **R-10** | **Typography sprawl across mockups**: Mockups mixed 3–4 display faces (`Space Grotesk`, condensed cover font, serif hints). | Lock **3 primary families + 1 strictly scoped cover/stat face** (4 total max, self-hosted or subsetted Google Fonts): `Space Grotesk`, `Inter`, `JetBrains Mono`, plus `Barlow Condensed` *exclusively* for dark-band article covers & monumental stat numerals. |
| **R-11** | **Unlicensed / AI-only photo dependency**: No external photos are currently licensed in the repository. | Establish a **zero-block sourcing policy**: never publish unlicensed scraped imagery. Essays without approved documentary photography launch cleanly in **Mode I (custom SVG conceptual illustration × geometry)** or **Mode M**—keeping visual richness high from Day 1. |
| **R-12** | **Existing arithmetic & editorial discrepancies (`T-15`)**: `ArticlePostCollapse` states `"nearly 43% failed"` (`100 - 58.83 = 41.17%`) and `"over 77,000"` (`131,376 - 63,219 = 68,157`). | Require editorial verification of every figure **before** rendering it in oversized B3 stat blocks, diagonal bars, or cover stamps. Never amplify an unverified number graphically. |

---

## 4. Typography System

### Font Families (Locked)

| Role | Primary Family | Fallbacks | Usage Scope |
|---|---|---|---|
| **Wordmark & Display Headings** | `Space Grotesk` | `'Inter', system-ui, sans-serif` | Brand wordmark, H1/H2/H3 headings, homepage lead headlines, card titles |
| **Cover Poster & Big Stat Numerals** | `Barlow Condensed` *(strictly scoped)* | `'Space Grotesk', sans-serif` | Dark-banded article cover display titles (`≥36px`) and oversized hero/data numerals (`7,068`, `58.83%`). **Never** used for body copy, nav, or small UI labels. |
| **Body Prose & UI Controls** | `Inter` | `system-ui, -apple-system, sans-serif` | All long-form essay paragraphs, standfirsts, nav links, buttons, form fields, tables |
| **Metadata, Data & Citations** | `JetBrains Mono` | `ui-monospace, monospace` | Dispatch IDs (`NO. 04`), dates, read times, photo credits, footnotes, table numeric axes (`tabular-nums`) |
| **Bengali / Bangla Pairing (Future-Ready)** | `Noto Sans Bengali` + `Hind Siliguri` | `sans-serif` | Paired whenever Bengali quotes, proper nouns, or bilingual dispatches appear (prevents fallback mismatch) |

**Loading & Performance**: Load only required weights (`Space Grotesk`: 500, 600, 700; `Barlow Condensed`: 600, 700; `Inter`: 400, 500, 600, italic 400; `JetBrains Mono`: 400, 500) with `font-display: swap` and Latin subsetting (plus self-hosting option in `public/fonts/` for offline PWA). Enable `font-variant-numeric: tabular-nums` on **all** numerals in stats, tables, dates, and chapter rails.

### Type Scale & Hierarchy (Fluid Native Scale — **Zero `zoom: 0.67`**)

| Token | Size (`clamp` / Fixed) | Weight | Line Height | Tracking | Case | Example |
|---|---|---|---|---|---|---|
| `text-cover-poster` | `clamp(2.5rem, 6vw, 4.75rem)` | `700` (`Barlow Condensed`) | `0.94` | `-0.01em` | Uppercase | `THE SILENT COLLAPSE` |
| `text-hero-display` | `clamp(2.125rem, 4.6vw, 3.5rem)` | `700` (`Space Grotesk`) | `1.06` | `-0.03em` | Title Case | `The Country Half Its People Cannot Freely Move Through` |
| `text-h1` | `clamp(1.875rem, 3.6vw, 2.75rem)` | `700` (`Space Grotesk`) | `1.12` | `-0.025em` | Title Case | `The Journal` |
| `text-h2` | `clamp(1.4rem, 2.4vw, 1.875rem)` | `600` (`Space Grotesk`) | `1.20` | `-0.02em` | Title Case | `Why the System Failed` |
| `text-h3` | `clamp(1.125rem, 1.5vw, 1.3rem)` | `600` (`Space Grotesk`) | `1.30` | `-0.01em` | Title Case | `1. The English and ICT Gatekeeper Trap` |
| `text-standfirst` | `clamp(1.0625rem, 1.4vw, 1.25rem)` | `400` (`Inter`) | `1.55` | `-0.005em` | Sentence | Essay dek beneath title |
| `text-card-title` | `1.25rem` (`20px`) | `600` (`Space Grotesk`) | `1.25` | `-0.015em` | Title Case | `Free Tabs for SSC Toppers` |
| `text-body-sm` (`A`) | `1rem` (`16px`) mobile / `1.0625rem` (`17px`) desktop | `400` (`Inter`) | `1.68` | `0` | Sentence | Standard essay prose |
| `text-body-lg` (`A+`) | `1.125rem` (`18px`) mobile / `1.1875rem` (`19px`) desktop | `400` (`Inter`) | `1.70` | `0` | Sentence | Enlarged reader preset |
| `text-body-xl` (`A++`) | `1.25rem` (`20px`) mobile / `1.3125rem` (`21px`) desktop | `400` (`Inter`) | `1.72` | `0` | Sentence | Maximum reader preset |
| `text-ui` | `0.875rem` (`14px`) | `500` (`Inter`) | `1.35` | `0.01em` | Sentence / Caps | Buttons, nav links, form labels |
| `text-stat-lg` | `clamp(2rem, 3.5vw, 2.75rem)` | `700` (`Barlow Condensed`) | `0.95` | `-0.01em` | Numerals | `7,068`, `58.83%` |
| `text-meta-mono` | `0.6875rem` (`11px`) min / `0.75rem` (`12px`) | `500` (`JetBrains Mono`) | `1.4` | `0.08em` | Uppercase | `NO. 04 · SOCIETY & RIGHTS` |
| `text-caption` | `0.8125rem` (`13px`) | `400` (`Inter`) | `1.5` | `0` | Sentence | Photo credits & figure captions |

### Reading Comfort Rules
- **Measure**: Strict **`62ch–66ch`** (`max-w-[65ch]`) on essay prose across all desktop and tablet widths. Never stretch paragraphs across a 12-column grid.
- **Alignment**: **`text-left` (ragged-right) everywhere.** Remove legacy `text-justify` (`T-05`) to eliminate awkward spacing rivers on mobile and narrow columns.
- **Paragraph Rhythm**: `margin-bottom: 1.4em` between paragraphs; `margin-top: 3.25rem` before `<h2>` section breaks; `margin-top: 2rem` before `<h3>`.
- **Links inside prose**: `text-decoration: underline`, `text-underline-offset: 3px`, `text-decoration-thickness: 1px`, Verdigris (or Ink + subtle hover shift to Rust/Verdigris). Never rely on color alone for links.
- **Persistent Reader Font Size**: Persist `A / A+ / A++` selection in `localStorage` (`alter-font-scale`), fixing `T-19`. Respect OS font scaling / browser zoom (never cap `maximum-scale=1.0`, fixing `T-18`).

---

## 5. Colour System & Accessibility Matrix

### Architectural Tokens (Semantic CSS Variables)

B3 supports **two global themes** (`light` = *Gallery Bone*, `dark` = *Darkroom Ink*) plus **one reader-only surface tone** (`sepia` = *Archival Paper*, selectable strictly inside essays). Tailwind v4 MUST bind dark mode to `[data-theme="dark"]`:
```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```
*(Resolves `T-03`.)*

| Semantic Token | Light (*Gallery Bone*) | Dark (*Darkroom Ink*) | Reader-Only (*Sepia*) | Purpose |
|---|---|---|---|---|
| `--bg-canvas` | `#F2F1EC` | `#101112` | `#EFE7D6` | Page ground |
| `--bg-surface` | `#FAF9F5` | `#18191B` | `#F7F1E5` | Cards, panels, inputs, modals |
| `--bg-surface-alt` | `#E7E4DC` | `#212326` | `#E6DCC6` | Table headers, secondary bands, code/note boxes |
| `--bg-cover-band` | `#111112` | `#0A0B0C` | `#1F1A14` | Full-bleed dark article cover strip |
| `--border-hairline` | `#CFCBC2` | `#2E3033` | `#CBC0AA` | Decorative section/table dividers *(non-interactive)* |
| `--border-strong` | `#111112` | `#F3F1EB` | `#231D15` | Active underline, section anchor rule, sharp focus accent |
| `--border-input` | `#8D8980` | `#6B6D70` | `#847762` | Form inputs, unchecked controls (`≥3:1` WCAG 1.4.11) |
| `--ink-primary` | `#111112` | `#F3F1EB` | `#231D15` | Headings, wordmark, strong CTAs |
| `--ink-body` | `#2B2B2D` | `#D6D3CB` | `#372E22` | Long-form reading paragraphs |
| `--ink-muted` | `#595750` | `#A29E95` | `#665B4A` | Metadata, dates, captions, secondary labels |
| `--ink-on-cover` | `#F3F1EB` | `#F3F1EB` | `#F7F1E5` | Text inside dark cover bands |
| `--accent-verdigris` | `#1E5C5A` | `#4CA39F` | `#1B5250` | Primary brand accent: links, Society/Health & structural blocks |
| `--accent-rust` | `#B93829` | `#E46B5C` | `#9E3022` | Urgent data, coordinate lines, drop-trend bars, reading progress start |
| `--accent-amber` | `#C8A24B` | `#DFBC68` | `#B89038` | Graphic rings, arcs, cover highlight on dark ground *(decorative on light!)* |
| `--accent-amber-ink` | `#7D5E14` | `#DFBC68` | `#6C5010` | Readable amber text on light/sepia surfaces |
| `--accent-indigo` | `#2F3A56` | `#8E9DC4` | `#323C54` | Education / classroom duotone wash & chart series |
| `--ink-on-verdigris` | `#FAF9F5` | `#101112` | `#F7F1E5` | Text inside Verdigris stat blocks/badges |
| `--ink-on-rust` | `#FAF9F5` | `#101112` | `#F7F1E5` | Text inside Rust badges/buttons |
| `--ink-on-amber` | `#111112` | `#101112` | `#1A1510` | Text inside Amber fill blocks |
| `--focus-ring` | `#1E5C5A` | `#DFBC68` | `#1B5250` | `2px` solid keyboard `:focus-visible` outline (`offset: 2px`) |

### Mathematically Verified WCAG 2.1 Contrast Ratios

| Pair | Ratio | Standard Met | Allowed Usage |
|---|---|---|---|
| Light Ink `#111112` on Bone `#F2F1EC` | **16.69:1** | AAA | Headings, primary UI, buttons |
| Light Ink `#111112` on Paper `#FAF9F5` | **17.91:1** | AAA | Card titles, input text |
| Light Body `#2B2B2D` on Bone `#F2F1EC` | **12.49:1** | AAA | Long-form body prose |
| Light Muted `#595750` on Bone `#F2F1EC` | **6.39:1** | AA+ | Metadata, captions, dates |
| Light Muted `#595750` on SurfaceAlt `#E7E4DC` | **5.69:1** | AA | Table headers, secondary chips |
| Light Verdigris `#1E5C5A` on Bone `#F2F1EC` | **6.79:1** | AA+ | Text links, focus ring, icons |
| Light Rust `#B93829` on Bone `#F2F1EC` | **5.07:1** | AA | Urgent data text, error text |
| Light Amber `#C8A24B` on Bone `#F2F1EC` | **2.13:1** | **FAIL** | **Decorative shapes/rings ONLY — NEVER text!** |
| Light Amber Ink `#7D5E14` on Bone `#F2F1EC` | **5.33:1** | AA | Readable amber text on light |
| Light Indigo `#2F3A56` on Bone `#F2F1EC` | **9.98:1** | AAA | Education labels & headers |
| Paper `#FAF9F5` on Verdigris `#1E5C5A` | **7.29:1** | AAA | Stat blocks & badges |
| Paper `#FAF9F5` on Rust `#B93829` | **5.45:1** | AA | Alert stamps & primary error actions |
| Ink `#111112` on Amber `#C8A24B` | **7.84:1** | AAA | Text inside solid Amber blocks |
| Amber `#C8A24B` on Verdigris `#1E5C5A` | **3.19:1** | Non-Text AA | Sparkline strokes & graphic accents only |
| Amber `#C8A24B` on Obsidian `#111112` | **7.84:1** | AAA | Cover headline highlights |
| Light Input Border `#8D8980` on Paper `#FAF9F5` | **3.31:1** | Non-Text AA | Form control boundaries |
| Dark Ink `#F3F1EB` on Darkroom `#101112` | **16.74:1** | AAA | Headings, primary UI |
| Dark Body `#D6D3CB` on Darkroom `#101112` | **12.64:1** | AAA | Long-form body prose |
| Dark Muted `#A29E95` on Darkroom `#101112` | **7.08:1** | AAA | Metadata, captions, dates |
| Dark Verdigris `#4CA39F` on Darkroom `#101112` | **6.34:1** | AA+ | Links, active markers |
| Dark Rust `#E46B5C` on Darkroom `#101112` | **5.90:1** | AA | Urgent data text, error states |
| Dark Amber `#DFBC68` on Darkroom `#101112` | **10.38:1** | AAA | Focus ring, dark accents, numerals |
| Dark Indigo `#8E9DC4` on Darkroom `#101112` | **6.99:1** | AA+ | Education labels |
| Dark Input Border `#6B6D70` on Surface `#18191B` | **3.39:1** | Non-Text AA | Form control boundaries |
| Sepia Body `#372E22` on Sepia `#EFE7D6` | **10.83:1** | AAA | Reader body prose |
| Sepia Muted `#665B4A` on Sepia `#EFE7D6` | **5.40:1** | AA | Reader metadata |

### Category Colour Taxonomy
- **Society & Rights** (`society`): **Monochrome + Rust** (for sensitive human-rights reports like *post-movement*); **Verdigris + subtle Rust** (for *Society & Health* essays like *post-period*).
- **Policy & Tech** (`policy`): **Verdigris + Amber** (structured hardware, governance, e-waste diagrams).
- **Education & Reform** (`education`): **Indigo duotone + Rust** (decline/accountability metrics) **+ Amber** (structural accents).

*(Never rely solely on colour to signify category — always pair with text label, e.g., `NO. 02 · POLICY & TECH`.)*

### Theme Color & PWA Sync (`T-14`)
Update `<meta name="theme-color">` via media queries (`#F2F1EC` light, `#101112` dark) and align `site.webmanifest` `background_color`/`theme_color` with active theme tokens—replacing stale `#242424`.

---

## 6. Layout, Grid & Composition

### Global Grid System
- **Max Container Width**: `1280px` (`max-w-7xl`), centered horizontally.
- **Outer Gutters**: `16px` (`mobile <640px`), `24px` (`tablet 640–1023px`), `40px` (`desktop ≥1024px`).
- **Columns**: **12-column CSS grid** on desktop (`gap-6` = `24px` / `gap-8` = `32px`), **6-column** on tablet, **4-column / single-flow** on mobile.
- **Border Radius Policy**:
  - **Containers, cards, tables, buttons, input fields, cover bands**: **`0px` sharp architectural edges** (or subtle `2px` strictly on tiny focus indicators).
  - **Geometric masks & brand ornaments ONLY**: `9999px` circles, rings, pills inside reader settings, and `9999px 9999px 0 0` arch masks. **Zero `rounded-2xl` / `rounded-3xl` floating cards.**
- **Elevation Policy**: **Flat layered paper.** Zero blurred SaaS drop shadows (`shadow-2xl`), zero `backdrop-filter: blur(24px)` glass surfaces (`T-13`). Depth comes exclusively from **tonal surface shifts (`Bone` → `Paper` → `Obsidian`)**, **`1px` hairline rules**, and **deliberate geometric overlap**.

### Spacing Scale (`4px` / `8px` Base Rhythm)
- Micro: `4px`, `8px`, `12px`
- Component inner: `16px`, `20px`, `24px`
- Grid gutters & card separation: `24px`, `32px`
- Major section bands: `64px` (mobile), `88px–112px` (desktop)
- Article vertical rhythm: `48px–64px` before `<h2>` chapters; `32px–40px` around visual/data breaks.

### Homepage Architecture (`/`)
1. **Top Masthead Bar** (`64px` desktop / `56px` mobile): `ALTER` geometric wordmark left; `Journal`, `Topics`, `About`, `Contact` center/right; Search icon + Theme toggle right. Solid opaque canvas background with `1px` bottom hairline rule.
2. **Asymmetric Lead Hero** (`12-col`, `7/5` or `6/6` desktop split):
   - Left column: Monospace dispatch kicker (`NO. 04 · SOCIETY & RIGHTS · 12 MIN`), commanding `Space Grotesk` H1, concise 2-line standfirst, **2–3 compact verified inline stat cues** (tabular numerals), and **one sharp rectangular CTA** (`Read Dispatch →`, solid Obsidian in light mode / Bone in dark mode).
   - Right column: **Arch-masked documentary photo OR Mode I/M geometric plate** intersected by the B3 Geometric Trio (max 3–4 overlay primitives: e.g., Verdigris semicircle, Amber hollow ring, Rust coordinate rule).
   - **Rule on overlap**: Hero photo bottom may extend `32–48px` downward behind the secondary card row **strictly on `lg:` desktop** (`R-07`) — zero text or buttons may ever intersect the overlap zone.
3. **Balanced 3-Column Feature Row**: Immediately showcases Alter's multi-medium cohesion (automatically pulled from structured article data sorted by ISO date, fixing `T-06` — **no duplicated hardcoded cards**):
   - Example mix: *Education* (Indigo duotone photo + thin modular grid overlay), *Policy & Tech* (conceptual isometric SVG illustration), *Society & Health* (symbolic monochrome botanical/crescent plate).
   - Each card has: crisp `4:3` or `16:10` visual frame, monospace kicker + read time, Title Case `Space Grotesk` headline, optional 1-line summary. Whole card is an accessible `<a href="/essays/:slug">`.
4. **Archive Ledger Band** (Separated by `1px` hairline): Compact numbered index listing remaining/recent essays (`01–N`) with dispatch number, category label, date, read time, and direct hover underline—plus quiet link **`Explore full archive in The Journal →`**.
5. **Quiet Publication Footer**: `1px` strong rule top, concise Alter mission line, real links (`Journal`, `About`, `Contact`, `Privacy Policy`, `Terms of Service`, `RSS`), copyright `© 2026 Alter`.

### Journal / Archive Page (`/journal`)
- Clean header: `NO. 01–N · ARCHIVE` kicker, `The Journal` H1, short subtitle.
- Inline hairline filter bar: **Category underline tabs** (`All`, `Society & Rights`, `Policy & Tech`, `Education`) synced to URL query params (`?category=policy&q=doel`) + clean `1px`-bordered search input with explicit `aria-label`, clear (`×`) button, and live result count (`3 dispatches`).
- Deterministic reverse-chronological sorting (`publishedAt` ISO date).
- Responsive grid (`1-col` mobile / `2-col` tablet / `3-col` desktop) alternating cleanly between Photo, Illustration, and Monochrome cards.
- Thoughtful empty state (`No dispatches match "…" — clear filters`).

### Article Cover & Reading Page (`/essays/:slug`)
1. **Top Reading Bar** (`52px`, sticky opaque): Razor-thin `3px` **segmented progress track** (`Rust` → `Verdigris`, `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`, `aria-label="Reading progress"` — fixing `T-05`) built with GPU `transform: scaleX()`. Controls: context-aware `← Back` (returns to `Home` or `Journal` via history — `T-19`), centered compact `ALTER`, `A / A+ / A++`, reader-tone swatch (`Bone · Sepia · Darkroom`), and `Share` (awaited `try/catch` clipboard + error feedback — `T-11`).
2. **Article Cover Band** (`#111112` Obsidian framed neatly inside desktop Gallery Bone margins, edge-to-edge on mobile):
   - Upper hairline strip: `NO. 0X · CATEGORY · PUBLISHED DATE · READ TIME` (+ optional `AS OF DATE` for live reporting).
   - Main cover artwork: Mode P (duotone photo + geometric diagonal/arc mask), Mode I (full SVG conceptual plate), or Mode M (stark monochrome plate + single muted Rust accent).
   - Headline band: `Barlow Condensed` poster title (`THE SILENT COLLAPSE`) with optional Amber highlight word + **2 crisp tabular stat stamps** (`58.83% PASS RATE`, `202 ZERO-PASS COLLEGES`) strictly using **verified figures**.
   - Optional quiet **Editorial Note Banner** directly beneath cover for sensitive essays (*e.g., content warning on sexual violence*) and optional **Author Byline**.
3. **3-Zone Desktop Reading Grid**:
   - **Left Rail (`180px`, sticky below top bar)**: Minimal numbered vertical chapter index (`01`, `02`, `03`, …) showing active section indicator + tiny geometric quarter-arc anchor. Clicking jumps smoothly to `#section-id`. On tablet/mobile, collapses into a compact **sticky top `"02 / 06 · Section Name"` tap-to-open Contents drawer**.
   - **Center Reading Column (`62ch–66ch`, `max-w-[65ch]`)**: Standfirst, calm `Inter` prose, hairline-ruled `tabular-nums` data tables (horizontally scrollable inside thin scroll wrapper on mobile), left-ruled pull quotes (`3px` `Verdigris` or `Rust`), and **structured mid-essay visual breaks** (arch-masked photo + stat callout block, SVG bar chart, or accurate directional sparkline + monospace source credit).
   - **Right Rail (`160px`, desktop `xl:` only)**: Generous quiet breathing space; optional subtle margin footnote/citation cues or a tiny minimalist coordinate crosshair/dot mark. **Zero diamond ornaments (`R-03`) and zero distracting sticky widgets.**
4. **End-of-Essay Dossier**:
   - Structured **`Sources & Methodology`** section (hyperlinked references + `As of` verification date — resolving missing blocks on `post-movement` and `post-collapse`).
   - Clean 2-column **Previous / Next Dispatch** cards (explicitly directional — no silent wrap-around loop from last essay to first — fixing `T-19`).

### Utility Pages (`/about`, `/contact`, `/privacy`, `/terms`, `404`)
- Maintain the exact same Bone/Darkroom canvas, `1px` rules, `Space Grotesk` + `Inter` + `JetBrains Mono` hierarchy, and optional monochrome/geometric accent plate.
- **Contact Form**: Clear `1px` `--border-input` field edges, explicit `<label>`s, clear error banner dismissal (`T-10`), and transparent privacy note disclosing **Web3Forms** (if retained) or server endpoint.
- **Real `404` Route**: Clean typographic dispatch plate (`NO. 404 · PAGE NOT FOUND`) with direct links to `Home` and `The Journal` (fixing `T-01`, `T-19`).

---

## 7. Navigation Architecture

| Surface | Placement | Items & Structure | Behavior |
|---|---|---|---|
| **Desktop Masthead (`≥768px`)** | Top, `64px`, sticky opaque | Left: `ALTER` SVG mark. Center/Right: `Journal`, `Topics`, `About`, `Contact`. Far right: Search button (`/` shortcut), Theme toggle (`Light / Dark`). | Solid canvas + `1px` bottom rule; **never fades out on idle** (fixing `T-05`). Real `<a href>` links for middle-click, right-click, and SEO. |
| **Mobile Header (`<768px`)** | Top, `56px`, sticky opaque | Left: `ALTER` SVG mark. Right: Search icon, Theme toggle, Menu button (`≡` opening full-screen flat panel for `About`, `Contact`, `Privacy`, `Terms`). | Minimum `44×44px` tap targets natively (`zoom: 0.67` permanently removed). |
| **Mobile Bottom Tab Bar (`<768px`, non-article pages)** | Bottom, `56px` + `env(safe-area-inset-bottom)`, opaque | **4 tabs**: `Home`, `Journal`, `Topics`, `About` (clean `1px` top hairline, active `2px` top bar in Ink/Verdigris). | Hidden inside Article Reader so vertical reading stays uncluttered; **never drops to `0.4` opacity**. |
| **Search Overlay** | Triggered by icon or `/` key | Crisp hairline command overlay with autofocused input, live match count, keyboard `↑/↓/Enter/Esc`, category filter pills, searches title + standfirst + body + tags + date. | Instant feedback, no modal blur soup. |
| **Skip Link** | Visually hidden until focused | `<a href="#main-content">Skip to content</a>` | Mandatory first tab stop (`T-05`). |

---

## 8. Imagery, Illustration & Graphic System

### 8.1 Three Governed Essay Visual Modes (`R-08`, `R-11`)

Every article specifies `visualMode: 'photo' | 'illustration' | 'monochrome'` in its structured metadata:

| Mode | When to Use | Composition Recipe | Example (Current Catalog) |
|---|---|---|---|
| **`photo` (Mode P)** | Public-space, institutional, policy, or education stories with verified licensed documentary photos | Monochrome or Indigo duotone photo inside geometric **arch mask** or **grid frame** + 2–3 geometric overlays (`Verdigris`/`Amber`/`Rust`) + caption & credit | *No. 01 · Education — The Silent Collapse* (empty lecture hall, desk grids, exam papers) |
| **`illustration` (Mode I)** | Abstract policy/tech concepts, data audits, or cultural/health topics where symbolic art respects dignity better than literal photos | Custom flat vector / layered SVG conceptual plate (`1–1.5px` keylines + subtle grain) using Alter's locked ink tokens | *No. 02 · Policy & Tech* (exploded isometric tablet/e-waste); *No. 03 · Health* (crescent + botanical motif) |
| **`monochrome` (Mode M)** | Trauma-sensitive investigations involving violence, assault, or acute grief | High-contrast monochrome arch/geometric composition, zero playful Amber/Verdigris splashes, **single muted Rust accent strictly for verified stats & progress**, mandatory editorial note | *No. 04 · Society & Rights — The Country Half Its People Cannot Freely Move Through* |

### 8.2 Photography Rules
- **Style**: Evocative documentary, architectural, and environmental photography—natural light, honest shadows, South Asian specificity (concrete walkways, commuter bridges, wooden lecture halls, handwritten exam sheets). **No staged smiling corporate stock photos.**
- **Treatment**: Convert to **high-contrast monochrome** (`grayscale(1) contrast(1.08)`) or **Indigo duotone** (`#2F3A56` shadows / `#E9E7E0` highlights), layered with subtle `≤2.5%` matte grain overlay.
- **Masks & Proportions**:
  - Hero spread: Vertical arch (`aspect-[4/5]` or `aspect-[5/6]`, arch top `9999px 9999px 0 0`).
  - Homepage cards: `aspect-[4/3]` or `aspect-[16/10]`, sharp `0px` rectangular frame with subtle hairline grid/arc overlay.
  - Article covers: Full-width `aspect-[16/9]` (desktop) / `aspect-[4/3]` (mobile).
  - Mid-essay breaks: Horizontal arch or sharp `aspect-[3/2]` inset paired with stat callout.
- **Crop Safety**: Define explicit `object-position` per image; never auto-crop faces or key architectural subjects awkwardly.
- **Licensing & Credits (Mandatory)**: Original photography, verified public-domain/CC0, or licensed editorial stock **only**. Every photo requires a concise monospace credit caption (`Photo: Name / Source · Year`) and descriptive `alt` text (decorative geometric overlays carry `aria-hidden="true"`).
- **Delivery**: Responsive `srcset` in AVIF/WebP, `loading="lazy"` below the fold, `fetchpriority="high"` on homepage hero only, explicit `width`/`height` to prevent Cumulative Layout Shift (CLS = `0`).

### 8.3 Illustration Rules
- **Style**: Clean architectural/conceptual **vector SVG** line work paired with flat ink fills drawn from Alter's palette (`Verdigris`, `Rust`, `Amber`, `Indigo`, `Ink`, `Paper`).
- **Consistency Budget**: Maintain **uniform `1.25–1.5px` stroke weight**, consistent miter/round joins, and subtle flat tonal layering—never mix painterly watercolors, 3D renders, glossy gradients, or cartoon mascots with geometric line art.
- **Dark-Mode Adaptation**: Author inline SVGs with CSS variables (`var(--ink-primary)`, `var(--accent-verdigris)`) so illustrations adapt cleanly between Gallery Bone, Sepia, and Darkroom Ink with zero jarring white boxes.

### 8.4 Geometric Primitive Budget (Anti-Clutter Rule)
- Allowed primitives: **circle**, **semicircle**, **quarter-arc**, **concentric rings (max 3–4)**, **modular hairline grid**, **diagonal bar (strictly data-directional)**, **coordinate crosshair with dot/arrow**, **sharp rectangle**.
- **Per-visual cap**: Max **3–4 overlay primitives** on any single photo or cover spread. If removing a shape doesn't weaken framing, hierarchy, or meaning, **delete it**.

---

## 9. Component Appearance Principles

- **Buttons**: Sharp `0px` rectangular silhouette, `min-h-[44px]` on touch devices.
  - Primary: Solid Obsidian fill + Bone text (light) / Bone fill + Obsidian text (dark). Hover shifts cleanly to Verdigris (or inverts with hairline).
  - Secondary: `1px` `--border-strong` transparent outline; hover fills subtly.
- **Category Stamps**: Compact monospace uppercase text (`NO. 02 · POLICY & TECH`)—either plain text with a `4px` square/dot ink marker or flat `0px` sharp rectangular ink stamp **only** on dark covers. **No rounded pill badges wrapping every metadata item.**
- **Data Tables**: Hairline horizontal row dividers (`--border-hairline`), `--bg-surface-alt` header band, crisp `tabular-nums`, generous cell padding (`12px 16px`), wrapped in `overflow-x-auto` with subtle scroll fade hint on mobile.
- **Pull Quotes**: Wide generous vertical margin (`32px–40px`), `3px` left border in `Verdigris` (or `Rust` in Mode M), `Space Grotesk` `20–24px` medium weight, monospace attribution line beneath.
- **Key-Stat Callout Blocks**: Solid flat `Verdigris`, `Obsidian`, `Amber` (with Obsidian ink!), or `Rust` rectangle anchored cleanly alongside/overlapping a photo edge—strictly `Barlow Condensed` numeral + concise 1-line label + optional **accurate** directional SVG sparkline.
- **Sources & Editorial Note Boxes**: Quiet `--bg-surface-alt` slab, sharp `0px` edges, `1px` top hairline rule, `JetBrains Mono` label (`SOURCES & METHODOLOGY` / `EDITORIAL NOTE`).
- **Forms**: Label always visible above field (`Inter` `13px` medium), `1px` `--border-input` outline (`≥3:1`), crisp `2px` `:focus-visible` ring, clear success/error states with icon + text (errors reset cleanly on retry/timeout).

---

## 10. Motion & Interaction Principles

### Timing & Easing
- **Library**: Use already-installed `motion` (or lightweight CSS keyframes) — removing broken unused `animate-in fade-in` classes (`T-08`).
- **Standard editorial easing**: `cubic-bezier(0.22, 1, 0.36, 1)` (crisp settle, zero bouncy SaaS springs).
- **Durations**:
  - Micro-interactions (hover ink, underline draw, focus ring): `150–180ms`
  - View/route transitions & search drawer: `220–280ms`
  - Geometric image mask reveal (`clip-path`): `420–480ms` (runs once on entry)
  - Overlay ring/coordinate settle delay: `80–120ms` stagger after photo mask

### Signature Interactions
1. **Masked Photo Hover**: Subtle `scale(1.03)` zoom *inside* the stationary geometric arch mask while the intersecting ring shifts softly (`translate(4px, -3px)`).
2. **Reading Progress Rule**: GPU-composited `transform: scaleX()` throttled via `requestAnimationFrame` (or CSS `animation-timeline: scroll()` where supported — fixing `T-13`).
3. **Chapter Rail Tracking**: `IntersectionObserver` highlights the active essay section (`01–06`) with a crisp bar/color flip; smooth scroll on click.
4. **Coordinate / Sparkline Draw**: Optional one-shot `stroke-dashoffset` draw when a chart enters viewport (`viewport={{ once: true }}`).
5. **Section Deep-Linking & Citation Copy**: Hovering an `<h2>` reveals a subtle `#` link icon to copy direct section URL with brief non-intrusive toast confirmation.

### Reduced-Motion & Performance Guardrails
- Wrap global motion in `<MotionConfig reducedMotion="user">` and include `@media (prefers-reduced-motion: reduce)` CSS overrides:
  - Disable mask wipes, parallax shifts, hover zooms, and line-draw animations.
  - Keep instant state/contrast changes and static progress width updates.
- **Strictly forbid**: fullscreen `filter: blur()` animated meshes (`bg-mesh`), scroll-jacking libraries, draggable headlines, auto-playing hero videos, and idle nav dimming.

---

## 11. Responsive Design Behaviour

| Breakpoint | Range | Homepage Behavior | Article Reader Behavior | Navigation |
|---|---|---|---|---|
| **Mobile** | `< 640px` (`< md`) | Single column. Arch-masked hero visual at top → kicker → headline → inline verified stats → CTA → stacked 1-col essay cards (zero overlap). | Edge-to-edge cover band → single reading column (`16px` padding, `16px+` body, `text-left`) → full-width mid-essay visual breaks → scrollable data tables. | `56px` sticky top bar (`ALTER`, Search, Theme, Menu) + `56px` opaque bottom 4-tab bar (hidden inside essays). Compact sticky chapter bar inside essays. |
| **Tablet** | `640px–1023px` (`md`) | Clean `6-col` grid; hero switches to compact `50/50` split (on `768px+`) or stacked; `2-col` essay grid below (zero negative overlap). | Framed cover with `24px` outer margins; centered `64ch` reading column; collapsible top Contents bar. | Top masthead bar (`64px`), no bottom tab bar needed on `≥768px`. |
| **Desktop** | `1024px–1279px` (`lg`) | Full `12-col` asymmetric hero (`6/6` or `7/5`) with subtle `32–48px` visual overlap above 3-col feature row; Archive Ledger below. | Cover framed inside Bone margins; **2-zone reader** (sticky left chapter rail + centered `64ch` prose). | Full `64px` top masthead with `/` search shortcut. |
| **Wide Desktop** | `≥ 1280px` (`xl`) | Max `1280px` container with generous gallery outer margins holding steady proportion. | Full **3-zone reader** (left rail + `64ch` prose + quiet right margin space/notes). | Full `64px` top masthead. |

**Mandatory Mobile Rule**: Permanently delete `@media (max-width: 768px) { body { zoom: 0.67; } }` (`T-02`). All touch targets must be **`≥ 44×44px`**.

---

## 12. Cross-Platform Identity Guidelines

Alter's design system must export **platform-agnostic JSON/CSS tokens** (`canvas`, `surface`, `hairline`, `ink`, `body`, `muted`, `verdigris`, `rust`, `amber`, `indigo`, type ramp, radii, spacing) so Web, Desktop, and Mobile feel unmistakably related while respecting native ergonomics:

### Web & PWA
- Clean SSR/SPA History API URLs (`/`, `/journal`, `/topics/:slug`, `/essays/:slug`, `/about`, `/contact`, `/privacy`, `/terms`, `404`).
- Full per-page SEO (`<title>`, meta description, `og:image` auto-matching B3 cover design, `twitter:card`, canonical URL, JSON-LD `Article` & `BreadcrumbList`), `sitemap.xml`, `robots.txt`, and **RSS feed**.
- Offline-first PWA: service worker caching essay JSON/Markdown + fonts + SVG/WebP plates for zero-signal reading; `"any"` + `"maskable"` manifest icons with outlined `ALTER` SVG mark.
- Clean `@media print` stylesheet rendering essays as crisp monochrome chapbooks (hiding nav/overlays, revealing full URLs on hyperlinks).

### Windows / macOS Desktop App
- Adapts B3 into a **structured editorial workspace window**:
  - Slim left collapsible sidebar (`Home`, `Journal`, `Topics`, `Bookmarks`, `Reading List` — separated by `1px` `--border-hairline`).
  - Main pane preserves full B3 typography, Bone/Darkroom/Sepia surfaces, arch-masked covers, and keyboard-driven **Command Palette (`⌘K` / `Ctrl+K`)** reusing the Search overlay design.
  - Native window chrome respects active light/dark theme; optional distraction-free Focus Mode collapses sidebar cleanly to leave only `64ch` essay prose + thin progress rule.

### Android / iOS Mobile App
- Maps directly onto **native navigation idioms** without shrinking desktop layouts:
  - Bottom tab bar (`Home`, `Journal`, `Topics`, `Saved/About`) matching our mobile web 4-tab rhythm with `1px` hairline top border and zero blur.
  - Native pull-to-refresh, horizontal swipe between adjacent essays (with explicit prev/next hint), **Dynamic Type / system font-scale support**, and subtle haptic tick on chapter jumps or bookmarking.
  - Dark/Light/Sepia reading modes persist locally and sync seamlessly when accounts/bookmarks are introduced later.
  - Native offline essay downloads preserve vector SVG illustrations sharply at low file size for variable mobile networks in South Asia.

---

## 13. Accessibility Checklist (Mandatory Implementation Gate)

- [ ] **WCAG 2.1 AA minimum** across all text (`≥4.5:1` normal, `≥3:1` large) and non-text UI boundaries/focus indicators (`≥3:1`). Verified Amber rule (`#C8A24B` never used as text on light ground).
- [ ] **Semantic HTML**: Single `<h1>` per page; strict heading hierarchy (`h1 → h2 → h3`); `<a href>` for all navigation & essay cards; `<button type="button">` for actions.
- [ ] **Keyboard Navigation**: Skip-to-content link, visible `2px` `:focus-visible` ring on every interactive control, `Esc` closes search/menus/drawers, arrow keys inside overlays.
- [ ] **ARIA State Hygiene**: `aria-label` on icon-only buttons & search input; `aria-pressed` on filter tabs, theme toggle & font-size presets; `aria-current="page"` on active nav links; complete `role="progressbar"` attributes on reading progress bar.
- [ ] **Alt Text & Data Fallbacks**: Meaningful `alt` descriptions on documentary photos & conceptual illustrations; `aria-hidden="true"` on decorative geometric overlays; text/table equivalents alongside charts & sparklines.
- [ ] **Reflow & Zoom**: Works cleanly down to `320px` width and `200%` browser zoom with no horizontal page overflow (only tables scroll internally). Remove `maximum-scale=1.0`.
- [ ] **Reduced Motion**: Global `@media (prefers-reduced-motion: reduce)` and `<MotionConfig reducedMotion="user">`.
- [ ] **Sensitivity Care**: Clear editorial content notes above trauma-sensitive essays (*Mode M*).

---

## 14. Elements That Must Be Avoided

1. **Rounded SaaS / glassmorphic cards** (`rounded-2xl`, `rounded-3xl`, `backdrop-filter: blur(24px)`, glowing orb meshes).
2. **Amber `#C8A24B` text on light Bone/Paper backgrounds** (`2.13:1` failure) or low-contrast white text over solid Amber.
3. **Unrelated ornaments** (diamond rules from Direction C, cartoon clip-art, random floating blobs, neon glow gradients).
4. **Heavy black brutalist borders around every card** (breaks B3's gallery breathing room) — keep `1px` hairlines disciplined.
5. **Decorative fake data** (sparklines curving upward on downward metrics, unverified arithmetic amplified in cover stamps).
6. **Unlicensed scraped photography** or cheerful stock images that undermine investigative credibility.
7. **Playful saturated graphics on trauma-sensitive investigations** (must enforce Mode M Monochrome Restraint).
8. **Idle-fading navigation bars** (`opacity: 0.4`), mobile `zoom: 0.67`, `text-justify` prose, or silent hash-only routing.
9. **Scroll-jacking, auto-playing video heroes, pop-up modals, cookie banners, ad slots, or fake engagement metrics.**
10. **Mixing wordmark fonts** (must stay unified `Space Grotesk` outlined SVG everywhere).

---

## 15. Authoritative Pre-Implementation Notes (Action Required Later)

Before starting code implementation (pending your explicit go-ahead), the next build phase should bundle these non-visual prerequisites from `TECHNICAL_ISSUES.md` and `CONTENT_INVENTORY.md`:
1. **Single Source of Truth Content Model**: Migrate the 4 essays out of hardcoded JSX into structured Markdown/MDX or typed content files with ISO `publishedAt`, optional `asOfDate`, `author`, `visualMode`, `sources[]`, and `sensitivityNote` (`T-06`).
2. **Real Routing & SEO**: History API routes (`/essays/:slug`), real `404`, dynamic `<title>`/OG/Twitter/JSON-LD, `sitemap.xml`, `robots.txt`, RSS (`T-01`, `T-04`).
3. **Fact-Check Pass**: Verify the arithmetic flags in `post-collapse` (`41.17%` vs `"nearly 43%"`; `68,157` vs `"over 77,000"`), clarify police vs. monitoring data in `post-movement`, fix typo in `post-tabs` H2, and add missing `Sources` dossiers to `post-movement` and `post-collapse` (`T-15`).
4. **Technical Cleanup**: Remove `zoom: 0.67` (`T-02`), bind `@custom-variant dark` (`T-03`), fix `ContactForm` error reset + Web3Forms disclosure (`T-10`), decide fate of unused Gemini `/api/chat` and `/api/analyze-essay` routes (`T-07`), replace `favicon.svg` text with outlined `ALTER` paths (`T-14`).

---

*This document supersedes the exploratory B3 notes in `CREATIVE_DIRECTIONS.md` as Alter's single authoritative design contract. No implementation work will begin until explicitly approved.*
