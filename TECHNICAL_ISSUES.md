# Alter — Technical Issues & Debt Register

> **Status**: Prioritized baseline issue register gathered via static inspection.  
> **Code Changes Made**: None.  
> **Severity Key**: **Critical** (broken UX/functionality/security), **High** (major quality/SEO/a11y/scalability defect), **Medium** (noticeable bug or maintainability drag), **Low** (polish/cleanup).

---

## 1. Critical & High Priority Issues

### T-01 [High] — Hash-Only Routing Breaks SEO, Deep Linking, and History Back
- **Where**: `src/App.tsx:30-47, 62`
- **Problem**: Views rely on `window.location.hash` (`#post-period`, `#blogs`).
  - Search engines cannot index essays as distinct URLs.
  - Navigating Back to a URL with no hash fails to reset `currentView` to `'home'` because `if (hash) setCurrentView(hash)` ignores empty hashes.
  - Unrecognized hashes (e.g. `#about-us`) render a blank page with only footer and bottom dock.
  - Invalid `post-*` hashes (e.g. `#post-unknown`) silently render `ARTICLES[0]` (`src/components/ArticleView.tsx:31`) instead of a 404 state.
- **Fix Direction**: Adopt real History API routing (`react-router-dom`) or SSR/SSG framework routing with clean slugs (`/essays/:slug`) and a real 404 page.

### T-02 [High] — Non-Standard Mobile CSS `zoom: 0.67`
- **Where**: `src/index.css:81-85`
- **Problem**: `@media (max-width: 768px) { body { zoom: 0.67; } }` shrinks the entire mobile viewport—including body text, headings, tap targets (making 42px nav buttons effectively ~28px), fixed progress bar, and floating dock—to two-thirds size. It also behaves inconsistently across Safari/Firefox/Android WebViews.
- **Fix Direction**: Remove `zoom: 0.67` entirely and tune responsive typography (`clamp()` / Tailwind `text-*`) and spacing natively.

### T-03 [High] — Tailwind v4 `dark:` Utilities Ignore Manual Theme Toggle
- **Where**: `src/index.css:1, 35` + `src/App.tsx:26` + `ContactForm.tsx:85, 125-126` + `ArticleView.tsx:150` + `ArticlePostCollapse.tsx:22`
- **Problem**: Theme state sets `data-theme="dark"` on `<html>`, which updates CSS variables correctly, **but Tailwind v4 defaults `dark:*` to `@media (prefers-color-scheme: dark)`**. If the user toggles to light mode while their OS is in dark mode (or vice versa), classes like `dark:bg-white/5`, `dark:text-emerald-400`, `dark:text-rose-400`, and `dark:focus:ring-white/10` apply the **wrong** theme.
- **Fix Direction**: Add `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` in `src/index.css`.

### T-04 [High] — Missing Per-Page SEO, Social Cards, and Structured Data
- **Where**: `index.html`, `src/App.tsx`, `src/components/ArticleView.tsx`
- **Problem**:
  - `document.title` and `<meta name="description">` never update when viewing essays or subpages.
  - No `og:image`, `twitter:card`, `canonical`, `og:url`, or JSON-LD (`Article` / `WebSite` / `BreadcrumbList`).
  - No `sitemap.xml`, `robots.txt`, or RSS feed.
- **Fix Direction**: Update metadata per route (ideally via SSR/SSG pre-rendering), generate OG images, and add structured data + sitemap + RSS.

### T-05 [High] — Accessibility Defects Across Navigation, Cards, and Controls
- **Where**: `src/App.tsx`, `src/components/BottomNav.tsx`, `src/components/ArticleView.tsx`
- **Problems**:
  - Home article cards (`App.tsx:87, 111, 133`) are clickable `<div>`s and Journal titles (`App.tsx:236`) are clickable `<h2>`s — not keyboard-accessible, no `<a href>` or `<button>` semantics.
  - `BottomNav` drops to `opacity: 0.4` after 3.5s idle (`BottomNav.tsx:26-30, 63`), harming legibility, low-vision usability, and discoverability.
  - Search input (`App.tsx:186-192`) has no `<label>` or `aria-label`.
  - Category filter pills (`App.tsx:203`), font-size buttons (`ArticleView.tsx:106-138`), and theme toggle (`BottomNav.tsx:121`) lack `aria-pressed` / state announcements.
  - Reading progress bar (`ArticleView.tsx:86-91`) uses `role="progressbar"` without `aria-valuemin={0}`, `aria-valuemax={100}`, or `aria-label`.
  - No skip-to-content link.
  - `text-justify` on article body and excerpts (`src/index.css:151`, `App.tsx:242`) creates reading "rivers" on narrow viewports.
- **Fix Direction**: Replace clickable divs/headings with semantic `<a href>` / `<button>`, add ARIA states and labels, remove or soften idle dimming, add skip link, and left-align body copy on mobile (or globally).

### T-06 [High] — Disconnected Content Architecture (Hardcoded JSX & Duplicated Home Cards)
- **Where**: `src/App.tsx:85-153`, `src/data/articles.ts`, `src/components/ArticleView.tsx:68-81`, `src/components/ArticlePost*.tsx`
- **Problem**: Every article requires editing 3–4 files (metadata array, dedicated JSX component, `switch` statement, and Home grid). Home cards duplicate titles/excerpts/dates manually and already diverge slightly from `articles.ts` (`Oct 5, 2026` vs `October 5, 2026`, `Sept 9, 2026` vs `September 9, 2026`).
- **Fix Direction**: Store articles in structured Markdown/MDX or CMS/database with a single source of truth; derive Home featured cards, Journal feed, RSS, and prev/next order automatically sorted by ISO publication date.

### T-07 [High] — Unused Server-Side Gemini Endpoints & Unhardened API Layer
- **Where**: `server.ts:40-190`
- **Problem**:
  - `POST /api/chat` and `POST /api/analyze-essay` are implemented using `@google/genai` with zero frontend callers (dead code + expanded attack surface if `GEMINI_API_KEY` is configured).
  - `express.json({ limit: '10mb' })` (`server.ts:16`) is excessively large for JSON text payloads.
  - No rate limiting, input schema validation (e.g., message count/length caps, allowed role values), or auth protection.
  - Raw `err.message` returned directly to clients on 500 responses (`server.ts:135, 187`).
  - `/api/analyze-essay` does not deduplicate `webSources` URLs (unlike `/api/chat` which uses `seenUrls`).
  - `/api/chat` silently disables `googleSearch` grounding when `selectedModel !== 'gemini-3.5-flash'` without notifying the caller.
- **Fix Direction**: Either remove unused routes and `@google/genai` if AI isn't part of the redesign, or harden them with rate limiting, strict payload validation, small body limits, deduplicated sources, and sanitized error messages.

---

## 2. Medium Priority Issues

### T-08 [Medium] — Missing CSS Animation Plugin (`animate-in fade-in`)
- **Where**: `src/App.tsx:73, 170, 260, 271, 303, 317, 344`
- **Problem**: Every view `<section>` uses `animate-in fade-in duration-500`, which requires `tailwindcss-animate` or `tw-animate-css`. Neither is installed or defined in `src/index.css`, so transitions silently do nothing.
- **Fix Direction**: Install/define keyframes or use the already-installed `motion` library intentionally (respecting `prefers-reduced-motion`).

### T-09 [Medium] — Broken Hover Icon Animations in `BottomNav`
- **Where**: `src/components/BottomNav.tsx:76, 89, 102, 115, 127, 129`
- **Problem**: Icons use `group-hover:-translate-y-0.5`, `group-hover:rotate-45`, and `group-hover:-rotate-12`, but their parent `<button>` elements do not have the `group` class, so none of these animations ever fire.
- **Fix Direction**: Add `group` to each `<button>` or simplify hover styling.

### T-10 [Medium] — `ContactForm` Error Banner Never Clears & Undisclosed Third-Party Processor
- **Where**: `src/components/ContactForm.tsx:26-59` & `src/App.tsx:329-332`
- **Problem**:
  - On failed submission (`ContactForm.tsx:53`), `setTimeout(() => setStatus('idle'), 4000)` resets `status` but leaves `feedbackMsg` non-empty — keeping the error pill visible indefinitely.
  - Hardcoded Web3Forms `access_key` (`20c41191-09b3-4c3e-b1c5-ef157eb38720`) sits in client source (normal for Web3Forms public forms, though domain-restriction in Web3Forms dashboard should be verified).
  - Privacy Policy states data is collected minimally and local storage never leaves the device, but fails to disclose that contact form submissions are processed by third-party **Web3Forms**.
- **Fix Direction**: Clear `feedbackMsg` alongside `status`, consider server-side proxying or explicit Privacy Policy disclosure of Web3Forms, and remove redundant `style={{ display: 'none' }}` on the `botcheck` input.

### T-11 [Medium] — Unchecked `navigator.clipboard.writeText` & Misleading `Copied` State
- **Where**: `src/components/ArticleView.tsx:50-66`
- **Problem**: `navigator.clipboard?.writeText(window.location.href)` is neither awaited nor wrapped in `try/catch`, and `setCopied(true)` runs even when `navigator.clipboard` is undefined (e.g., insecure context/iFrame permissions) or rejected.
- **Fix Direction**: Await clipboard write inside `try/catch` and show an error/fallback state if denied.

### T-12 [Medium] — Fragile `window.fetch` Monkey-Patch in `index.html`
- **Where**: `index.html:20-58`
- **Problem**: Inline script overrides `window.fetch` with a getter/setter on `window` (and falls back to its prototype) to prevent Chrome extension errors, and attaches a global error listener. While defensive, monkey-patching `window.fetch` can conflict with modern browser security policies, SDKs, or telemetry tools.
- **Fix Direction**: Remove unless a concrete extension bug is verified in production.

### T-13 [Medium] — GPU / Scroll Performance Risks on Mobile
- **Where**: `src/index.css:88-127`, `src/components/ArticleView.tsx:39-48`, `src/components/BottomNav.tsx:21-41`
- **Problem**:
  - Fullscreen `filter: blur(35px)` animated with `transform: scale()` plus multiple `backdrop-filter: blur(24px)` surfaces are heavy on mobile GPUs.
  - `ArticleView` reads `scrollHeight - innerHeight` on every raw scroll event without `requestAnimationFrame` throttling.
  - No `prefers-reduced-motion` media query pauses the ambient animation.
  - All 4 article JSX files are eagerly bundled.
- **Fix Direction**: Throttle scroll listener (or use CSS scroll-driven `animation-timeline: scroll()`), honor `prefers-reduced-motion`, test blur perf on mid-range mobile, and lazy-load article content.

### T-14 [Medium] — `theme_color` & PWA Manifest Mismatches
- **Where**: `index.html:10`, `public/site.webmanifest:18-19`
- **Problem**:
  - `theme_color` and `background_color` are `#242424`, matching neither light mode (`#e8e6e1`) nor dark mode (`#0f0f14`).
  - Manifest icons only declare `"purpose": "maskable"` with no `"purpose": "any"` entry (which some browsers require for optimal install icons).
  - No service worker exists for offline reading.
  - `public/favicon.svg` references `'Playfair Display'` font inside an SVG, which fails to load when used as a standalone favicon.
- **Fix Direction**: Align theme colors with active theme (via `media` queries on `<meta name="theme-color">`), provide `"any"` + `"maskable"` icons, and convert the SVG `'A'` mark to outlined vector paths.

### T-15 [Medium] — Editorial / Arithmetic Discrepancies in Published Essays
- **Where**: `src/components/ArticlePostCollapse.tsx:34, 40`, `src/components/ArticlePostMovement.tsx:8, 42`, `src/components/ArticlePostTabs.tsx:36`
- **Details**:
  - `ArticlePostCollapse` table: `58.83%` pass rate implies `41.17%` failed, not `"nearly 43% of candidates failed"`.
  - `ArticlePostCollapse` table: `131,376 - 63,219 = 68,157`, not `"A reduction of over 77,000 top-tier scores"` (clarify if baseline includes all boards).
  - `ArticlePostMovement`: cites both `7,068 rape cases filed` (police data) and `786 documented cases` (human rights/media monitoring) for 2025 without explicitly clarifying the methodological distinction at first mention.
  - `ArticlePostTabs`: heading grammar typo (`"The part nobody's talking yet"` → missing `"about"`).
  - Spelling/casing inconsistencies across essays (US vs UK, sentence case vs Title Case), plus missing `Sources` blocks on `post-movement` and `post-collapse`.

---

## 3. Low Priority / Cleanup Issues

### T-16 [Low] — Unused Dependencies & Imports
- `motion` (`^12.23.24`) in `package.json`: never imported.
- `autoprefixer` (`^10.4.21`) in `package.json`: unused with `@tailwindcss/vite`.
- `Article` type imported in `src/components/ArticleView.tsx:10`: unused.

### T-17 [Low] — Type Safety & Portability Gaps
- `tsconfig.json` lacks `"strict": true` (and `noUnusedLocals`/`noUnusedParameters`).
- `src/components/BottomNav.tsx:18` uses `NodeJS.Timeout` in client-side browser code instead of `ReturnType<typeof setTimeout>`.
- `src/App.tsx:8` defines `type ViewMode = 'home' | 'blogs' | 'about' | 'contact' | 'privacy' | 'terms' | string;`, which collapses to `string` and loses autocomplete/type safety.
- `src/main.tsx` omits `<React.StrictMode>`.

### T-18 [Low] — Build & Server Packaging Cleanup
- `package.json` `"start": "tsx server.ts"` runs TypeScript via `tsx` at runtime instead of compiling server JS, and `vite` sits in `dependencies` rather than `devDependencies`.
- `server.ts` lacks a `/api/health` endpoint and explicit cache-control headers on static assets (`dist/`).
- `index.html:5` includes `maximum-scale=1.0, user-scalable=yes`, which should simply be `width=device-width, initial-scale=1.0`.

### T-19 [Low] — Minor UX Polish Gaps
- `ArticleView` `Back` button always returns to `blogs` even when navigated from `home`.
- `ArticleView` font-size preference resets on page reload/refresh.
- `ArticleView` `nextArticle` wraps silently from the final essay back to the first, while `prevArticle` hides on the first essay.
- `src/App.tsx` mixes brand name `Alter` with `Alter Studio` (in Terms of Service).
- `src/App.tsx` Contact subtitle (`"Have a project in mind..."`) and About copy (`"high-fashion editorial magazine"`) feel off-voice for an investigative publication.
- No `404` / unknown route UI.
