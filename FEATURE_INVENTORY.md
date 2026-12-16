# Alter — Feature Inventory

> **Status**: Complete mapping of implemented, partial, and backend-only features prior to redevelopment.  
> **Code Changes Made**: None.

---

## 1. Feature Summary Matrix

| Feature | Component / File | Status | Preserve in Redesign? | Notes |
|---|---|---|---|---|
| **Home Spotlight Bento Grid** | `src/App.tsx:85-153` | Working (Hardcoded) | Yes — make data-driven | Displays latest 3 essays in a 1-large + 2-half grid; currently hardcoded instead of reading `ARTICLES` |
| **Hash-Based View Switching** | `src/App.tsx:30-47` | Working (Limited) | **Replace** | Replace with real URL routing (`/`, `/journal`, `/essays/:slug`, `/about`, `/contact`, `/privacy`, `/terms`, 404) |
| **Journal Live Search** | `src/App.tsx:53-60, 184-193` | Working | Yes — enhance | Filters by `title`, `excerpt`, `tag`; does **not** search `subtitle`, `body`, `date`, or `category`; no clear button or match count |
| **Journal Category Filter** | `src/App.tsx:196-215` | Working | Yes — enhance | Filters by `all`, `society`, `policy`, `education`; single-select only; filter state is not synced to URL |
| **Floating Bottom Navigation Dock** | `src/components/BottomNav.tsx` | Working (Quirks) | Review / refine | Persistent dock with Home, Journal, About, Contact, Theme; fades to `0.4` opacity after 3.5s idle; highlights `Journal` when reading any article |
| **Light / Dark Theme Toggle** | `src/App.tsx:16-28, 49-51` + `BottomNav.tsx` | Working (Partial bug) | Yes — fix Tailwind `dark:` | Initializes from `localStorage('alter-theme')` or OS preference; saves to `localStorage`; Tailwind `dark:*` utilities ignore manual toggle |
| **Animated Ambient Mesh Background** | `src/index.css:88-127` | Working | Review for perf | Fixed fullscreen blurred radial gradients with 16s breathe animation |
| **Article Reading View** | `src/components/ArticleView.tsx` | Working | Yes — enhance | Renders full essay, header metadata, subtitle rule, body, and bottom navigation |
| **Reading Progress Bar** | `src/components/ArticleView.tsx:39-48, 86-91` | Working | Yes — fix ARIA & perf | Fixed top 4px bar tied to scroll percentage |
| **Reader Font Size Adjuster** | `src/components/ArticleView.tsx:28, 105-139` | Working (Non-persistent) | Yes — persist choice | Toggles `text-base` (`A`), `text-lg` (`A+`), `text-xl` (`A++`); resets on reload; doesn't scale fixed `h2`/`h3`/`blockquote` sizes |
| **Essay Share Action** | `src/components/ArticleView.tsx:50-66, 142-158` | Working (Unchecked fallback) | Yes — handle errors | Uses native `navigator.share` when available; falls back to `navigator.clipboard.writeText` with `"Copied"` badge for 2.5s |
| **Previous / Next Essay Navigation** | `src/components/ArticleView.tsx:32-34, 192-222` | Working (Loops on Next) | Yes — clarify order | `prevArticle` is `null` on first essay (hides button); `nextArticle` wraps from last essay back to `ARTICLES[0]` |
| **Rich Article Formatting** | `src/index.css:144-211` + `ArticlePostCollapse.tsx` | Working | Yes — generalize | Supports headings, bold/italic, lists, styled blockquotes with footer attribution, and horizontally scrollable glassmorphic data tables |
| **Contact Form (Web3Forms)** | `src/components/ContactForm.tsx` | Working | Yes — document in privacy | Name, email, message inputs, hidden honeypot `botcheck`, loading spinner, success/error pill banner, auto-reset after 4–5s |
| **Privacy & Terms Views** | `src/App.tsx:316-367` | Working | Yes — update copy | Accessed from footer buttons |
| **PWA Manifest & Icons** | `public/site.webmanifest` + `index.html` | Partial | Yes — complete | Has manifest and icon files, but no service worker/offline support and no `"any"` icon purpose |
| **Server-Side Gemini Editorial Chat** | `server.ts:40-138` (`POST /api/chat`) | **Orphaned / Backend-only** | Decide: integrate or strip | Full multi-turn endpoint with 3 personas, model switch, and optional Google Search grounding — **zero UI** |
| **Server-Side Gemini Essay Analysis** | `server.ts:141-190` (`POST /api/analyze-essay`) | **Orphaned / Backend-only** | Decide: integrate or strip | Generates takeaways, 2025–2026 fact checks, or critical commentary with Google Search — **zero UI** |

---

## 2. Interactive Element Behaviour Audit

### Navigation & Routing (`App.tsx`, `BottomNav.tsx`)
1. **Home Spotlight & Half Cards**: Clicking navigates to `post-movement`, `post-period`, or `post-tabs` and smoothly scrolls to top. *(Issue: Implemented as clickable `<div>` elements — keyboard Enter/Space does not work.)*
2. **`Explore all dispatches in The Journal` button**: Calls `openView('blogs')`.
3. **Journal article headline (`<h2>`) & `Read Full Article →` button**: Both call `openView(art.id)`. *(Issue: `<h2>` is not a button/link for keyboard users.)*
4. **BottomNav buttons**: Switch view or toggle theme. On hover, `BottomNav` stays at `opacity: 1` and resets the fade timer on mouse leave (3s). On page activity (`mousemove`, `scroll`, `touchstart`, `click`, `keydown`), opacity resets to `1` and fades back to `0.4` after 3.5s. *(Issue: Hover icon animations fail because parent `<button>` lacks Tailwind `group` class.)*
5. **Footer buttons**: Open `privacy` or `terms` views.
6. **Hash change listener**: Syncs browser Back/Forward for non-empty hashes. *(Issue: Navigating back to URL with no hash leaves previous `currentView` stuck on screen.)*

### Reading Controls (`ArticleView.tsx`)
1. **`Back` button**: Always navigates to `blogs` (even if the reader arrived from `home`!).
2. **`A / A+ / A++`**: Switches class on `<article>` immediately. No persistence.
3. **`Share` button**: Attempts `navigator.share`, silently swallows errors/cancel, then falls back to `navigator.clipboard?.writeText(window.location.href)` and shows `Copied` unconditionally.
4. **Previous / Next Essay cards**: Navigate to adjacent entries in `ARTICLES` and scroll to top.

### Search & Filter (`App.tsx`)
1. **Search input**: Instant case-insensitive substring match across `title`, `excerpt`, and `tag`. Resets nothing on unmount; stays populated when navigating away and back to Journal.
2. **Category pills**: Immediate filtering. Combines cleanly with search query (AND logic).

### Contact Form (`ContactForm.tsx`)
1. **Client validation**: Native HTML5 `required` + `type="email"`.
2. **Bot protection**: Hidden checkbox `botcheck`; silently aborts submission if checked.
3. **Submission flow**: Disables button + shows spinner → `fetch('https://api.web3forms.com/submit')` → shows green success badge and resets fields (5s auto-clear) OR shows red error badge (4s auto-clear of status, though `feedbackMsg` remains visible after error timeout!).

---

## 3. Notable Edge Cases Observed

- **Stale error message in `ContactForm.tsx:53`**: On error, `setTimeout(() => setStatus('idle'), 4000)` resets `status` but **does not clear `feedbackMsg`**, so the error banner remains rendered indefinitely styled with the error branch!
- **Wrong "Back" destination in `ArticleView.tsx`**: Opening an essay from Home and clicking `Back` sends the user to `The Journal` rather than back to Home/browser history.
- **Asymmetric Prev/Next looping**: Essay 1 hides `Previous`, while the last essay (`post-collapse`) shows `Next Essay` looping back to Essay 1 (`post-movement`).
- **Missing empty hash reset**: Removing `#blogs` in the address bar or clicking Browser Back to the root URL without a hash does not return state to `'home'`.
- **In-app animations missing**: `animate-in fade-in duration-500` classes exist on every `<section>`, but no animation plugin provides those utilities.
