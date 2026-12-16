# Alter — Project Audit

> **Status**: Read-only baseline audit prior to redevelopment.  
> **Scope**: Full inspection of source code, architecture, routing, styling, assets, accessibility, SEO, performance, and backend/API layers.  
> **Code Changes Made**: None (documentation only).

---

## 1. Executive Summary

**Alter** is an independent editorial web publication focused on long-form essays and dispatches on education, society, policy, and human rights in Bangladesh and South Asia. The current implementation is a lightweight **React 19 + Vite 8 + Tailwind CSS v4** single-page application paired with an **Express 4 (`server.ts`)** server that mounts Vite middleware in development, serves `dist/` in production, and exposes two **unused** server-side Gemini API endpoints (`/api/chat` and `/api/analyze-essay`).

The visual concept is calm, typography-driven, and atmospheric (glassmorphic panels over an animated radial blur mesh, Playfair Display + Inter pairing, light/dark themes, and a floating bottom navigation dock). However, beneath the surface, the app has **significant structural limitations** that will block growth as a real publication:

- Client-side **hash routing** (`#post-period`) instead of real URLs, limiting SEO, SSR, analytics, and crawlability.
- **Hardcoded content architecture** where each article is a dedicated JSX component wired into a manual `switch` statement, and Home page spotlight cards duplicate article metadata separately from `src/data/articles.ts`.
- **Disconnected backend API** (`server.ts` Gemini endpoints exist but have zero frontend callers).
- **Important styling, responsiveness, and accessibility flaws** (notably `body { zoom: 0.67 }` on mobile, Tailwind `dark:*` classes disconnected from `[data-theme="dark"]`, non-semantic clickable `<div>`/`<h2>` elements, and missing animation plugin classes).

---

## 2. Project Architecture & Tech Stack

### Runtime & Framework

| Layer | Technology | Version (`package.json`) | Notes |
|---|---|---|---|
| Frontend Library | React / React DOM | `^19.0.1` | Functional components + hooks, no state library |
| Build Tool / Dev Server | Vite (`@vitejs/plugin-react`) | `^8.3.0` / `^6.1.1` | Mounted via Express middleware in dev (`middlewareMode: true`) |
| Styling | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.3` | Plus custom CSS variables and `.editorial-prose` rules in `src/index.css` |
| Icons | `lucide-react` | `^0.546.0` | Tree-shakeable SVG icons |
| Animation Library | `motion` | `^12.23.24` | **Installed but unused** anywhere in `src/` |
| Backend Server | Express | `^4.21.2` | Serves Vite in dev, `dist/` in prod, and `/api/*` endpoints |
| AI SDK | `@google/genai` | `^2.4.0` | Used server-side only in `server.ts`; **not wired to UI** |
| Env Loader | `dotenv` | `^17.2.3` | Loaded in `server.ts` |
| TS Execution | `tsx` | `^4.21.0` | Runs `server.ts` directly in both `dev` and `start` scripts |
| Language | TypeScript | `^7.0.2` | Strict `noEmit` check via `npm run lint` (`tsc --noEmit`) |
| Unused Dev Dep | `autoprefixer` | `^10.4.21` | **Redundant/unused** with Tailwind v4 Vite plugin |
| Unused Dev Dep | `esbuild` | `^0.25.0` | Not directly invoked by scripts (Vite/tsx bundle internally) |

### Scripts (`package.json`)

- `dev`: `tsx server.ts`
- `start`: `tsx server.ts`
- `build`: `vite build` *(builds frontend only; does not compile `server.ts`)*
- `preview`: `vite preview` *(static preview only; bypasses `server.ts` API routes)*
- `clean`: `rm -rf dist server.js`
- `lint`: `tsc --noEmit`

### Directory & File Structure

```text
/
├── .env.example                 # GEMINI_API_KEY=, PORT=3000
├── .gitignore
├── index.html                   # SPA shell, fonts, OG meta, window.fetch guard
├── metadata.json                # App name, description, server-side Gemini capability
├── package.json
├── tsconfig.json                # ES2022, bundler resolution, react-jsx, @/* alias
├── vite.config.ts               # React + Tailwind v4 plugins, host 0.0.0.0, port 3000
├── server.ts                    # Express server + Vite middleware + unused Gemini APIs
├── public/
│   ├── apple-touch-icon.png     # 20K
│   ├── favicon-96x96.png        # 7.8K
│   ├── favicon.ico              # 4.2K
│   ├── favicon.svg              # 1.2K (editorial serif 'A' mark)
│   ├── site.webmanifest         # Standalone PWA manifest (maskable icons only)
│   ├── web-app-manifest-192x192.png  # 21K
│   └── web-app-manifest-512x512.png  # 59K
└── src/
    ├── main.tsx                 # React 19 createRoot mount (no StrictMode)
    ├── App.tsx                  # Root state, hash routing, all non-article views, footer
    ├── index.css                # Tailwind import, theme tokens, mesh bg, prose styles
    ├── data/
    │   └── articles.ts          # Metadata array for 4 essays
    └── components/
        ├── BottomNav.tsx        # Floating dock navigation + theme toggle + idle fade
        ├── ArticleView.tsx      # Essay shell, progress bar, font scaler, share, prev/next
        ├── ContactForm.tsx      # Web3Forms client-side submission form
        ├── ArticlePostMovement.tsx  # Hardcoded JSX body for post-movement
        ├── ArticlePostPeriod.tsx    # Hardcoded JSX body for post-period
        ├── ArticlePostTabs.tsx      # Hardcoded JSX body for post-tabs
        └── ArticlePostCollapse.tsx  # Hardcoded JSX body for post-collapse
```

### Configuration Notes

- `tsconfig.json` has `allowJs: true`, `skipLibCheck: true`, `noEmit: true`, and lacks `strict: true` (type checking is permissive by default).
- `src/main.tsx` renders `<App />` without `<React.StrictMode>`.
- `vite.config.ts` disables HMR when `DISABLE_HMR === 'true'` and binds to `0.0.0.0:3000` with `allowedHosts: true as const`.

---

## 3. Pages & Routes (Hash-Based Views)

There is no router library. Navigation mutates `window.location.hash` and stores the current view string in React state inside `src/App.tsx`:

| Hash Route | View Name | Rendered By | Purpose |
|---|---|---|---|
| *(empty)* or `#home` | Home | `App.tsx` inline | Hero banner + 3 hardcoded bento spotlight cards + CTA to Journal |
| `#blogs` | The Journal | `App.tsx` inline | Search bar, 4 category filter chips, vertical editorial feed of all matching essays |
| `#post-movement` | Article | `ArticleView` → `ArticlePostMovement` | Essay: *The Country Half Its People Cannot Freely Move Through...* |
| `#post-period` | Article | `ArticleView` → `ArticlePostPeriod` | Essay: *Why Does Half the Population Bleed in Silence?...* |
| `#post-tabs` | Article | `ArticleView` → `ArticlePostTabs` | Essay: *Free Tabs for SSC Toppers...* |
| `#post-collapse` | Article | `ArticleView` → `ArticlePostCollapse` | Essay: *The Silent Collapse* |
| `#about` | About | `App.tsx` inline | Brand story, philosophy, and mission |
| `#contact` | Contact | `App.tsx` inline → `ContactForm` | Contact heading + Web3Forms submission form |
| `#privacy` | Privacy Policy | `App.tsx` inline | 3-section privacy notice (dated July 2026) |
| `#terms` | Terms of Service | `App.tsx` inline | 3-section terms notice referencing "Alter Studio" |
| `#post-<invalid>` | Fallback Article | `ArticleView` | Silently renders `ARTICLES[0]` (`post-movement`) instead of a 404 |
| `#<anything-else>` | Blank View | `App.tsx` | Renders **no main content** — only footer and `BottomNav` |

---

## 4. Component Architecture & Relationships

```text
index.html
  └── src/main.tsx
        └── App.tsx (owns: currentView, searchQuery, selectedCategory, theme)
              ├── [ambient .bg-mesh div]
              ├── [Inline Views: Home | Journal | About | Contact | Privacy | Terms]
              │     └── ContactForm.tsx (owns: formData, status, feedbackMsg; calls Web3Forms)
              ├── ArticleView.tsx (owns: copied, fontSizeClass, scrollProgress)
              │     ├── ArticlePostMovement.tsx (static JSX)
              │     ├── ArticlePostPeriod.tsx (static JSX)
              │     ├── ArticlePostTabs.tsx (static JSX)
              │     └── ArticlePostCollapse.tsx (static JSX)
              ├── [Inline Footer: copyright + Privacy/Terms buttons]
              └── BottomNav.tsx (owns: opacity, idleTimerRef, isHoveredRef)

Data dependency:
  src/data/articles.ts ──imported by──> App.tsx, ArticleView.tsx
  (Home bento cards in App.tsx do NOT consume articles.ts)
```

### Coupling Observations

- **Monolithic `App.tsx` (399 lines)** mixes routing, theme state, search/filter state, and 6 full page templates in one component.
- **No shared layout/card/badge primitives**; pill badges, glass cards, and headings are duplicated inline with long class strings.
- **Three-place registration for every new essay**: adding an essay requires updating `src/data/articles.ts`, creating `src/components/ArticlePost*.tsx`, adding a `case` to `ArticleView.tsx`, and manually editing the Home bento grid in `App.tsx` if featured.

---

## 5. Visual Design, Assets, Icons & Fonts

### Color & Surface System (`src/index.css`)

- **Light theme (`:root`)**: Warm parchment background (`#e8e6e1`), translucent white glass (`rgba(255,255,255,0.45)`), blur `24px`, ink `#1a1a1a`, muted `#555555`, light `#7b7b80`.
- **Dark theme (`[data-theme="dark"]`)**: Deep charcoal-indigo (`#0f0f14`), translucent dark glass (`rgba(18,18,25,0.6)`), text `#f5f5f7`, muted `#a1a1a6`, light `#73737a`.
- **Ambient background**: `.bg-mesh` fixed fullscreen layer with 4 radial gradients, `filter: blur(35px)`, and a 16-second CSS `breathe` scale animation. Dark theme fades in a `::after` pseudo-element with darker gradients.
- **Typography tokens**:
  - `--font-heading`: `'Playfair Display', Georgia, serif`
  - `--font-body`: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif`

### Fonts (`index.html`)

Loaded from Google Fonts with `preconnect`:
- **Inter**: weights 300, 400, 500, 600, 700 (plus italic 400, 500)
- **Playfair Display**: weights 400, 500, 600, 700 (normal and italic)
- Uses `display=swap`.

### Images & Icons (`public/`)

There are **zero editorial photos, hero images, illustrations, or open-graph share banner images** anywhere in the site (consistent with the About page statement favoring typography over imagery). Only favicons and app icons exist:

| Asset | Size | Purpose |
|---|---|---|
| `/public/favicon.ico` | 4.2 KB | Legacy browser favicon |
| `/public/favicon.svg` | 1.2 KB | SVG dark rounded tile with serif "A" (references Playfair Display externally) |
| `/public/favicon-96x96.png` | 7.8 KB | Standard PNG favicon |
| `/public/apple-touch-icon.png` | 20 KB | iOS home screen icon (180×180 declared in HTML) |
| `/public/web-app-manifest-192x192.png` | 21 KB | PWA icon (`purpose: "maskable"` only) |
| `/public/web-app-manifest-512x512.png` | 59 KB | PWA icon (`purpose: "maskable"` only) |
| `/public/site.webmanifest` | 432 B | PWA manifest (`display: "standalone"`, `theme_color: "#242424"`) |

UI icons are supplied solely by `lucide-react`:
- `App.tsx`: `Clock`, `Search`, `BookOpen`
- `ArticleView.tsx`: `ArrowLeft`, `ArrowRight`, `Share2`, `Check`, `Clock`, `Calendar`
- `BottomNav.tsx`: `Home`, `BookOpen`, `User`, `Mail`, `Moon`, `Sun`
- `ContactForm.tsx`: `Send`, `Loader2`, `CheckCircle2`, `AlertCircle`

---

## 6. Mobile & Desktop Responsiveness

- **Breakpoints**: Tailwind defaults (`sm`, `md`, `lg`). Home bento grid switches from 1 column to 12 columns at `md:`. Article cards span `12` (spotlight) and `6` / `6` (two secondary essays).
- **Critical mobile quirk (`src/index.css:81-85`)**: `@media (max-width: 768px) { body { zoom: 0.67; } }`. This scales down the entire document—including fonts, padding, touch targets, and the fixed `BottomNav`—to 67% on phones and small tablets.
- **Viewport meta (`index.html:5`)**: `maximum-scale=1.0, user-scalable=yes` can cause inconsistent pinch-zoom clamping in mobile browsers.
- **Wide tables**: `ArticlePostCollapse.tsx` wraps its 4-column table in `overflow-x-auto` with `min-w-[620px]`, which handles horizontal overflow gracefully.
- **Floating nav clearance**: `<main>` applies `pb-32` to prevent the fixed `BottomNav` from obscuring the footer and bottom of articles.
- **Text justification**: `text-justify` on body prose and Journal excerpts creates uneven word spacing on narrow phone screens.

---

## 7. SEO & Accessibility Overview

### SEO
- Basic static `<title>`, `<meta name="description">`, `og:title`, `og:description`, and `og:type="website"` exist in `index.html`.
- **No per-article metadata**, no canonical URLs, no `og:image` / `twitter:card`, no JSON-LD (`Article` / `Organization` / `WebSite` schema), no `sitemap.xml`, and no `robots.txt`.
- **Hash routing (`#post-*`)** prevents search engines from indexing individual essays as separate pages.

### Accessibility
- **Strengths**: Good semantic `<main>`, `<header>`, `<article>`, `<footer>`, `<nav aria-label="Main Navigation">`, `aria-label` on nav buttons, `aria-hidden="true"` on `.bg-mesh`, proper `<label htmlFor>` links in `ContactForm`.
- **Gaps**: Non-semantic clickable `<div>`/`<h2>` elements for article cards/titles; missing `aria-pressed` on filter, font-size, and theme toggles; missing label on Journal search input; idle fade (`opacity: 0.4`) on `BottomNav`; incomplete `role="progressbar"` attributes; missing skip-to-content link; missing `:focus-visible` outlines on some controls.

*(Full breakdown in `TECHNICAL_ISSUES.md`.)*

---

## 8. Performance & Loading Behaviour

- **Positive**: Very small total asset footprint (~114 KB in `public/`, zero heavy hero images, minimal JS dependency graph at runtime). `preconnect` hints for Google Fonts are present.
- **Concerns**:
  - `backdrop-filter: blur(24px)` on multiple cards plus a fullscreen `filter: blur(35px)` continuously animating `.bg-mesh` can cause GPU/compositing jank on lower-end Android phones and Safari.
  - `BottomNav` idle timer listens to `mousemove`, `scroll`, `touchstart`, `click`, `keydown` without throttling/debouncing timer creation.
  - `ArticleView` scroll listener recalculates layout (`scrollHeight - innerHeight`) on every scroll event without `requestAnimationFrame` throttling.
  - All 4 long-form article JSX components are eagerly imported into the main JS bundle (no lazy code splitting).
  - Unnecessary `motion` package (~unused) in `package.json`.
  - No caching headers configured on `express.static()` in `server.ts`.

---

## 9. Integrations, APIs & Backend Functionality

| Integration | Location | Status | Notes |
|---|---|---|---|
| **Web3Forms API** | `src/components/ContactForm.tsx` | **Active** | Client-side `POST https://api.web3forms.com/submit` with public `access_key` (`20c41191-...`), honeypot `botcheck`, success/error UI. |
| **Gemini Chat API** | `server.ts` (`POST /api/chat`) | **Unused by UI** | Supports multi-turn history, roles (`editorial_researcher`, `fact_checker`, `essay_companion`), model selection (`gemini-3.5-flash`, `gemini-3.1-flash-lite`, `gemini-3.1-pro-preview`), and optional Google Search grounding (`gemini-3.5-flash` only). |
| **Gemini Essay Analysis** | `server.ts` (`POST /api/analyze-essay`) | **Unused by UI** | Runs `gemini-3.5-flash` with Google Search grounding for `takeaways`, `fact_check`, or critical commentary on an essay title/subtitle. |
| **Browser `localStorage`** | `src/App.tsx` | **Active** | Key: `alter-theme` (`'light' | 'dark'`). Font size choice in `ArticleView` is NOT persisted. |
| **Web Share / Clipboard API** | `src/components/ArticleView.tsx` | **Active** | Uses `navigator.share` with fallback to `navigator.clipboard?.writeText`. |

---

## 10. What Works Well & Should Be Preserved

1. **Strong editorial identity & voice**: Deep, investigative, well-structured essays with clear regional focus (Bangladesh & South Asia).
2. **Reading experience controls**: Font-size scaler (`A / A+ / A++`), top reading progress bar, share button, and previous/next essay navigation.
3. **Calm, distinctive aesthetic**: Playfair Display + Inter typography, warm parchment light mode / deep dark mode, and restrained glassmorphism without clutter or ads.
4. **Lightweight footprint**: Fast initial load with no heavy media bloat, no third-party analytics trackers, and complete favicon/PWA icon set.
5. **Working Web3Forms contact pipeline**: Simple, zero-backend email delivery (though it should be documented in the Privacy Policy).
6. **Existing server-side Gemini scaffolding**: Ready-to-integrate `/api/chat` and `/api/analyze-essay` endpoints if Alter chooses to include an editorial research/fact-check companion in the redevelopment.

---

## 11. Architectural Limitations & Redevelopment Recommendations

1. **Move to real URL routing** (e.g., React Router, or SSR/SSG framework like Next.js/Astro) so every essay has a crawlable, shareable path (`/essays/:slug`) with dynamic meta tags, OG images, canonical URLs, and a real 404 page.
2. **Adopt a structured content model** (MDX/Markdown files with frontmatter, or a headless CMS / database) containing `slug`, `title`, `shortTitle`, `subtitle`, `excerpt`, `author`, `publishedAt`, `updatedAt`, `readTime` (computed), `category`, `tags`, `sources`, and `featured` flag. Eliminate hardcoded Home cards and manual `switch` routing.
3. **Fix CSS architecture**: Remove mobile `zoom: 0.67`, wire Tailwind v4 dark mode to `[data-theme="dark"]` via `@custom-variant dark`, add real transitions (or use the already-installed `motion` library intentionally), and replace `text-justify` on mobile with left-aligned prose.
4. **Decide on AI features**: Either build a clean, opt-in UI for the server-side Gemini endpoints (with validation, rate limiting, and error sanitization) or remove the unused endpoints and `@google/genai` dependency to reduce surface area.
5. **Elevate editorial credibility**: Add author bylines, explicit publication/update timestamps, consistent source citation sections on every essay, and fact-check the flagged arithmetic discrepancies noted in `CONTENT_INVENTORY.md`.
6. **Add true SEO & accessibility baselines**: Dynamic `<title>`/OG/JSON-LD, `sitemap.xml`, semantic `<a href>` navigation, keyboard-accessible cards, proper ARIA states, and crisp focus indicators.
