# Alter — Design System Specification (`B3`)

> **Document Status**: **Implementation-Ready Specification (Documentation Only)** — derived strictly from `CREATIVE_DIRECTION.md` (**B3 — Contemporary Graphic Expression**).  
> **Code Status**: **No application code, CSS, components, or functionality have been modified.** Wait for explicit implementation approval before applying these tokens.  
> **Repository / Branch Status**: This workspace is not a Git repository (`fatal: not a git repository`). No `redesign` branch exists and no commits were made to `main`. Saved directly in the project root.  
> **Target Stack**: React 19 · TypeScript · Vite 8 · Tailwind CSS v4 (`@import "tailwindcss";` + `@theme` + `@custom-variant dark`) · `motion` v12 · `lucide-react` — designed with platform-agnostic semantic tokens exportable to Windows/macOS and iOS/Android shells.

---

## 0. Visual References & 9-Item Specimen Library

### 0.1 The Four Authoritative B3 Visual References

*(Note: No separate external attachments were present in the latest prompt; the four references analyzed below are the approved B3 reference mockups stored in `/src/assets/images/`.)*

| Ref | View | Path | Intentional Design Decisions (Adopted) | Mockup Artifacts / Inconsistencies (Corrected in Spec) |
|---|---|---|---|---|
| **Ref 1** | **Desktop Homepage** | `/src/assets/images/b3_desktop_home_1797340972530.jpg` | Bold geometric `ALTER` wordmark; open gallery bone canvas (`#F2F1EC`); asymmetric hero pairing left-aligned headline with arch-masked B&W urban photo; intersecting Verdigris semicircle + Amber hollow ring + Rust coordinate rule; 3-column mixed-medium card row (Indigo photo+grid, isometric illustration, monochrome symbolic plate) | Placeholder standfirst typo (`"alove tirony amond"`); garbled CTA (`"SHARP · RRECTION"`); floating decorative origami bird icon omitted to keep geometric primitive cap tight (`≤4` overlays); bottom overlap strictly clamped (`-36px`, `lg+` only, never touching text) |
| **Ref 2** | **Mobile Homepage** | `/src/assets/images/b3_mobile_home_1797340972363.jpg` | Intentional vertical mobile poster rhythm; large arch-masked commuter walkway photo with Amber ring + Verdigris corner blocks; clear headline + inline tabular stats (`7,068 CASES · 84% HARASSED`); Indigo duotone desk card with circle/line overlay; opaque bottom 4-tab bar | Wordmark rendered in **serif** (`ALTER`) instead of Ref 1's geometric sans → **unified to outlined `Space Grotesk` SVG across all viewports** |
| **Ref 3** | **Article Cover** | `/src/assets/images/b3_article_cover_1797340973676.jpg` | Framed bone margin around full-bleed Indigo-charcoal duotone exam-hall photo; solid `#111112` top headline band with condensed uppercase title (`Barlow Condensed`) + Amber highlight word + crisp tabular stat stamps (`58.83%`, `202`); data-true **downward** Rust diagonal drop bar + concentric Amber arcs | Random floating tilted wireframe notebooks scattered over desks → **omitted** in favor of clean architectural geometry and strict `≤4` primitive cap |
| **Ref 4** | **Article Reading Page** | `/src/assets/images/b3_article_reader_1797340973901.jpg` | Quiet `#F2F1EC` reading canvas; razor-thin `3px` segmented progress bar (Rust → Verdigris); minimal top bar (`Back · ALTER · A/A+`); sticky left numbered chapter rail (`01–04`); horizontal arch-masked photo overlapped by Verdigris `58.83%` stat block + monospace credit | Body placeholder gibberish; **right-margin diamond ornament** (borrowed from Direction C → **removed**); **upward-sloping sparkline** contradicting a `58.83%` *drop* → **corrected to accurate downward slope** |

### 0.2 Nine Visual Design Specimens

*(Specimens are art-direction previews only; where minor AI-generated text quirks appear inside raster previews, the written token values and accessibility rules in this document strictly supersede them.)*

| # | Specimen Topic | File Path |
|---|---|---|
| 1–2 | **Colour Palette & Typography Hierarchy** | `/src/assets/images/ds_specimen_tokens_type_1797352326637.jpg` |
| 3 | **Geometric Compositions & Cards** | `/src/assets/images/ds_specimen_geometry_cards_1797352328509.jpg` |
| 4 | **Illustration Style & Subject Metaphors** | `/src/assets/images/ds_verify_illustration_system_1797352479638.jpg` |
| 5 | **Photography Treatment & Duotone Spec** | `/src/assets/images/ds_verify_photo_treatment_1797352478631.jpg` |
| 6 | **Homepage Layout Verification (Ref 1)** | `/src/assets/images/ds_verify_homepage_1797352478091.jpg` |
| 7 | **Mobile Layout Verification (Ref 2)** | `/src/assets/images/ds_verify_mobile_1797352480034.jpg` |
| 8–9 | **Article Cover & Reader Pair (Refs 3–4)** | `/src/assets/images/ds_verify_article_pair_1797352481242.jpg` |
| + | **Components & Interactive States** | `/src/assets/images/ds_specimen_components_1797352326092.jpg` |
| + | **Responsive 3-Breakpoint Blueprint** | `/src/assets/images/ds_specimen_layouts_1797352329150.jpg` |

---

## 1. Design Token Architecture

### Naming Convention
All tokens follow a **three-tier semantic hierarchy**:
1. **Primitive (`--p-*`)**: Raw immutable values (hex colors, font stacks, raw radii). Never referenced directly in UI components.
2. **Semantic (`--bg-*`, `--ink-*`, `--border-*`, `--accent-*`, `--status-*`)**: Theme-aware roles switched via `:root` (Light *Gallery Bone*), `[data-theme="dark"]` (Dark *Darkroom Ink*), and `[data-reader-tone="sepia"]` (Reader-only *Archival Paper*).
3. **Component (`--btn-*`, `--input-*`, `--card-*`, `--nav-*`, `--progress-*`)**: Optional aliases scoped strictly to complex components.

### 1.1 Color Primitives (`--p-*`)

```css
/* Neutrals — Warm Gallery Paper to Deep Darkroom Ink */
--p-bone-50:        #FAF9F5;  /* Paper surface */
--p-bone-100:       #F2F1EC;  /* Gallery bone canvas */
--p-bone-200:       #E7E4DC;  /* Surface alt / table header */
--p-bone-300:       #CFCBC2;  /* Hairline divider (light) */
--p-stone-500:      #8D8980;  /* Input border (light, ≥3:1) */
--p-stone-600:      #68655D;  /* Placeholder (light, ≥5.5:1) */
--p-stone-700:      #595750;  /* Muted ink (light) */
--p-ink-800:        #2B2B2D;  /* Body ink (light) */
--p-ink-950:        #111112;  /* Primary obsidian ink */

/* Darkroom Neutrals */
--p-dark-950:       #0A0B0C;  /* Cover band (dark) */
--p-dark-900:       #101112;  /* Darkroom canvas */
--p-dark-850:       #18191B;  /* Card / modal surface (dark) */
--p-dark-800:       #212326;  /* Surface alt (dark) */
--p-dark-700:       #2E3033;  /* Hairline divider (dark) */
--p-dark-500:       #6B6D70;  /* Input border (dark, ≥3:1) */
--p-dark-400:       #928E85;  /* Placeholder (dark, ≥5.3:1) */
--p-dark-300:       #A29E95;  /* Muted ink (dark) */
--p-dark-200:       #D6D3CB;  /* Body ink (dark) */
--p-dark-50:        #F3F1EB;  /* Primary ink (dark) */

/* Sepia Reader-Only Neutrals */
--p-sepia-50:       #F7F1E5;
--p-sepia-100:      #EFE7D6;
--p-sepia-200:      #E6DCC6;
--p-sepia-300:      #CBC0AA;
--p-sepia-500:      #847762;
--p-sepia-700:      #665B4A;
--p-sepia-800:      #372E22;
--p-sepia-950:      #231D15;

/* Brand Accents — Graphic Spot Inks */
--p-verdigris-700:  #154240;  /* Active / pressed (light) */
--p-verdigris-600:  #1E5C5A;  /* Primary accent (light) */
--p-verdigris-sep:  #1B5250;  /* Verdigris (sepia) */
--p-verdigris-400:  #4CA39F;  /* Primary accent (dark) */
--p-verdigris-300:  #66BDB8;  /* Active / pressed (dark) */

--p-rust-700:       #8F291D;  /* Hover / deep (light) */
--p-rust-600:       #B93829;  /* Urgent data (light) */
--p-rust-sep:       #9E3022;  /* Rust (sepia) */
--p-rust-400:       #E46B5C;  /* Urgent data (dark) */

--p-amber-700:      #7D5E14;  /* Readable Amber Ink (light) */
--p-amber-sep-ink:  #6C5010;  /* Readable Amber Ink (sepia) */
--p-amber-500:      #C8A24B;  /* Decorative graphic fill/ring ONLY on light */
--p-amber-400:      #DFBC68;  /* Dark accent & focus ring */

--p-indigo-700:     #2F3A56;  /* Education duotone & ink (light) */
--p-indigo-sep:     #323C54;  /* Education (sepia) */
--p-indigo-300:     #8E9DC4;  /* Education ink (dark) */

/* Semantic Feedback */
--p-success-700:    #1B5E42;
--p-success-100:    #E6F0EB;
--p-success-400:    #67C49C;
--p-success-950:    #14261E;

--p-error-700:      #A82F22;
--p-error-100:      #F7E8E6;
--p-error-400:      #E9786A;
--p-error-950:      #2B1715;

--p-warning-100:    #F6EFDD;
--p-warning-950:    #262012;

--p-info-100:       #E6E9F0;
--p-info-400:       #97A7CD;
--p-info-950:       #181D29;
```

### 1.2 Spacing, Radii, Elevation, Opacity, Z-Index & Transitions

```css
/* Spacing Scale — 4px / 8px Base Grid */
--space-0:   0rem;      /* 0px */
--space-1:   0.25rem;   /* 4px */
--space-2:   0.5rem;    /* 8px */
--space-3:   0.75rem;   /* 12px */
--space-4:   1rem;      /* 16px */
--space-5:   1.25rem;   /* 20px */
--space-6:   1.5rem;    /* 24px */
--space-8:   2rem;      /* 32px */
--space-10:  2.5rem;    /* 40px */
--space-12:  3rem;      /* 48px */
--space-16:  4rem;      /* 64px */
--space-20:  5rem;      /* 80px */
--space-24:  6rem;      /* 96px */
--space-28:  7rem;      /* 112px */

/* Border Radii — Sharp Architecture + Geometric Masks ONLY */
--radius-none:    0px;                        /* Cards, buttons, inputs, tables, modals */
--radius-xs:      2px;                        /* Focus-indicator micro softening (optional) */
--radius-full:    9999px;                     /* Circles, rings, dots, swatches ONLY */
--radius-arch-v:  9999px 9999px 0 0;          /* Vertical arch image mask */
--radius-arch-h:  0 9999px 9999px 0;          /* Optional horizontal arch mask */

/* Elevation / Shadows — Flat Paper System (NO SaaS blur shadows) */
--shadow-none:    none;
--shadow-popover: 0 0 0 1px var(--border-strong);      /* Crisp ink rule frame */
--shadow-overlay: 0 10px 28px rgba(17, 17, 18, 0.14);  /* Strictly modals/dialogs only */
--shadow-overlay-dark: 0 12px 32px rgba(0, 0, 0, 0.55);

/* Opacity Tokens */
--opacity-disabled:  0.45;  /* Disabled button/input */
--opacity-backdrop:  0.72;  /* Modal scrim (dark ink) */
--opacity-grain:     0.025; /* Matte paper SVG noise overlay */
--opacity-grid-line: 0.18;  /* Optional modular photo overlay grid */

/* Z-Index Scale */
--z-base:       0;
--z-overlay-art: 10;  /* Geometric rings/bars intersecting photos */
--z-overlap:    15;   /* Desktop hero image tucked behind row (lg+) */
--z-sticky:     20;   /* Article chapter rail */
--z-header:     30;   /* Top masthead & bottom mobile tab bar */
--z-progress:   35;   /* 3px reading progress bar */
--z-dropdown:   40;   /* Popovers, reader tone selector, contents drawer */
--z-modal:      50;   /* Search command overlay, mobile menu drawer */
--z-toast:      60;   /* Copy-link / clipboard status toast */

/* Motion Tokens */
--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);
--ease-linear:    linear;
--duration-fast:   160ms;  /* Hover, underline, active swap */
--duration-base:   240ms;  /* Route fade, dropdown, search drawer */
--duration-reveal: 440ms;  /* One-shot photo mask reveal */
--duration-stagger: 90ms;  /* Ring/coordinate offset after mask */

/* Container & Reading-Measure Tokens */
--container-max:      80rem;   /* 1280px */
--container-narrow:   48rem;   /* 768px (utility pages) */
--measure-prose:      65ch;    /* Long-form essay column */
--measure-standfirst: 56ch;    /* Hero & article dek */
--rail-left:          180px;   /* Sticky desktop chapter rail */
--rail-right:         160px;   /* Quiet xl margin / notes */
--header-h-mobile:    56px;
--header-h-desktop:   64px;
--tabbar-h-mobile:    56px;

/* Photography Treatment Tokens */
--filter-photo-mono:    grayscale(1) contrast(1.08) brightness(0.98);
--filter-photo-duotone: grayscale(1) contrast(1.12); /* Paired with multiply Indigo #2F3A56 layer */
--duotone-indigo-wash:  rgba(47, 58, 86, 0.42);      /* mix-blend-mode: multiply or color */
--photo-aspect-hero:    4 / 5;
--photo-aspect-card:    4 / 3;
--photo-aspect-cover:   16 / 9;
--photo-aspect-inset:   3 / 2;

/* Geometric Shape Tokens */
--geo-stroke-thin:    1px;     /* Coordinate lines, modular grids */
--geo-stroke-vector:  1.5px;   /* Inline conceptual SVG illustrations */
--geo-stroke-ring:    16%;     /* Hollow Amber ring thickness relative to diameter */
--geo-dot-size:       6px;     /* Terminal dot on coordinate line */
--geo-badge-dot:      4px;     /* Square dot next to monospace category label */
--geo-overlay-cap:    4;       /* Max overlay primitives per photo/cover spread */
```

---

## 2. Semantic Theme Definitions (Light · Dark · Sepia)

Tailwind v4 MUST bind `dark:` directly to the manual theme attribute (fixing `T-03`):
```css
@import "tailwindcss";
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
```

| Semantic Token | Light (`:root` / `Gallery Bone`) | Dark (`[data-theme="dark"]` / `Darkroom Ink`) | Reader-Only (`[data-reader-tone="sepia"]`) |
|---|---|---|---|
| `--bg-canvas` | `#F2F1EC` | `#101112` | `#EFE7D6` |
| `--bg-surface` | `#FAF9F5` | `#18191B` | `#F7F1E5` |
| `--bg-surface-alt` | `#E7E4DC` | `#212326` | `#E6DCC6` |
| `--bg-cover-band` | `#111112` | `#0A0B0C` | `#1F1A14` |
| `--bg-scrim` | `rgba(17, 17, 18, 0.72)` | `rgba(0, 0, 0, 0.78)` | `rgba(25, 20, 14, 0.74)` |
| `--border-hairline` | `#CFCBC2` | `#2E3033` | `#CBC0AA` |
| `--border-strong` | `#111112` | `#F3F1EB` | `#231D15` |
| `--border-input` | `#8D8980` | `#6B6D70` | `#847762` |
| `--ink-primary` | `#111112` | `#F3F1EB` | `#231D15` |
| `--ink-body` | `#2B2B2D` | `#D6D3CB` | `#372E22` |
| `--ink-muted` | `#595750` | `#A29E95` | `#665B4A` |
| `--ink-placeholder` | `#68655D` | `#928E85` | `#726552` |
| `--ink-on-cover` | `#F3F1EB` | `#F3F1EB` | `#F7F1E5` |
| `--accent-verdigris` | `#1E5C5A` | `#4CA39F` | `#1B5250` |
| `--accent-verdigris-hover` | `#154240` | `#66BDB8` | `#133C3A` |
| `--accent-rust` | `#B93829` | `#E46B5C` | `#9E3022` |
| `--accent-rust-hover` | `#8F291D` | `#EC8679` | `#7D2418` |
| `--accent-amber` | `#C8A24B` *(decorative on light!)* | `#DFBC68` | `#B89038` *(decorative on sepia!)* |
| `--accent-amber-ink` | `#7D5E14` | `#DFBC68` | `#6C5010` |
| `--accent-indigo` | `#2F3A56` | `#8E9DC4` | `#323C54` |
| `--ink-on-verdigris` | `#FAF9F5` | `#101112` | `#F7F1E5` |
| `--ink-on-rust` | `#FAF9F5` | `#101112` | `#F7F1E5` |
| `--ink-on-amber` | `#111112` | `#101112` | `#1A1510` |
| `--focus-ring` | `#1E5C5A` | `#DFBC68` | `#1B5250` |
| `--status-success` | `#1B5E42` | `#67C49C` | `#1B5E42` |
| `--status-success-bg` | `#E6F0EB` | `#14261E` | `#E1E9DB` |
| `--status-error` | `#A82F22` | `#E9786A` | `#9E2B1E` |
| `--status-error-bg` | `#F7E8E6` | `#2B1715` | `#F0DDD4` |
| `--status-warning` | `#7D5E14` | `#DFBC68` | `#6C5010` |
| `--status-warning-bg` | `#F6EFDD` | `#262012` | `#EBE0C6` |
| `--status-info` | `#2F3A56` | `#97A7CD` | `#2F3A56` |
| `--status-info-bg` | `#E6E9F0` | `#181D29` | `#E1E2DF` |

**PWA Metadata Sync (`T-14`)**:
- `<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F2F1EC">`
- `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#101112">`

---

## 3. Typography System

### 3.1 Font Stack Tokens

```css
--font-display:  'Space Grotesk', 'Inter', system-ui, -apple-system, sans-serif;
--font-cover:    'Barlow Condensed', 'Space Grotesk', system-ui, sans-serif;
--font-body:     'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
--font-mono:     'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
--font-bangla:   'Noto Sans Bengali', 'Hind Siliguri', sans-serif;
```

**Required Weights**:
- `Space Grotesk`: `500`, `600`, `700`
- `Barlow Condensed`: `600`, `700` *(strictly cover titles `≥36px` & oversized stat numerals)*
- `Inter`: `400`, `500`, `600`, `400 italic`
- `JetBrains Mono`: `400`, `500`

### 3.2 Complete Typographic Scale (Native Fluid — Zero Mobile `zoom`)

| Token | Font | Mobile (`390px`) | Desktop (`1280px`) | Weight | Line Height | Tracking | Transform |
|---|---|---|---|---|---|---|---|
| `--type-wordmark` | `Space Grotesk` | `18px` | `20px` | `700` | `1.0` | `0.06em` | Uppercase *(outlined SVG logo)* |
| `--type-cover-poster` | `Barlow Condensed` | `40px` (`2.5rem`) | `76px` (`4.75rem`) | `700` | `0.94` | `-0.01em` | Uppercase |
| `--type-hero` | `Space Grotesk` | `34px` (`2.125rem`) | `56px` (`3.5rem`) | `700` | `1.06` | `-0.03em` | Title Case |
| `--type-h1` | `Space Grotesk` | `30px` (`1.875rem`) | `44px` (`2.75rem`) | `700` | `1.12` | `-0.025em` | Title Case |
| `--type-h2` | `Space Grotesk` | `22px` (`1.375rem`) | `30px` (`1.875rem`) | `600` | `1.20` | `-0.02em` | Title Case |
| `--type-h3` | `Space Grotesk` | `18px` (`1.125rem`) | `21px` (`1.3125rem`) | `600` | `1.30` | `-0.01em` | Title Case |
| `--type-standfirst` | `Inter` | `17px` (`1.0625rem`) | `20px` (`1.25rem`) | `400` | `1.55` | `-0.005em` | Sentence |
| `--type-card-title` | `Space Grotesk` | `19px` (`1.1875rem`) | `20px` (`1.25rem`) | `600` | `1.25` | `-0.015em` | Title Case |
| `--type-pullquote` | `Space Grotesk` | `20px` (`1.25rem`) | `24px` (`1.5rem`) | `500` | `1.38` | `-0.015em` | Sentence |
| `--type-body-a` *(default)* | `Inter` | `16px` (`1rem`) | `17px` (`1.0625rem`) | `400` | `1.68` | `0` | Sentence |
| `--type-body-a1` *(`A+`)* | `Inter` | `18px` (`1.125rem`) | `19px` (`1.1875rem`) | `400` | `1.70` | `0` | Sentence |
| `--type-body-a2` *(`A++`)* | `Inter` | `20px` (`1.25rem`) | `21px` (`1.3125rem`) | `400` | `1.72` | `0` | Sentence |
| `--type-ui` | `Inter` | `14px` (`0.875rem`) | `14px` (`0.875rem`) | `500` | `1.35` | `0.01em` | Sentence |
| `--type-stat-lg` | `Barlow Condensed` | `32px` (`2rem`) | `44px` (`2.75rem`) | `700` | `0.95` | `-0.01em` | `tabular-nums` |
| `--type-caption` | `Inter` | `13px` (`0.8125rem`) | `13px` (`0.8125rem`) | `400` | `1.50` | `0` | Sentence |
| `--type-mono` | `JetBrains Mono` | `11px` (`0.6875rem`) | `12px` (`0.75rem`) | `500` | `1.40` | `0.08em` | Uppercase, `tabular-nums` |

### 3.3 Long-Form Article Typography Rules
- **Measure**: `max-width: 65ch` (`~620–680px` depending on `A/A+/A++` preset).
- **Alignment**: `text-align: left` everywhere (never `text-justify`).
- **Spacing**: `p + p { margin-top: 1.4em; }`, `h2 { margin: 3.25rem 0 1.25rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border-hairline); }`, `h3 { margin: 2rem 0 0.75rem; }`, `ul/ol { margin: 1.25rem 0 1.5rem 1.25rem; }`, `li { margin-bottom: 0.65rem; line-height: 1.65; }`.
- **Links**: Underlined (`1px` thickness, `3px` offset), color `var(--accent-verdigris)` → hover `var(--accent-rust)`.
- **Numerals**: Always apply `font-variant-numeric: tabular-nums lining-nums;` on stats, tables, dates, dispatch IDs, and chapter counters.
- **No Drop Caps**: Drop caps belong to Direction C (Literary Salon), not B3. Keep openings clean, crisp, and direct.

---

## 4. Colour Usage & Verified Contrast Matrix

### Semantic Roles
| Purpose | Light | Dark | Rule |
|---|---|---|---|
| Links & structural UI accents | `Verdigris #1E5C5A` (`6.79:1`) | `Verdigris #4CA39F` (`6.34:1`) | Pair with underline on inline links |
| Urgent stats, error, trend drops | `Rust #B93829` (`5.07:1`) | `Rust #E46B5C` (`5.90:1`) | Always pair with clear label/icon |
| Highlight shapes, rings, cover display | `Amber #C8A24B` | `Amber #DFBC68` (`10.38:1`) | **Never text on light Bone/Paper (`2.13:1`!)** |
| Readable amber text (light/sepia) | `Amber Ink #7D5E14` (`5.33:1`) | `Amber #DFBC68` (`10.38:1`) | Safe for badges/notes on light ground |
| Education duotone & accents | `Indigo #2F3A56` (`9.98:1`) | `Indigo #8E9DC4` (`6.99:1`) | Primary wash for Education essays |

### Verified State & Feedback Contrast Ratios (WCAG 2.1 AA/AAA)
| State Pair | Ratio | Status |
|---|---|---|
| Primary Button Light (`#FAF9F5` on `#111112`) | **17.91:1** | AAA |
| Primary Button Light Hover (`#FAF9F5` on `#1E5C5A`) | **7.29:1** | AAA |
| Primary Button Light Active (`#FAF9F5` on `#154240`) | **10.57:1** | AAA |
| Primary Button Dark (`#101112` on `#F3F1EB`) | **16.74:1** | AAA |
| Primary Button Dark Hover (`#101112` on `#4CA39F`) | **6.34:1** | AA+ |
| Primary Button Dark Active (`#101112` on `#66BDB8`) | **8.58:1** | AAA |
| Secondary Hover Light (`#111112` on `#E7E4DC`) | **14.85:1** | AAA |
| Secondary Hover Dark (`#F3F1EB` on `#212326`) | **13.95:1** | AAA |
| Light Placeholder (`#68655D` on `#FAF9F5`) | **5.52:1** | AA+ |
| Dark Placeholder (`#928E85` on `#18191B`) | **5.39:1** | AA+ |
| Input Border Light (`#8D8980` on `#FAF9F5`) | **3.31:1** | Non-Text AA (`≥3:1`) |
| Input Border Dark (`#6B6D70` on `#18191B`) | **3.39:1** | Non-Text AA (`≥3:1`) |
| Success Light (`#1B5E42` on `#E6F0EB`) | **6.61:1** | AA+ |
| Error Light (`#A82F22` on `#F7E8E6`) | **5.70:1** | AA+ |
| Warning Light (`#7D5E14` on `#F6EFDD`) | **5.26:1** | AA |
| Info Light (`#2F3A56` on `#E6E9F0`) | **9.29:1** | AAA |
| Success Dark (`#67C49C` on `#14261E`) | **7.51:1** | AAA |
| Error Dark (`#E9786A` on `#2B1715`) | **5.95:1** | AA+ |
| Warning Dark (`#DFBC68` on `#262012`) | **8.89:1** | AAA |
| Info Dark (`#97A7CD` on `#181D29`) | **7.00:1** | AAA |
| Ink on Amber Fill (`#111112` on `#C8A24B`) | **7.84:1** | AAA |
| Amber Graphic on Verdigris (`#C8A24B` on `#1E5C5A`) | **3.19:1** | Non-Text AA |
| Amber Display on Cover (`#C8A24B` on `#111112`) | **7.84:1** | AAA |

---

## 5. Geometric, Illustration & Imagery System

### 5.1 Permitted Geometric Primitives (Strict Allowlist)
Every decorative graphic MUST be composed from these 7 primitives only:

| Primitive | Proportion Rule | Color Rule | Functional Purpose |
|---|---|---|---|
| **Semicircle** | `r = 28%–45%` of masked photo width | `Verdigris`, `Rust` (Mode M restricted), or `Indigo` | Anchors photo mask asymmetrically |
| **Hollow Ring** | Outer `d = 35%–55%` of mask width; stroke `14–18%` of `d` | `Amber` (or `Ink` in Mode M) | Counterbalances semicircle across arch edge |
| **Concentric Arcs** | Max **3–4 arcs**, uniform `1.5–2px` stroke, `10–14px` gap | `Amber` or `Verdigris` | Radiates from headline/data anchor |
| **Vertical Arch Mask** | `border-radius: 9999px 9999px 0 0` (`aspect-[4/5]` or `[5/6]`) | Clip mask only | Signature frame for documentary hero/break photos |
| **Modular Hairline Grid** | `4×3` or `6×4` subdivision, `1px` line | `rgba(243,241,235,0.22)` over dark photos | Frames institutional/education photography |
| **Coordinate Crosshair** | `1px` line with `6px` solid dot or `8px` arrow head | `Rust` or `Ink` | Links visual frame to stat/headline axis |
| **Data-Directional Bar** | Width `16–40px`, angle matching **true data trend** | `Rust` (decline/risk), `Verdigris` (growth/target) | Encodes verified stats on covers (`58.83%` drop) |

**Cap**: Maximum **3–4 overlay primitives** per visual spread. Never add shapes to fill empty space. **Never use diamond dividers** (Direction C ornament).

### 5.2 Three Governed Visual Modes (Per-Essay Frontmatter Token)
- **`visualMode: 'photo'` (`Mode P`)**: Monochrome (`grayscale(1) contrast(1.08)`) or Indigo duotone documentary photo + arch/grid mask + max 3 geometric overlays + monospace photo credit (`Photo: Author / License · Year`).
- **`visualMode: 'illustration'` (`Mode I`)**: Custom inline SVG conceptual plate using **`1.25–1.5px` uniform strokes**, flat CSS-variable fills (`var(--accent-verdigris)`, `var(--accent-amber)`, `var(--accent-indigo)`, `var(--ink-primary)`), crisp miter/round joins, adapting automatically to Light / Dark / Sepia themes.
- **`visualMode: 'monochrome'` (`Mode M`)**: Mandatory for trauma-sensitive reporting (*post-movement*). Stark monochrome arch/geometry, **zero** playful Amber or Verdigris fills, single muted `Rust` strictly for verified stats & progress rule, quiet sensitivity banner.

### 5.3 Background Texture Treatment
Optional whisper-light matte paper grain applied via a tiny inline SVG `<feTurbulence>` data URI (`opacity: 0.025`, `pointer-events: none`, static — **never** animated blur meshes). Disabled automatically if `prefers-reduced-transparency` applies.

### 5.4 Composition Rules (Combining Photo × Illustration × Type)
1. **Never place text directly on raw photographs** without a solid opaque cover band (`#111112`) or verified `≥7:1` scrim overlay.
2. **Never let decorative overlays obscure human faces or focal architectural lines.**
3. **Never crop key photo subjects arbitrarily** — define `object-position` per photo asset.
4. **Always pair visual charts with verified numbers + source notes** (resolve `T-15` arithmetic flags before drawing any chart).

---

## 6. Layout & Grid System

### 6.1 Breakpoints & Containers
| Token | Min Width | Container Max | Columns | Outer Gutter | Column Gap |
|---|---|---|---|---|---|
| `xs` / Mobile | `0px` | `100%` | `4` (or single flow) | `16px` (`--space-4`) | `16px` |
| `sm` | `640px` | `100%` | `6` | `24px` (`--space-6`) | `20px` |
| `md` / Tablet | `768px` | `100%` | `6` | `24px` (`--space-6`) | `24px` |
| `lg` / Desktop | `1024px` | `1280px` | `12` | `40px` (`--space-10`) | `24px` |
| `xl` / Wide | `1280px` | `1280px` | `12` | `40px` (`--space-10`) | `32px` |

### 6.2 Section Spacing Rhythm
- Header height: `56px` (mobile) / `64px` (desktop & tablet).
- Mobile bottom tab bar: `56px + env(safe-area-inset-bottom)` (hidden on `/essays/*` and `≥768px`).
- Vertical spacing between major homepage bands: `64px` (mobile) / `96px` (desktop).
- Article reading layout:
  - `md`–`lg`: Sticky compact chapter bar (`44px`) or **left rail `168px` + `minmax(0, 65ch)` prose**.
  - `xl+`: **3-zone CSS Grid** → `180px (left rail) | minmax(0, 65ch) (prose) | 160px (quiet margin / notes)` centered with `gap: 48px`.
- Desktop Hero-to-Row Overlap: Allowed **strictly on `lg+`**, **`margin-bottom: -36px`** on the hero photo column ONLY — never overlapping text or buttons.

---

## 7. Component Specifications & States

### 7.1 Header (`TopMasthead`)
- **Structure**: Sticky top, solid opaque `--bg-canvas`, `1px solid --border-hairline` bottom rule, `z-header`. Never fades on idle (`T-05`).
- **Desktop (`≥768px`)**: `ALTER` outlined SVG logo (`<a href="/">`) left · `Journal`, `Topics`, `About`, `Contact` center/right (`text-ui`, active state = `2px` bottom rule in `--border-strong`) · Search button (`/` tooltip) + Theme toggle right (`aria-pressed`).
- **Mobile (`<768px`)**: `ALTER` left · Search, Theme, Menu (`≡`) icons right (each `44×44px` hit target). Menu opens full-screen solid `--bg-canvas` sheet.

### 7.2 Buttons
All buttons: **`border-radius: 0px`**, `min-height: 44px`, `padding: 0 20px`, `Inter 14px / 500`, `transition: 160ms var(--ease-editorial)`, `cursor: pointer`, single-line `whitespace-nowrap`.

| Variant | Default | Hover | Active | Focus-Visible | Disabled | Loading |
|---|---|---|---|---|---|---|
| **Primary Solid** | Bg `--ink-primary`, text `--bg-surface`, `1px` transparent border | Bg `--accent-verdigris`, text `--ink-on-verdigris` | Bg `--accent-verdigris-hover` | `2px solid --focus-ring`, `outline-offset: 2px` | `opacity: 0.45`, `cursor: not-allowed` | Keep width, replace icon with crisp `14px` spinner + `aria-busy="true"` |
| **Secondary Outline** | Bg transparent, text `--ink-primary`, `1px solid --border-strong` | Bg `--bg-surface-alt` | Bg `--border-hairline` | `2px solid --focus-ring`, `outline-offset: 2px` | `opacity: 0.45` | Inline spinner + disabled |
| **Text-with-Arrow** | Bg transparent, text `--ink-primary`, underline on label | Shift arrow `+4px` right, color `--accent-verdigris` | Color `--accent-verdigris-hover` | `2px solid --focus-ring`, `outline-offset: 4px` | `opacity: 0.45` | Label changes to `Loading…` |
| **Icon Button** | `44×44px` transparent, icon `--ink-primary` | Bg `--bg-surface-alt` | Bg `--border-hairline` | `2px solid --focus-ring`, `outline-offset: 2px` | `opacity: 0.45` | Crisp spinner icon |

### 7.3 Links
- **Inline prose link**: Underlined `1px` (`offset: 3px`), `--accent-verdigris` → hover `--accent-rust` + `text-decoration-thickness: 2px`.
- **Nav link**: No underline default; active page shows `2px` solid `--border-strong` bottom indicator; hover draws `1px` underline (`160ms`).

### 7.4 Article Cards (`EssayCard`)
- **Semantics**: Entire card wrapped in a single `<a href="/essays/:slug">` (fixing `T-05`).
- **Structure**: Open gallery layout (zero rounded corners, zero drop shadow, zero heavy box border):
  1. Visual plate (`aspect-[4/3]`, sharp `0px` frame, `overflow-hidden`, Mode P/I/M graphic).
  2. Top gap `14px` → Mono kicker row (`NO. 02 · POLICY & TECH` with `4px` square ink dot + right-aligned `6 MIN`).
  3. Top gap `6px` → `Space Grotesk` `20px / 600` Title Case headline (`max 3 lines` natural flow, aligned baseline across row).
  4. Top gap `8px` → Optional 2-line excerpt (`--ink-muted`, `14px / 1.55`).
- **States**: Hover gently zooms masked photo `scale(1.03)` (`440ms`) + underlines headline; `:focus-visible` outlines full card with `2px solid --focus-ring`, `outline-offset: 4px`.

### 7.5 Featured Hero Section (`HeroSpread`)
- `lg:` 12-col split (`7` text / `5` arch-masked plate, or `6/6`).
- Text column: Mono kicker → `Space Grotesk` Hero H1 → 2-line standfirst → optional 2–3 verified inline stats (`tabular-nums`, hairline vertical divider) → **1 Primary Solid CTA** (`Read Dispatch →`).
- Visual column: Vertical arch mask + max 3 B3 overlays. Never overlaps text/buttons.

### 7.6 Category Labels & Filter Tabs
- **Inline / Card Labels**: Plain `JetBrains Mono` `11px` uppercase with a `4px × 4px` sharp square dot matching category hue (`Verdigris`, `Rust`, or `Indigo`). **Zero rounded pills.**
- **Dark-Cover Stamps**: Flat `0px` rectangular block (`#111112` or category ink), `padding: 4px 10px`, monospace uppercase.
- **Filter Tabs (`/journal`)**: Horizontal underline tab row (`All`, `Society & Rights`, `Policy & Tech`, `Education`), `aria-pressed="true/false"`, active state = `2px` bottom bar in `--border-strong`, `min-h-[44px]`. Syncs to `?category=` URL param.

### 7.7 Search Interface (`SearchOverlay`)
- Triggered by Search icon or `/` keyboard shortcut (`⌘K`/`Ctrl+K` alias on desktop).
- Sharp `0px` panel centered near top over solid `--bg-scrim`; `1px solid --border-strong` border; `--bg-surface` ground.
- Autofocused `<input type="search">` with explicit `aria-label="Search dispatches"`, clear `×` button, live match counter (`3 results`), keyboard `↑/↓/Enter/Esc`, searches title, subtitle, body keywords, category, and date.

### 7.8 Forms (`ContactForm`)
- Vertical stack, `gap: 20px`, sharp `0px` inputs (`min-height: 46px`, `padding: 12px 14px`), `1px solid --border-input`, `--bg-surface`.
- Visible `<label>` above every field (`Inter 13px / 500`, `margin-bottom: 6px`).
- **States**:
  - Focus: `border-color: --focus-ring; outline: 2px solid --focus-ring; outline-offset: 0`.
  - Error: `border-color: --status-error`, `--status-error-bg` inline message box with alert icon + text. **Clear `feedbackMsg` cleanly alongside `status` on reset (`T-10`)**.
  - Success: `--status-success-bg` confirmation slab.
  - Disabled: `opacity: 0.45`, `--bg-surface-alt`.
- Include honeypot `botcheck` hidden via `sr-only` / `tabIndex={-1}` `aria-hidden="true"` and concise Web3Forms processor disclosure line linking to Privacy Policy.

### 7.9 Modals, Dropdowns & Popovers
- Sharp `0px` corners, `--bg-surface`, `1px solid --border-strong`, `--shadow-popover` / `--shadow-overlay`.
- Focus trap inside open modals; `Esc` closes immediately; returns focus to trigger element.
- **No frosted-glass backdrop blur (`backdrop-filter`)**.

### 7.10 Footer (`SiteFooter`)
- Top divider `1px solid --border-strong`.
- 2-column (mobile stacked) / 3-column (desktop): `ALTER` wordmark + short editorial mission statement · Navigation links (`Journal`, `Topics`, `About`, `Contact`) · Legal & Feed (`Privacy Policy`, `Terms of Service`, `RSS Feed`).
- Bottom hairline strip: `© 2026 Alter. Independent dispatches and essays.`

### 7.11 Mobile Navigation (`MobileTabBar`)
- Visible `<768px` on non-article routes only. Fixed bottom, `56px + env(safe-area-inset-bottom)`, solid opaque `--bg-canvas`, `1px solid --border-hairline` top rule.
- **4 tabs**: `Home`, `Journal`, `Topics`, `About` (`11px` label + `18px` Lucide `1.75px` stroke icon). Active tab gets `2px` top bar in `--ink-primary` + `aria-current="page"`. **Zero idle dimming.**

### 7.12 Reading Progress Indicator (`ReadingProgress`)
- Fixed directly beneath top reading bar (`height: 3px`, `width: 100%`, `transform-origin: left center`).
- Background track: `--border-hairline`. Fill: `linear-gradient(90deg, var(--accent-rust) 0%, var(--accent-verdigris) 100%)` (solid `--accent-rust` in Mode M).
- Animated strictly with GPU `transform: scaleX(progress)` throttled via `requestAnimationFrame` (`T-13`).
- Full ARIA: `role="progressbar" aria-label="Article reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progress * 100)}`.

### 7.13 Data Modules & Skeleton Loading
- **Stat Callout Block**: Flat `--accent-verdigris` / `--ink-primary` / `--accent-amber` (with `#111112` ink!) rectangle, `Barlow Condensed` numeral, short label, optional **data-accurate** sparkline (`<title>` + text equivalent).
- **Table**: Hairline rows, `--bg-surface-alt` header, `overflow-x-auto` wrapper with mobile right-edge scroll cue.
- **Loading Skeleton**: Flat `--bg-surface-alt` rectangles matching exact card/line geometry with subtle `opacity` pulse (`1.4s ease-in-out infinite`, disabled under `prefers-reduced-motion`). Zero bright shimmer gradients.

---

## 8. Motion System

| Interaction | Properties Animated | Duration | Easing | Reduced-Motion Behavior |
|---|---|---|---|---|
| **Link / Button Hover** | `color`, `background-color`, `transform` (arrow `4px`) | `160ms` | `--ease-editorial` | Instant color change, zero slide |
| **Route / Page Enter** | `opacity` (`0 → 1`), `transform: translateY(6px → 0)` | `240ms` | `--ease-editorial` | Instant render (`opacity: 1`) |
| **Search / Mobile Drawer** | `opacity`, `transform: translateY(-8px → 0)` | `220ms` | `--ease-editorial` | Instant show/hide |
| **Arch Photo Mask Reveal** | `clip-path` inset wipe *(once per viewport entry)* | `440ms` | `--ease-editorial` | Already fully visible |
| **Overlay Ring / Line Stagger** | `opacity`, `transform: translate(0)` after `90ms` delay | `300ms` | `--ease-editorial` | Static in final position |
| **Card Photo Hover** | `transform: scale(1.03)` inside fixed mask | `440ms` | `--ease-editorial` | No zoom; underline still appears |
| **Reading Progress Rule** | `transform: scaleX()` | Scroll-linked | `--ease-linear` | Still reflects exact scroll position |
| **Chart Line Draw** | `stroke-dashoffset` *(once on entry)* | `520ms` | `--ease-editorial` | Fully drawn static line |

Global implementation rule: Wrap app root in `<MotionConfig reducedMotion="user">` and provide matching `@media (prefers-reduced-motion: reduce)` CSS fallback rules.

---

## 9. Responsive & Cross-Platform Adaptation

| Platform | Layout Adaptation | Shared Identity Anchors |
|---|---|---|
| **Desktop Web (`≥1024px`)** | 12-col grid, hero photo overlap (`-36px`), 3-zone reader (`180px / 65ch / 160px`), `/` search overlay | Tokens, `Space Grotesk` + `Barlow Condensed` + `Inter` + `JetBrains Mono`, arch masks, `0px` edges |
| **Tablet (`768–1023px`)** | 6-col grid, zero hero overlap, 2-col cards, sticky top chapter bar in essays | Identical masthead, ink palette, `Mode P/I/M` visuals |
| **Mobile Web (`<768px`)** | Single flow, native `16px+` prose (zero `zoom: 0.67`), `44px` tap targets, bottom 4-tab bar | Arch-masked top hero plate, `3px` progress bar, compact stat strips |
| **Windows / macOS Desktop** | Collapsible left sidebar (`Home / Journal / Topics / Bookmarks`), main reading pane, `⌘K / Ctrl+K` command palette, Focus Mode | Exported JSON/CSS tokens, identical Bone/Darkroom/Sepia surfaces & SVG plates |
| **iOS / Android Mobile** | Native bottom tabs, swipe prev/next essays, pull-to-refresh, Dynamic Type scaling, haptic chapter ticks, offline SVG/WebP cache | Identical semantic tokens, category taxonomy, `tabular-nums`, sensitive-mode guardrails |

---

## 10. Accessibility Requirements (Release Gate)

- **Contrast**: Every text pair `≥4.5:1` (`≥3:1` for `≥24px` display and non-text UI boundaries); verified in §4. Amber `#C8A24B` **never** used as text on light/sepia surfaces.
- **Keyboard**: Logical tab order, skip link first (`#main-content`), visible `2px` `:focus-visible` outline (`offset: 2px`), `Esc` closes overlays, focus trapping inside modals.
- **Semantics & Screen Readers**: One `<h1>` per page, sequential heading levels, `<a href>` cards/links, `<button type="button">` actions, descriptive `alt` on photos/illustrations, `aria-hidden="true"` on decorative overlays, table equivalents for charts, complete ARIA attributes on progress bar, search, filters, theme toggle, and font presets.
- **Touch & Zoom**: Minimum `44×44px` touch targets, `320px` minimum viewport width with zero horizontal page scroll, clean reflow at `200%` browser zoom, `<meta name="viewport" content="width=device-width, initial-scale=1.0">` (remove `maximum-scale=1.0`).
- **Motion & Cognition**: Full `prefers-reduced-motion` support, zero idle nav fading, persistent `localStorage` reading preferences (`theme`, `readerTone`, `fontScale`), editorial content notes on trauma-sensitive essays.

---

## 11. Migration Mapping (Current Codebase → B3 Design System)

*(Reference guide only — **not yet executed**)*

| Existing File / Class | Current Debt (`TECHNICAL_ISSUES.md`) | Planned B3 Replacement |
|---|---|---|
| `src/index.css` (`--glass-*`, `.bg-mesh`, `zoom: 0.67`, `text-justify`) | Glassmorphism, mobile GPU blur, non-standard zoom, reading rivers (`T-02`, `T-05`, `T-13`) | Replace with §1–§2 CSS tokens, flat Bone/Darkroom/Sepia surfaces, `@custom-variant dark`, native fluid type, `text-left` prose |
| `src/App.tsx` (hash routing, clickable `<div>` cards, duplicated home copy) | Breaks SEO/back/a11y/single source of truth (`T-01`, `T-05`, `T-06`) | Real History API routes, `<a href>` semantic `EssayCard`, derived Home/Journal feeds from typed content store |
| `src/components/BottomNav.tsx` (`opacity: 0.4`, missing `group`, `NodeJS.Timeout`) | Low-vision legibility, broken hover, wrong timer type (`T-05`, `T-09`, `T-17`) | Desktop `TopMasthead` + mobile opaque `MobileTabBar` (`56px`, zero dimming, `ReturnType<typeof setTimeout>`) |
| `src/components/ArticleView.tsx` (missing TOC, unawaited clipboard, incomplete ARIA) | Navigation/a11y gaps (`T-05`, `T-11`, `T-19`) | 3-zone reader, `ReadingProgress`, `try/catch` clipboard, persistent `A/A+/A++` + `Sepia`, context-aware Back |
| `src/components/ContactForm.tsx` (`feedbackMsg` never clears) | Sticky error banner & privacy gap (`T-10`) | Sharp `0px` B3 inputs (`≥3:1` borders), clean error reset, Web3Forms disclosure |
| `public/favicon.svg` (font-dependent text) | Fails standalone (`T-14`) | Outlined SVG `ALTER` monogram matching `Space Grotesk` |
| `src/data/articles.ts` + `ArticlePost*.tsx` | Hardcoded JSX, missing sources/bylines, `T-15` arithmetic flags | Typed structured content with `visualMode`, `publishedAt`, `asOfDate`, verified `stats[]`, `sources[]` |

---

## 12. Quality Control & Final Verification

- **Aligned with `CREATIVE_DIRECTION.md`?**: Yes — every token, font, color, contrast ratio, visual mode, animation curve, and platform adaptation matches B3 (`Contemporary Graphic Expression`) with zero drift.
- **Conflicts resolved?**: Yes — Amber text usage, `0px` vs rounded specimen artifacts, wordmark unification, data-accurate sparklines, dark-mode contrast lifts, and open-card vs heavy-box boundaries are all explicitly settled.
- **Accessibility verified?**: Yes — all 23 interactive/semantic/state contrast pairs verified mathematically (`5.26:1`–`17.91:1`); `3:1+` input borders verified (`3.31:1` / `3.39:1`).
- **Application code modified?**: **No.** Zero edits made to `src/App.tsx`, `src/index.css`, `src/components/*`, `src/data/*`, `index.html`, or `server.ts`.

---

## 13. Visual Verification Matrix (9 Specimens vs. 4 B3 References)

| # | Specimen | Matches Ref(s) | Key Verification Result | Noted Minor Mockup Artifact |
|---|---|---|---|---|
| 1 | **Colour Palette** | Refs 1–4 | Exact Gallery Bone, Darkroom Ink, Sepia, Verdigris, Rust, Amber (decorative vs Amber Ink), Indigo match all 4 refs + WCAG matrix | None |
| 2 | **Typography Hierarchy** | Refs 1–4 | Unifies `Space Grotesk` wordmark/display, `Barlow Condensed` covers/stats, `Inter` body, `JetBrains Mono` metadata | Sample Latin placeholder copy |
| 3 | **Geometric Compositions** | Refs 1–4 | 7 locked primitives only; zero random shapes or Direction C diamonds; `≤4` overlay cap | None |
| 4 | **Illustration Style** | Refs 1–2 | Unified `1.5px` stroke minimalist geometric vector plates across all 4 editorial beats + darkroom inversion | Minor label typo `"ivovry"` in header text |
| 5 | **Photography Treatment** | Refs 1–4 | Monochrome arch mask, Indigo duotone + `4×3` grid, horizontal arch inset, credit line format, explicit `"DO NOT USE"` raw-photo text rule | Placeholder photographer names are illustrative only |
| 6 | **Homepage Layout** | Ref 1 | Asymmetric `7/5` hero, arch photo + trio overlays, unified wordmark, verified stats, non-repetitive 3-card row | Minor card-number badges (`1/2/3`) & standfirst placeholder typos — omit numbers unless issue-ordered |
| 7 | **Mobile Layout** | Ref 2 | Fixed **unified sans `ALTER` wordmark** (resolving Ref 2 serif mismatch), arch commuter photo + ring, crisp stats, Indigo desk card, opaque 4-tab bar | None |
| 8 | **Article Cover** | Ref 3 | Framed dark band, `THE SILENT COLLAPSE` with Amber highlight, `58.83%` & `202` stamps, downward Rust drop bar, floating notebook clutter cleanly removed | None |
| 9 | **Article-Reading Page** | Ref 4 | `3px` segmented progress bar, left `01–04` quarter-arc rail, clean `65ch` text-left prose, horizontal arch photo + **corrected downward sparkline**, quiet right margin (zero diamonds) | Sample body copy placeholder |

*Awaiting your explicit approval before beginning implementation.*
