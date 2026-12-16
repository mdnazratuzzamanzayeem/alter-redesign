/**
 * Alter Legacy Content Exporter
 * -----------------------------------------------------------------------------
 * Reads the 4 existing React article components (src/components/articles/*.tsx)
 * and metadata (src/data/essays.ts) verbatim via ReactDOMServer static render,
 * converts them deterministically into platform-agnostic EditorialBlock[],
 * canonical Markdown, and precomputed H2/H3 body_headings, and writes:
 *   database/seed/legacy_content.json
 *
 * Run: npx tsx scripts/export-legacy-content.ts
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArticlePostMovement } from '../src/components/articles/ArticlePostMovement.tsx';
import { ArticlePostPeriod } from '../src/components/articles/ArticlePostPeriod.tsx';
import { ArticlePostTabs } from '../src/components/articles/ArticlePostTabs.tsx';
import { ArticlePostCollapse } from '../src/components/articles/ArticlePostCollapse.tsx';
import type { ContentHeadingItem, EditorialBlock } from '../src/shared/contentTypes.ts';

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripTagsKeepInlineMd(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
      .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTagsPlain(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

function parseStaticHtmlToBlocks(html: string): {
  blocks: EditorialBlock[];
  markdown: string;
  headings: ContentHeadingItem[];
} {
  // Remove outer wrapper <div class="editorial-prose">...</div>
  const inner = html
    .replace(/^<div[^>]*class="editorial-prose"[^>]*>/i, '')
    .replace(/<\/div>$/i, '')
    .trim();

  const tokenRegex =
    /<(h2|h3|p|ul|ol|blockquote)\b[^>]*>[\s\S]*?<\/\1>|<div\b[^>]*class="overflow-x-auto[^"]*"[^>]*>[\s\S]*?<table[\s\S]*?<\/table>\s*<\/div>/gi;

  const blocks: EditorialBlock[] = [];
  const headings: ContentHeadingItem[] = [];
  const mdLines: string[] = [];

  let blockSeq = 0;
  let headingSeq = 0;
  let h2Count = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(inner)) !== null) {
    const chunk = match[0].trim();
    blockSeq += 1;
    const id = `blk-${blockSeq}`;

    if (/^<h2/i.test(chunk) || /^<h3/i.test(chunk)) {
      const level: 2 | 3 = /^<h3/i.test(chunk) ? 3 : 2;
      const text = stripTagsPlain(chunk);
      headingSeq += 1;
      const anchor = `sec-${headingSeq}`;
      if (level === 2) h2Count += 1;
      blocks.push({ type: 'heading', id, level, text, anchor });
      headings.push({
        id: anchor,
        level,
        text,
        number: level === 2 ? String(h2Count).padStart(2, '0') : undefined,
      });
      mdLines.push(`${level === 2 ? '##' : '###'} ${text}`);
      mdLines.push('');
    } else if (/^<ul/i.test(chunk) || /^<ol/i.test(chunk)) {
      const style: 'bullet' | 'ordered' = /^<ol/i.test(chunk) ? 'ordered' : 'bullet';
      const items = Array.from(chunk.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).map((m) =>
        stripTagsKeepInlineMd(m[1])
      );
      if (items.length > 0) {
        blocks.push({ type: 'list', id, style, items });
        items.forEach((it, idx) => mdLines.push(`${style === 'ordered' ? `${idx + 1}.` : '-'} ${it}`));
        mdLines.push('');
      }
    } else if (/^<blockquote/i.test(chunk)) {
      const footerMatch = chunk.match(/<footer[^>]*>([\s\S]*?)<\/footer>/i);
      const attribution = footerMatch ? stripTagsPlain(footerMatch[1]) : undefined;
      const bodyWithoutFooter = chunk.replace(/<footer[^>]*>[\s\S]*?<\/footer>/i, '');
      const text = stripTagsPlain(bodyWithoutFooter);
      blocks.push({ type: 'quote', id, text, attribution });
      mdLines.push(`> ${text}`);
      if (attribution) mdLines.push(`> ${attribution}`);
      mdLines.push('');
    } else if (/<table/i.test(chunk)) {
      const headers = Array.from(chunk.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)).map((m) =>
        stripTagsPlain(m[1])
      );
      const bodyMatch = chunk.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
      const rows = bodyMatch
        ? Array.from(bodyMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)).map((tr) =>
            Array.from(tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)).map((td) =>
              stripTagsPlain(td[1])
            )
          )
        : [];
      blocks.push({
        type: 'table',
        id,
        headers,
        rows,
        highlightColumn: 2,
      });
      if (headers.length > 0) {
        mdLines.push(`| ${headers.join(' | ')} |`);
        mdLines.push(`| ${headers.map(() => '---').join(' | ')} |`);
        rows.forEach((r) => mdLines.push(`| ${r.join(' | ')} |`));
        mdLines.push('');
      }
    } else if (/^<p/i.test(chunk)) {
      const text = stripTagsKeepInlineMd(chunk);
      if (text) {
        const isSourceNote = /^Sources\b/i.test(text);
        if (isSourceNote) {
          blocks.push({ type: 'callout', id, tone: 'source', text });
          mdLines.push(`*${text}*`);
        } else {
          blocks.push({ type: 'paragraph', id, text });
          mdLines.push(text);
        }
        mdLines.push('');
      }
    }
  }

  return {
    blocks,
    markdown: mdLines.join('\n').trim(),
    headings,
  };
}

const ARTICLES = [
  {
    legacyId: 'post-movement',
    slug: 'the-country-half-its-people-cannot-freely-move-through',
    dispatchNumber: '04',
    contentKind: 'essay' as const,
    categorySlug: 'society',
    tagLabel: 'Society & Human Rights',
    visualMode: 'monochrome' as const,
    title:
      'The Country Half Its People Cannot Freely Move Through: Patriarchy, Harassment, and the Family Travel Trap',
    shortTitle: 'The Country Half Its People Cannot Freely Move Through',
    coverLines: ['THE COUNTRY HALF ITS PEOPLE', 'CANNOT FREELY MOVE THROUGH'],
    coverAccentLine: null,
    subtitle: 'Patriarchy, Sexual Violence, and the Retreat from Public Space in Bangladesh',
    excerpt:
      'In the streets, villages, and even homes of Bangladesh in 2026, women and children live in perpetual fear. No neighbourhood feels safe. This is not a sporadic crisis; it is a national emergency exposing the hollow promises of governance.',
    publishedAt: '2026-10-05T00:00:00.000Z',
    asOfNote: null,
    readTimeMinutes: 12,
    featured: true,
    sensitivityNote:
      'Editorial note: This investigation cites documented statistics and incidents involving sexual violence and assault.',
    heroMediaKey: 'legacy/walkway-mono.webp',
    illustrationMediaKey: null,
    insetMediaKey: null,
    insetMeta: null,
    stats: [
      { value: '7,068', label: 'Rape cases filed (2025)', detail: 'Police HQ data · up from 5,570 in 2024 (+27%)', barPct: 86, tone: 'rust' },
      { value: '84%', label: 'Women harassed', detail: 'Across public spaces & workplaces', barPct: 84, tone: 'ink' },
      { value: '~3%', label: 'Conviction rate', detail: 'While ~70% end in acquittal', barPct: 6, tone: 'rust' },
    ],
    sources: [
      { label: 'Bangladesh Police Headquarters', note: 'Filed rape case statistics (2024–2025)' },
      { label: 'Supreme Court of Bangladesh & BRAC Study', note: 'Conviction and acquittal rates (~3% vs ~70%)' },
      { label: 'Ain o Salish Kendra (ASK)', note: 'Human-rights media documentation (2025–2026)' },
      { label: 'ActionAid Bangladesh & BRAC (2024)', note: 'Public transport & workplace harassment surveys' },
      { label: 'UNFPA Gender Inequality Index & UNDP', note: 'Structural rank (131/162) and impunity analysis' },
      { label: 'French, Italian & U.S. State Dept. Travel Advisories', note: 'Solo-traveller and crime-indicator warnings' },
    ],
    searchKeywords:
      'women safety patriarchy rape harassment transport travel tourism bangladesh mobility ask brac undp unfpa dhaka tangail coxs bazar',
    Component: ArticlePostMovement,
  },
  {
    legacyId: 'post-period',
    slug: 'why-does-half-the-population-bleed-in-silence',
    dispatchNumber: '03',
    contentKind: 'essay' as const,
    categorySlug: 'society',
    tagLabel: 'Society & Health',
    visualMode: 'illustration' as const,
    title:
      "Why Does Half the Population Bleed in Silence? The Period Chapter Bangladesh's Classrooms Forgot to Teach — And Every Brother, Father, Son, Husband, and Boyfriend Needs to Read",
    shortTitle: 'Why Does Half the Population Bleed in Silence?',
    coverLines: ['BLEED IN', 'SILENCE'],
    coverAccentLine: 'BLEED IN',
    subtitle:
      'Every single month, roughly half the people in Bangladesh and South Asia who are of reproductive age go through something completely normal — yet it remains one of the most unspeakable subjects in the region.',
    excerpt:
      'Every single month, roughly half the people in Bangladesh and South Asia who are of reproductive age go through something biologically unremarkable — and yet classrooms skip it, shops hide it, and silence endures.',
    publishedAt: '2026-09-09T00:00:00.000Z',
    asOfNote: null,
    readTimeMinutes: 8,
    featured: false,
    sensitivityNote: null,
    heroMediaKey: null,
    illustrationMediaKey: 'legacy/period-crescent.webp',
    insetMediaKey: null,
    insetMeta: null,
    stats: [
      { value: '32%', label: 'Knew beforehand', detail: 'Girls aware before their first period (UNICEF)', barPct: 32, tone: 'verdigris' },
      { value: '69%', label: 'Felt scared', detail: 'Among girls caught unprepared', barPct: 69, tone: 'rust' },
      { value: '6%', label: 'Schools teaching it', detail: 'Delivering real health & hygiene education', barPct: 8, tone: 'amber' },
    ],
    sources: [
      { label: 'UNICEF (2021–2022)', note: 'Menstrual hygiene awareness & school absenteeism data' },
      { label: 'World Bank (2017)', note: 'Bangladesh school health & hygiene survey' },
      { label: 'Global Health Action (2021)', note: 'South Asian menstrual stigma & access research' },
      { label: 'Public Health Challenges / Wiley (2026)', note: 'Rural & climate-flood vulnerability findings' },
      { label: 'National Menstrual Hygiene Management Strategy (2021)', note: 'Government of Bangladesh & UNICEF' },
    ],
    searchKeywords:
      'menstruation period health silence stigma classroom shorom lojja unicef world bank pads hygiene education south asia',
    Component: ArticlePostPeriod,
  },
  {
    legacyId: 'post-tabs',
    slug: 'free-tabs-for-ssc-toppers',
    dispatchNumber: '02',
    contentKind: 'essay' as const,
    categorySlug: 'policy',
    tagLabel: 'Technology & Policy',
    visualMode: 'illustration' as const,
    title:
      'Free Tabs for SSC Toppers: A Good Idea Bangladesh Has Failed to Execute Before — Will 2026 Be Different?',
    shortTitle: 'Free Tabs for SSC Toppers',
    coverLines: ['FREE TABS FOR', 'SSC TOPPERS'],
    coverAccentLine: 'SSC TOPPERS',
    subtitle:
      "A look at the newly announced device giveaway for SSC 2026's GPA-5 achievers, read against the country's track record with the Doel laptop and its unresolved e-waste crisis.",
    excerpt:
      "A look at the newly announced device giveaway for SSC 2026's GPA-5 achievers, read against the country's track record with the Doel laptop and its unresolved e-waste crisis.",
    publishedAt: '2026-09-09T00:00:00.000Z',
    asOfNote: 'Reporting as of September 3, 2026',
    readTimeMinutes: 6,
    featured: false,
    sensitivityNote: null,
    heroMediaKey: null,
    illustrationMediaKey: 'legacy/tabs-exploded.webp',
    insetMediaKey: null,
    insetMeta: null,
    stats: [
      { value: '116,676', label: 'SSC 2026 GPA-5', detail: 'Down from 139,032 in 2025', barPct: 78, tone: 'indigo' },
      { value: '3M t', label: 'Annual e-waste', detail: 'Growing roughly ~20% every year', barPct: 92, tone: 'rust' },
      { value: '<10%', label: 'Formally recycled', detail: '0 of 15 surveyed entities collecting end-of-life hardware', barPct: 10, tone: 'verdigris' },
    ],
    sources: [
      { label: 'The Business Standard, Jagonews24 & The Daily Star', note: 'SSC 2026 announcement & results coverage' },
      { label: 'IEOM Society & ScienceDirect', note: 'Doel laptop lifecycle & e-waste generation studies' },
      { label: 'VOICE / APC (2026)', note: 'Formal e-waste recycling & collection assessment' },
      { label: 'Hazardous Waste (E-Waste) Management Rules 2021', note: 'Department of Environment regulatory framework' },
      { label: 'HP & Hardware Baseline Guidance (2026)', note: 'Usable RAM/SSD benchmarks' },
    ],
    searchKeywords:
      'ssc tablets laptops doel e-waste recycling hardware policy kuet walton gpa-5 bangladesh technology procurement',
    Component: ArticlePostTabs,
  },
  {
    legacyId: 'post-collapse',
    slug: 'the-silent-collapse',
    dispatchNumber: '01',
    contentKind: 'essay' as const,
    categorySlug: 'education',
    tagLabel: 'Education & Reform',
    visualMode: 'photo' as const,
    title: 'The Silent Collapse',
    shortTitle: 'The Silent Collapse',
    coverLines: ['THE SILENT', 'COLLAPSE'],
    coverAccentLine: 'THE SILENT',
    subtitle: 'How the HSC Exam Debacle Exposed the Broken Foundation of Bangladesh’s Education System',
    excerpt:
      'For decades, we comforted ourselves with the illusion that rising pass rates and GPA-5 totals meant our youth were marching toward a brighter future. The 2025 HSC results shattered that illusion.',
    publishedAt: '2026-07-09T00:00:00.000Z',
    asOfNote: null,
    readTimeMinutes: 9,
    featured: false,
    sensitivityNote: null,
    heroMediaKey: 'legacy/exam-hall.webp',
    illustrationMediaKey: null,
    insetMediaKey: 'legacy/exam-papers.webp',
    insetMeta: {
      statValue: '58.83%',
      statLabel: '2025 HSC National Pass Rate',
      statDetail: 'Down sharply from ~75%–80% in prior years — lowest in 21 years',
      sparklinePoints: [80, 78, 79, 75, 76, 70, 65, 58.83],
    },
    stats: [
      { value: '58.83%', label: '2025 HSC pass rate', detail: 'Lowest in 21 years (41.17% failed)', barPct: 59, tone: 'rust' },
      { value: '63,219', label: 'GPA-5 achievers', detail: 'Down from ~131,376 in 2024 general boards', barPct: 48, tone: 'indigo' },
      { value: '202', label: 'Zero-pass colleges', detail: 'More than triple the 65 recorded previously', barPct: 74, tone: 'amber' },
    ],
    sources: [
      { label: 'National Education Boards (HSC 2025 Results)', note: 'Pass rate, GPA-5, 100%-pass & zero-pass colleges' },
      { label: 'Holy Cross College Statement', note: 'Sr. Shikha Laetitia Gomes quote on 21-year low' },
      { label: 'UNESCO Education Budget Benchmark', note: '4%–6% recommended GDP allocation vs ~1.8% allocated / 1.3% spent' },
    ],
    searchKeywords:
      'hsc 2025 exam collapse education reform pass rate 58.83 gpa-5 coaching centers unesco budget ict english bangladesh colleges',
    Component: ArticlePostCollapse,
  },
];

const CATEGORIES = [
  {
    slug: 'society',
    label: 'Society & Rights',
    shortLabel: 'Society',
    description: 'Structural investigations into gender safety, public space, health, and cultural silence.',
    accentTone: 'rust',
    sortOrder: 1,
  },
  {
    slug: 'policy',
    label: 'Policy & Tech',
    shortLabel: 'Policy & Tech',
    description: 'Hardware procurement, public accountability, digital governance, and e-waste audits.',
    accentTone: 'verdigris',
    sortOrder: 2,
  },
  {
    slug: 'education',
    label: 'Education & Reform',
    shortLabel: 'Education',
    description: 'Examination systems, classroom inequities, funding realities, and structural reform.',
    accentTone: 'indigo',
    sortOrder: 3,
  },
];

const MEDIA = [
  {
    storageKey: 'legacy/walkway-mono.webp',
    localPath: 'src/assets/images/walkway-mono.webp',
    mimeType: 'image/webp',
    altText: 'Monochrome architectural colonnade with repeating concrete arches and a solitary distant silhouette walking in morning shadow',
    caption: 'Editorial visual plate · Architectural study on public space and mobility',
    credit: 'Alter Editorial Studio',
    bgHex: null,
    treatment: 'mono',
    focalPoint: 'center 35%',
  },
  {
    storageKey: 'legacy/period-crescent.webp',
    localPath: 'src/assets/images/period-crescent.webp',
    mimeType: 'image/webp',
    altText: 'Monochrome botanical crescent illustration with blooming flowers and leaves on soft warm bone ground',
    caption: 'Editorial artwork · Botanical crescent study',
    credit: 'Alter Editorial Studio',
    bgHex: '#E1E1DD',
    treatment: 'none',
    focalPoint: 'center center',
  },
  {
    storageKey: 'legacy/tabs-exploded.webp',
    localPath: 'src/assets/images/tabs-exploded.webp',
    mimeType: 'image/webp',
    altText: 'Exploded isometric illustration of tablet hardware layers and circuit board on soft sage-bone ground',
    caption: 'Editorial artwork · Exploded hardware layer study',
    credit: 'Alter Editorial Studio',
    bgHex: '#D7E0DD',
    treatment: 'none',
    focalPoint: 'center center',
  },
  {
    storageKey: 'legacy/exam-hall.webp',
    localPath: 'src/assets/images/exam-hall.webp',
    mimeType: 'image/webp',
    altText: 'Empty quiet South Asian college examination hall with symmetrical wooden desks and dramatic morning light through gridded windows',
    caption: 'Editorial visual plate · Empty examination hall study',
    credit: 'Alter Editorial Studio',
    bgHex: null,
    treatment: 'indigo-duotone',
    focalPoint: 'center center',
  },
  {
    storageKey: 'legacy/exam-papers.webp',
    localPath: 'src/assets/images/exam-papers.webp',
    mimeType: 'image/webp',
    altText: 'Open lined examination booklets and a ballpoint pen on a worn wooden desk in soft directional light',
    caption: 'Editorial visual plate · Examination assessment study',
    credit: 'Alter Editorial Studio',
    bgHex: null,
    treatment: 'mono',
    focalPoint: 'center center',
  },
];

function main() {
  const rootDir = process.cwd();
  const outDir = path.resolve(rootDir, 'database/seed');
  fs.mkdirSync(outDir, { recursive: true });

  const mediaRecords = MEDIA.map((m) => {
    const abs = path.resolve(rootDir, m.localPath);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing required legacy image asset: ${m.localPath}`);
    }
    const stat = fs.statSync(abs);
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
    return {
      ...m,
      sizeBytes: stat.size,
      sha256,
    };
  });

  const essayRecords = ARTICLES.map(({ Component, ...meta }) => {
    const html = renderToStaticMarkup(React.createElement(Component));
    const parsed = parseStaticHtmlToBlocks(html);
    if (parsed.blocks.length === 0) {
      throw new Error(`Failed to parse any content blocks from ${meta.legacyId}`);
    }
    const sha256 = crypto.createHash('sha256').update(parsed.markdown).digest('hex');
    return {
      ...meta,
      bodyBlocks: parsed.blocks,
      bodyMarkdown: parsed.markdown,
      bodyHeadings: parsed.headings,
      blockCount: parsed.blocks.length,
      headingCount: parsed.headings.length,
      markdownSha256: sha256,
    };
  });

  const payload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    settings: {
      siteName: 'Alter',
      tagline: 'Independent dispatches and essays on education, society, policy, and culture.',
      subTagline: 'A sanctuary for focused reading in Bangladesh and South Asia.',
      copyrightLine: '© Alter. An Editorial of Naz.',
    },
    defaultAuthor: {
      slug: 'alter-editorial-desk',
      name: 'Alter Editorial Desk',
      roleTitle: 'Editorial Desk',
      bio: 'Independent investigative reporting and essays from Bangladesh and South Asia.',
      isDefault: true,
    },
    categories: CATEGORIES,
    media: mediaRecords,
    content: essayRecords,
  };

  const outPath = path.join(outDir, 'legacy_content.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');

  console.log(`Exported ${essayRecords.length} essays, ${CATEGORIES.length} categories, and ${mediaRecords.length} media plates to database/seed/legacy_content.json`);
  for (const e of essayRecords) {
    console.log(`  - ${e.legacyId} (${e.slug}): ${e.blockCount} blocks, ${e.headingCount} headings, sha256=${e.markdownSha256.slice(0, 10)}…`);
  }
}

main();
