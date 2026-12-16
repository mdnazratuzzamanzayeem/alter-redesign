# Alter — Technical Decisions

## 1. History API Client Router (Zero Extra Dependencies)
- Built a lightweight, real-URL History API router in `/src/App.tsx` supporting `/`, `/journal`, `/topics/:category`, `/essays/:slug`, `/about`, `/contact`, `/privacy`, `/terms`, and a `404` view.
- Standard `<a href>` links respect modifier keys (`metaKey`, `ctrlKey`, `shiftKey`, `altKey`) and middle-click, while synchronizing `<title>`, `<meta name="description">`, and OpenGraph tags per route.
- Avoided installing `react-router-dom` since the app has 8 clean editorial routes and benefits from minimal bundle overhead.

## 2. Theme & Scoped Reader Tone Strategy
- Global theme (`light` / `dark`) attaches `data-theme` to `<html>`, matched by Tailwind v4 `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`.
- Reader-only **Sepia** (`#EFE7D6`) scopes CSS token overrides via `data-reader-tone="sepia"` on the `ArticlePage` root wrapper, ensuring Sepia never bleeds into the homepage or navigation masthead.
- Switching explicitly to `Dark` inside the reader toggles global Darkroom Ink so header and prose stay visually harmonious.

## 3. Safe Rendering of AI Research Desk Responses
- `EditorialAssistantDrawer.tsx` converts headings, bold spans, inline code, and lists into React elements via `SafeMarkdownBlocks` without using `dangerouslySetInnerHTML`.
- All external grounded source links are validated in `/server.ts` (`/^https?:\/\//i`) and deduplicated before returning to the client.

## 4. Accessible Chapter Rail Without Mutating Essay Markup
- Instead of duplicating heading IDs manually across four existing article TSX files, `ArticlePage.tsx` assigns deterministic `id="sec-N"` attributes to rendered `<h2>` elements inside `proseRef` on mount/essay change and tracks the active section via `IntersectionObserver`.

## 5. Preserved Recoverable Snapshot
- Because the workspace did not contain a `.git` repository, the original `src/`, `public/`, `index.html`, `server.ts`, `package.json`, `vite.config.ts`, and `tsconfig.json` were copied to `/_backup_original/` prior to editing. The user explicitly confirmed proceeding without Git.

## 6. Performance & Motion
- Eliminated legacy `backdrop-filter` blur, `.bg-mesh` animations, and CSS `zoom` hacks.
- `ReadingProgress` animates solely via GPU-composited `transform: scaleX(...)` inside `requestAnimationFrame`.
- Wrapped the app in `<MotionConfig reducedMotion="user">` alongside a CSS `@media (prefers-reduced-motion: reduce)` safeguard.
