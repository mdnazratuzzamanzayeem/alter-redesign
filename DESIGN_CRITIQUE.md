# Alter — B3 Design Critique

## Fidelity to Locked Creative Direction (`B3 — Contemporary Graphic Expression`)

### What Aligns Strongly
1. **Materiality & Restraint**: Every legacy glassmorphism blur (`backdrop-filter`), oversized rounded corner, and ambient mesh gradient has been replaced by flat matte Gallery Bone (`#F2F1EC`), Darkroom Ink (`#101112`), and crisp `0px` hairline-framed surfaces.
2. **Mixed-Medium Visual Rhythm**: The homepage pairs Mode M (monochrome concrete colonnade arch for `post-movement`) with a balanced 3-column shelf directly beneath it: Mode P Indigo duotone photo (`post-collapse`), Mode I exploded isometric tablet SVG (`post-tabs`), and Mode I crescent-and-botanical SVG (`post-period`). No two neighboring cards look like templated stock clones.
3. **Typography & Reading Comfort**: `Space Grotesk` anchors editorial display headings, `Barlow Condensed` is restricted strictly to uppercase cover headlines and condensed statistics, `Inter` handles long-form `65ch` left-aligned reading (`1.68–1.74` line height across `A/A+/A++`), and `JetBrains Mono` tags metadata with `tabular-nums`.
4. **Honest Data Visualization & Photo Captioning**: The `post-collapse` mid-essay Verdigris block displays a genuinely downward SVG sparkline tracking the decline toward `58.83%`, and studio-generated plates are explicitly labeled as editorial visual studies rather than fabricated news-photographer credits.
5. **Contrast Discipline**: Amber `#C8A24B` is never used as text on Gallery Bone or Sepia; `--accent-amber-ink: #7D5E14` handles light-ground amber accents while `#DFBC68` is restricted to Obsidian cover bands and Darkroom Ink.

## Known Trade-offs & Future Refinement Opportunities
1. **AI Research Desk Requires Runtime Key**: When `GEMINI_API_KEY` is not provided in the server environment, `/api/chat` and `/api/analyze-essay` return HTTP `503`. The drawer surfaces this clearly in-line rather than faking responses, keeping editorial integrity intact.
2. **Illustrative Sparkline Series**: Because official multi-year HSC board percentages vary slightly across general vs. combined boards, the `post-collapse` sparkline caption carefully labels the curve as a *directional trend from the historical ~75%–80% band down to 58.83% in 2025*. Future editions could pull an exact year-by-year CSV from Education Board archives.
3. **Interactive Mobile Controls**: On narrow screens (`<640px`), the reader tone switcher (`Bone / Sepia / Dark`) hides in the compact sticky bar while global Light/Dark remains accessible in the top masthead; exposing Sepia inside a compact mobile popover is a clean future polish.
4. **Unused Exploration Artifacts**: Earlier `src/preview/*` components and `dir_*`/`b1_*`/`b2_*` mockups remain in the repo so nothing from prior creative stages is lost; they can be archived out once the user confirms final sign-off.
