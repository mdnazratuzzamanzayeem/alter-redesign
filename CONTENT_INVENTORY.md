# Alter — Content Inventory

> **Status**: Complete catalog of all meaningful editorial, UI, navigation, legal, and metadata copy currently present in the codebase.  
> **Code Changes Made**: None.

---

## 1. Site-Wide Brand & Metadata Copy

| Element | Source | Exact Text |
|---|---|---|
| Site Title / HTML `<title>` | `index.html`, `metadata.json`, `site.webmanifest` | `Alter` |
| Meta / OG Description | `index.html`, `metadata.json` | `Alter: Dispatches and essays on education, society, and culture. A sanctuary for focused editorial reading.` |
| Hero Wordmark | `src/App.tsx:77` | `Alter` |
| Hero Tagline | `src/App.tsx:80` | `Dispatches and essays on education, society, and culture. A sanctuary for focused reading.` |
| Home CTA Button | `src/App.tsx:161` | `Explore all dispatches in The Journal` |
| Footer Copyright | `src/App.tsx:371` | `© 2026 Alter. Dispatches and essays on education, society, and culture.` |
| Footer Links | `src/App.tsx:377, 384` | `Privacy Policy` • `Terms of Service` |
| Bottom Navigation Labels | `src/components/BottomNav.tsx` | `Home`, `Journal`, `About`, `Contact`, `Theme` |

---

## 2. Static & Utility Pages

### The Journal (`#blogs`) — `src/App.tsx:169-256`
- **H1**: `The Journal`
- **Kicker**: `Latest Dispatches & Essays`
- **Search Placeholder**: `Search dispatches...`
- **Filter Categories**: `All` (`all`), `Society & Rights` (`society`), `Policy & Tech` (`policy`), `Education` (`education`)
- **Empty State**: `No dispatches found matching your search.`
- **Article Link CTA**: `Read Full Article →`

### About (`#about`) — `src/App.tsx:270-299`
- **H1**: `About Alter`
- **Subtitle**: `A sanctuary for focused reading.`
- **Intro Paragraph**: "Alter was born out of a desire to strip away the noise of the modern web. In an era of infinite scrolling, aggressive pop-ups, and visual clutter, we wanted to create a space that respects the reader's attention."
- **H2**: `Our Philosophy`
  - P1: "We believe that digital experiences should feel as premium and tactile as a high-fashion editorial magazine. We believe in creating a sense of depth and hierarchy without relying on heavy, distracting imagery."
  - P2: "Typography is our primary medium. The contrast between the elegant, structural strokes of Playfair Display and the clean, utilitarian geometry of Inter creates a tension that is both beautiful and highly readable."
- **H2**: `The Mission`
  - P1: "To provide thorough, rigorous dispatches on critical social developments, policy debates, and human rights issues in Bangladesh and South Asia that demand clear, honest inspection rather than polite silence."

> *Editorial Note*: "Our Philosophy" reads partially like a design-studio portfolio piece ("high-fashion editorial magazine"), contrasting with the serious investigative journalism in the essays.

### Contact (`#contact`) — `src/App.tsx:302-313` & `src/components/ContactForm.tsx`
- **H1**: `Get in Touch`
- **Subtitle**: `Have a project in mind or just want to say hello? Send us a message.` *(Note: "project in mind" sounds agency-oriented rather than editorial—e.g., reader letters, tips, or pitches.)*
- **Form Labels & Placeholders**:
  - `Full Name` (`Jane Doe`)
  - `Email Address` (`jane@example.com`)
  - `Message` (`How can we help you?`)
- **Submit States**: `Send Message` / `Sending...` / `Message Sent`
- **Feedback Messages**:
  - Success: `Thank you. Your message has been received.`
  - API Error fallback: `Failed to submit. Please try again.`
  - Network Error: `Network error. Please check your connection and try again.`
- **Hidden Email Subject Sent to Web3Forms**: `New message from Alter Contact Form`

### Privacy Policy (`#privacy`) — `src/App.tsx:316-340`
- **H1**: `Privacy Policy`
- **Timestamp**: `Last updated: July 2026`
- **H2**: `1. Data Collection` — Data minimalism; no third-party tracking cookies or invasive analytics.
- **H2**: `2. Use of Information` — Contact form submissions used only to respond; never sold, rented, or distributed. *(Note: Does not disclose Web3Forms as a third-party processor.)*
- **H2**: `3. Local Storage` — Light/Dark theme preference saved locally; never leaves the device.

### Terms of Service (`#terms`) — `src/App.tsx:343-367`
- **H1**: `Terms of Service`
- **Subtitle**: `Please read these terms carefully before using Alter.`
- **H2**: `1. Acceptance of Terms` — Binding agreement to access/use Alter.
- **H2**: `2. Intellectual Property` — Attributes ownership to `Alter Studio` *(naming inconsistency vs. `Alter` elsewhere)*.
- **H2**: `3. User Conduct` — Lawful use; prohibits compromising security, bypassing navigation, or automated scraping.

---

## 3. Articles Master Catalog (`src/data/articles.ts`)

| # | ID / Hash | Tag | Category | Full Title | Short Title | Date (`articles.ts`) | Date (Home card) | Read Time | Home Spotlight? | Source Block? | Author Byline? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `post-movement` | Society & Human Rights | `society` | The Country Half Its People Cannot Freely Move Through: Patriarchy, Harassment, and the Family Travel Trap | The Country Half Its People Cannot Freely Move Through | October 5, 2026 | `Oct 5, 2026` | 12 min read | Yes (Featured, 12-col) | No | No |
| 2 | `post-period` | Society & Health | `society` | Why Does Half the Population Bleed in Silence? The Period Chapter Bangladesh's Classrooms Forgot to Teach — And Every Brother, Father, Son, Husband, and Boyfriend Needs to Read | Why Does Half the Population Bleed in Silence? | September 9, 2026 | `Sept 9, 2026` | 8 min read | Yes (6-col) | Yes (inline) | No |
| 3 | `post-tabs` | Technology & Policy | `policy` | Free Tabs for SSC Toppers: A Good Idea Bangladesh Has Failed to Execute Before — Will 2026 Be Different? | Free Tabs for SSC Toppers | September 9, 2026 | `Sept 9, 2026` | 6 min read | Yes (6-col) | Yes (inline) | No |
| 4 | `post-collapse` | Education & Reform | `education` | The Silent Collapse | The Silent Collapse | July 9, 2026 | *(Not on Home)* | 9 min read | No (Journal only) | No | No |

*Note*: Home cards use **truncated titles** for `post-period` and `post-tabs` (matching `shortTitle`), whereas `post-movement` uses its full title on Home.

---

## 4. Detailed Essay-by-Essay Inventory

### Essay 1: `post-movement` (`src/components/ArticlePostMovement.tsx`)
- **Subtitle**: *Patriarchy, Sexual Violence, and the Retreat from Public Space in Bangladesh*
- **Excerpt**: "In the streets, villages, and even homes of Bangladesh in 2026, women and children live in perpetual fear. No neighbourhood feels safe. No hour of the day guarantees security. Almost daily, reports emerge of rape, gang rape, sexual assault, and murders following these violations. This is not a sporadic crisis; it is a national emergency that exposes the hollow promises of governance."
- **Length**: 6 sections (`<h2>`), 21 paragraphs (`<p>`), ~2,450+ words. No lists, blockquotes, tables, or images.
- **Section Structure & Content Summary**:
  1. `Introduction: A National Emergency in the Making` (2 paragraphs) — Frames the 2026 crisis; cites 7,068 rape cases in 2025 (up from 5,570 in 2024, >27% rise; ~70% victims under 18) and harassment rates (84% women, 76% female students). Sets thesis on women's and families' withdrawal from public space and travel.
  2. `The Patriarchal Foundation: Structural Inequality and the Culture of Impunity` (5 paragraphs) — UNFPA Gender Inequality Index (131/162), quotes Kamrun Nahar (Women's Affairs Commission), UNDP analysis of victim-blaming, Police/Supreme Court/BRAC conviction rates (2.61% women-related, 0.52% child-related, ~3% rape conviction vs ~70% acquittal), >150,000 pending cases, 180-day statutory deadline vs 5+ year trials, two-finger test trauma.
  3. `The Rape Epidemic: Numbers Behind the Crisis` (5 paragraphs) — 2025 human rights count (786 documented rape/gang rape cases, +52.3%, 543 minors, 179 gang rapes), police data (7,068), Jan–Feb 2026 ASK figures, 485 child rape cases in first 7 months of 2026, underreporting, age breakdowns (Jan–Jun 2025 vs 2024), Narsingdi abduction/murder (Feb 25, 2026), Sitakunda Eco Park case.
  4. `Harassment and Molestation: The Everyday Terror of Public Space` (5 paragraphs) — BRAC 2024 (79% public transport, 60% traumatised, 1 in 6 daily), 2022 survey (87% once, 36% regular), ActionAid (84%), March–April 2025 cross-sectional study of 504 women (34% verbal, 8% physical, 21% both, 16% feel safe, 60% prevented from going out alone, 30% report), overcrowded buses & pink bus limits, Dhaka–Tangail highway bus robberies/assaults (Feb & May 2025, 2022–2023), digital harassment (46.1% female students, women journalists stats).
  5. `The Deterrence Effect: How Fear Restructures Mobility and Travel` (6 paragraphs) — Travel advisories (France, Italy, U.S. State Dept.), lived mobility restrictions ("unseen chains of fear"), solo tourist harassment (Lalmonirhat, private residence incident, airport immigration blocking 3 women traveling to Nepal), Cox's Bazar family rape & cancelled women/children beach zone, 2025 National Tourism Policy revision & economic implications.
  6. `Conclusion: The Cost of Patriarchy` (3 paragraphs) — Synthesizes structural reforms needed (legal reform, enforcement, tribunal expansion, sexuality education, national campaign against misogyny quoting Kamrun Nahar) and national economic/social cost.
- **Editorial / Consistency Notes**:
  - Mentions both `7,068 rape cases filed` (police data) and `786 documented cases` (human rights/media monitoring) in 2025—worth explicitly clarifying the different collection methodologies side by side.
  - Missing a dedicated `Sources` footer block (unlike `post-period` and `post-tabs`).
  - Uses British spelling (`neighbourhood`, `normalises`, `prioritises`, `travellers`, `organised` mixed with `organized` in U.S. State Dept. wording).

---

### Essay 2: `post-period` (`src/components/ArticlePostPeriod.tsx`)
- **Subtitle**: *Every single month, roughly half the people in Bangladesh and South Asia who are of reproductive age go through something that is completely normal, biologically unremarkable, and utterly essential to human continuation — and yet, somehow, it remains one of the most unspeakable subjects in the region. Not a disease. Not a disorder. A period.*
- **Excerpt**: First sentence of the subtitle above.
- **Length**: 8 `<h2>` sections, 5 `<h3>` subsections, 2 bullet lists (4 items + 5 items + 8 items = 3 lists, 17 items total), 1 inline sources paragraph.
- **Section Structure & Content Summary**:
  1. *(Opening hook, 3 paragraphs)* — Reframes menstruation as a household issue, critiques classroom/coaching skipping of untested chapters, states mission to break silence.
  2. `The Question Nobody Asks Out Loud` (2 paragraphs) — Inherited silence among adult men in Bangladesh.
  3. `"Shorom-Lojja": The Shame We Inherited, Not Chose` (2 paragraphs) — Defines *shorom-lojja* and documents household/cultural restrictions (kitchen, bathing, movement).
  4. `The Textbook Chapter That Exists on Paper Only` (2 paragraphs + 4-item list + 1 closing paragraph) — "Biologically recognized but socially censored"; 6% of schools providing real health/hygiene education; textbook gaps; teacher discomfort; recommendation to tie topic to national exams.
  5. `The Numbers Behind the Whisper` (1 intro + 5-item bold-lead list + 1 closing paragraph) — 32% knew before first period (UNICEF), 69% felt scared, ~1 in 3 girls miss ~2.5 school days/month, >50% Bangladesh / >2/3 Nepal limit daily activities, 500M globally lack access.
  6. `What Silence Actually Costs` (5 paragraphs) — **Lost education**, **Health risks** (cloth/rags/floods/UTIs), **A supply chain built on shame, not logistics** (UNICEF shopkeeper anecdote), **Emotional weight**.
  7. `"Not a Girls' Issue": The Case for Every Man in the Room` (1 intro + 5 `<h3>` subsections + 1 closing):
     - `For the Brother`
     - `For the Dad Raising a Daughter (or a Son)`
     - `For the Son Who Grew Up Watching His Mother Hide`
     - `For the Husband`
     - `For the Boyfriend and the Friend`
  8. `What Changing the Story Actually Looks Like` (3 paragraphs) — 2021 National Menstrual Hygiene Management Strategy (UNICEF + Govt.), vending machines/facilities/training, exam integration, cultural change at home.
  9. `A Short, Honest To-Do List for the Men Reading This` (8-item bold-lead list) — Learn basics, normalize the word, stock supplies, buy them yourself, don't dismiss pain, correct myths, ask don't assume, talk to next generation.
  10. `The Last Word` (3 paragraphs) — Closing call to action.
  11. **Sources referenced** (italic footer paragraph) — UNICEF (2021–2022), World Bank (2017), *Global Health Action* (2021), *Public Health Challenges* / Wiley (2026), peer-reviewed rural/flood research.
- **Editorial / Consistency Notes**:
  - Mentions `"This blog"` in opening P3 (slightly informal compared to `"dispatch"`/`"essay"` framing elsewhere).
  - American spelling (`normalized`, `centers`, `program`), differing from `post-movement`.

---

### Essay 3: `post-tabs` (`src/components/ArticlePostTabs.tsx`)
- **Subtitle**: *A look at the newly announced device giveaway for SSC 2026's GPA-5 achievers, read against the country's track record with the Doel laptop and its unresolved e-waste crisis.*
- **Excerpt**: Matches subtitle.
- **Length**: 6 `<h2>` sections, 3 bullet lists (5 + 3 + 6 = 14 items), 1 inline sources paragraph.
- **Section Structure & Content Summary**:
  1. `What was actually announced` (3 paragraphs) — Sept 1, 2026 KUET announcement by Education Minister ANM Ehsanul Haque Milon (tablets for ~116,000 SSC GPA-5 achievers), reversed same evening on Facebook to laptops for "Golden GPA-5". SSC 2026 context: pass rate fell to 62.25% (from ~68%), GPA-5 dropped from 139,032 (2025) to 116,676 (2026).
  2. `Bangladesh has run this experiment before — and it didn't go well` (4 paragraphs) — 2011 Doel laptop project (TSS) collapse, 83% battery complaints, wound down by 2016, 2026 inquiry calls; Walton contracts (25,125 laptops; Tk447 crore / 395,000 census tablets).
  3. `The part nobody's talking yet: what happens to these devices in three years` (2 paragraphs + 5-item list + 1 closing paragraph) — 3M tonnes annual e-waste (~20%/yr growth), <10% formally recycled (VOICE/APC 2026), 0/15 surveyed entities collecting end-of-life products, US$200–221M lost value, Hazardous Waste (E-Waste) Management Rules 2021 enforcement gap.
  4. `Will the hardware actually be usable — or a repeat of the spec sheet that sank Doel?` (3 paragraphs + 3-item list + 1 closing paragraph) — Historical Doel specs (Primary: VIA 8650 800MHz/512MB/16GB; Basic: Atom N455/1GB/250GB HDD) vs 2026 baseline (**Processor**, **RAM**: 8GB min / 16GB sensible, **Storage**: SSD baseline).
  5. `The fair case for the program` (1 paragraph) — Acknowledges merit/access rationale and PM Tarique Rahman's Feb "AI era" emphasis.
  6. `What "doing it with a plan" would actually require` (1 intro + 6-item list) — Open tender, published specs, budget/per-unit cost, warranty/support, lifespan & take-back plan, independent quality audit at delivery.
  7. `The bottom line` (1 paragraph) — Core thesis: publish specs, cost, and end-of-life plan before shipping.
  8. **Sources** (italic footer paragraph) — *The Business Standard*, *Jagonews24*, *The Daily Star*, IEOM Society, Academia.edu, archived Doel specs (StarTech.com.bd, Hasibul.info), ScienceDirect, VOICE/APC (IndexBox), HP 2026 guidance. Notes cutoff date: **September 3, 2026**.
- **Editorial / Consistency Notes**:
  - Publish date says `September 9, 2026`, while source cutoff says `September 3, 2026` (fine, worth distinguishing `publishedAt` vs `asOfDate`).
  - Minor phrasing typo in `<h2>`: `"The part nobody's talking yet"` (missing `"about"`).
  - Heading style uses sentence case (`What was actually announced`), whereas other essays use Title Case.

---

### Essay 4: `post-collapse` (`src/components/ArticlePostCollapse.tsx`)
- **Subtitle**: *How the HSC Exam Debacle Exposed the Broken Foundation of Bangladesh’s Education System*
- **Excerpt**: "For decades, we have comforted ourselves with a comforting illusion: that a rising pass rate and an explosion of GPA-5 achievements in our public examinations meant our youth were marching toward a brighter, more competitive future. That illusion has shattered."
- **Length**: 4 `<h2>` sections, 7 `<h3>` subsections, 1 data comparison `<table>` (4 columns × 4 data rows), 1 `<blockquote>` with citation, closing callout line.
- **Section Structure & Content Summary**:
  1. *(Opening, 2 paragraphs)* — 2025 HSC results as lowest pass rate in 21 years; over 500,000 failed.
  2. `The Anatomy of a Debacle: 2025 by the Numbers` (1 paragraph + **4-row table** + **blockquote**):
     - Table Metrics:
       - `National Pass Rate`: `~75% - 80% (varies)` → `58.83%` → `Lowest in 21 years; nearly 43% of candidates failed.`
       - `GPA-5 Achievers`: `~131,376 (2024 general)` → `63,219` → `A reduction of over 77,000 top-tier scores.`
       - `100% Pass Institutions`: `1,388` → `345` → `A massive drop in high-performing colleges.`
       - `Zero Pass Institutions`: `65` → `202` → `More than triple the number of schools where not a single student passed.`
     - Blockquote: *"This is the worst result in 21 years. It is frightening for our future. We need to discuss why this is happening."* — Sr. Shikha Laetitia Gomes, Principal of Holy Cross College
  3. `Why Did the System Fail the Class of 2025?`
     - `1. The English and ICT "Gatekeeper" Trap` (2 paragraphs)
     - `2. The Unaddressed COVID-19 Hangover` (2 paragraphs)
     - `3. Absolute Chaos and Exam Disruptions` (2 paragraphs — Chattogram monsoon floods, political instability)
  4. `The Deeper, Structural Rot`
     - `The Tyranny of Rote Learning and the "Coaching Class" Complex` (3 paragraphs — daily cycle + 91.5% failing university admission tests)
     - `The Grand Urban-Rural Chasm` (2 paragraphs — Dhaka vs Feni, Noakhali, Barishal)
     - `Severe Financial Starvation` (2 paragraphs — UNESCO 4–6% GDP vs 1.8% allocated / 1.3% spent; 80–90% to salaries)
  5. `How to Save Our Future: A Plan for Radical Reform`
     - `1. Ban Guidebooks and Dismantle the Coaching Industry`
     - `2. Shift Focus from Final Exams to Continuous Assessment`
     - `3. Elevate the Teacher’s Status and Training`
     - `4. Realignment of the Academic Calendar`
  6. `The Wake-Up Call We Needed` (2 paragraphs + bold closing line: `"If we don't, our tomorrow will be a nation rich in certificates, but bankrupt in intellect."`)
- **Editorial / Fact-Check Notes**:
  - **Arithmetic discrepancy 1**: `100% - 58.83% = 41.17%`, yet table text says `"nearly 43% of candidates failed."`
  - **Arithmetic discrepancy 2**: `131,376 - 63,219 = 68,157`, yet table text says `"A reduction of over 77,000 top-tier scores."` (Likely compares against a different total figure including madrasah/technical boards, ~140k+—needs clarification/citation.)
  - **Redundant phrasing**: `"comforted ourselves with a comforting illusion"` (P1).
  - **Missing source block**: No references section at bottom.
  - **No Home visibility**: Only essay not shown on Home page (intentional "latest three" cap, though there is no automated sorting by date).

---

## 5. Hidden / Unused Backend Prompt Content (`server.ts`)

`server.ts` contains editorial AI system prompts not currently exposed anywhere in the UI:
- **Roles**:
  - `editorial_researcher` → `"Alter Senior Editorial Researcher"`
  - `fact_checker` → `"Alter Investigative Fact-Checker & Policy Auditor"`
  - `essay_companion` → `"Alter Literary & Sociological Companion"`
- **Analysis presets** (`/api/analyze-essay`): `takeaways`, `fact_check`, critical commentary (default).
- **Editorial brand voice defined in prompt**: *"intellectually rigorous, nuanced, graceful, and evidence-grounded. You never rely on clichés, moral posturing, or superficial talking points."*

---

## 6. Content Gaps & Redevelopment Opportunities

1. **No Author / Editor Byline or Bio**: Readers cannot tell who writes or edits Alter.
2. **No Publication Dates vs. Updated/As-Of Dates**: Needed for investigative pieces referencing ongoing 2026 events.
3. **No Inline Hyperlinked Citations**: Source lists are plain italic text without clickable links, and two essays lack source blocks entirely.
4. **No Newsletter / RSS / Subscription**: Essential for an independent reading publication with returning readers.
5. **No Editorial Taxonomy**: Only 3 broad categories (`society`, `policy`, `education`), with no tag pages or series grouping.
6. **Consistent Copy Editing Needed**: Standardize spelling (US vs UK), heading casing, and update About/Contact copy to reflect an editorial publication rather than a design studio.
