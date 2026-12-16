import walkwayMonoImg from '../assets/images/walkway-mono.webp';
import examHallImg from '../assets/images/exam-hall.webp';
import examPapersImg from '../assets/images/exam-papers.webp';
import tabsExplodedImg from '../assets/images/tabs-exploded.webp';
import periodCrescentImg from '../assets/images/period-crescent.webp';

export type EssayCategory = 'society' | 'policy' | 'education';
export type VisualMode = 'photo' | 'illustration' | 'monochrome';

export interface EssayStat {
  value: string;
  label: string;
  detail: string;
  barPct: number;
  tone: 'verdigris' | 'rust' | 'amber' | 'indigo' | 'ink';
}

export interface EssaySource {
  label: string;
  note?: string;
}

export interface Essay {
  id: string;
  slug: string;
  dispatchNumber: string;
  tag: string;
  category: EssayCategory;
  visualMode: VisualMode;
  title: string;
  shortTitle: string;
  coverLines: [string, string?];
  coverAccentLine?: string;
  subtitle: string;
  excerpt: string;
  publishedAt: string; // ISO date
  displayDate: string;
  asOfNote?: string;
  readTime: string;
  author: string;
  featured?: boolean;
  sensitivityNote?: string;
  heroImage?: {
    src: string;
    alt: string;
    caption: string;
    treatment: 'mono' | 'indigo-duotone';
    objectPosition?: string;
  };
  illustrationImage?: {
    src: string;
    alt: string;
    caption: string;
    bgHex: string;
  };
  insetImage?: {
    src: string;
    alt: string;
    caption: string;
    statValue: string;
    statLabel: string;
    statDetail: string;
    sparklinePoints: number[]; // Accurate trend series
  };
  stats: EssayStat[];
  sections: string[];
  sources: EssaySource[];
  searchKeywords: string;
}

export const CATEGORY_META: Record<
  EssayCategory,
  { label: string; shortLabel: string; colorVar: string; dotColor: string; description: string }
> = {
  society: {
    label: 'Society & Rights',
    shortLabel: 'Society',
    colorVar: 'var(--accent-rust)',
    dotColor: 'var(--accent-rust)',
    description: 'Structural investigations into gender safety, public space, health, and cultural silence.',
  },
  policy: {
    label: 'Policy & Tech',
    shortLabel: 'Policy & Tech',
    colorVar: 'var(--accent-verdigris)',
    dotColor: 'var(--accent-verdigris)',
    description: 'Hardware procurement, public accountability, digital governance, and e-waste audits.',
  },
  education: {
    label: 'Education & Reform',
    shortLabel: 'Education',
    colorVar: 'var(--accent-indigo)',
    dotColor: 'var(--accent-indigo)',
    description: 'Examination systems, classroom inequities, funding realities, and structural reform.',
  },
};

export const ESSAYS: Essay[] = [
  {
    id: 'post-movement',
    slug: 'the-country-half-its-people-cannot-freely-move-through',
    dispatchNumber: '04',
    tag: 'Society & Human Rights',
    category: 'society',
    visualMode: 'monochrome',
    title:
      'The Country Half Its People Cannot Freely Move Through: Patriarchy, Harassment, and the Family Travel Trap',
    shortTitle: 'The Country Half Its People Cannot Freely Move Through',
    coverLines: ['THE COUNTRY HALF ITS PEOPLE', 'CANNOT FREELY MOVE THROUGH'],
    subtitle: 'Patriarchy, Sexual Violence, and the Retreat from Public Space in Bangladesh',
    excerpt:
      'In the streets, villages, and even homes of Bangladesh in 2026, women and children live in perpetual fear. No neighbourhood feels safe. This is not a sporadic crisis; it is a national emergency exposing the hollow promises of governance.',
    publishedAt: '2026-10-05',
    displayDate: 'October 5, 2026',
    readTime: '12 min read',
    author: 'Alter Editorial Desk',
    featured: true,
    sensitivityNote:
      'Editorial note: This investigation cites documented statistics and incidents involving sexual violence and assault.',
    heroImage: {
      src: walkwayMonoImg,
      alt: 'Monochrome architectural colonnade with repeating concrete arches and a solitary distant silhouette walking in morning shadow',
      caption: 'Editorial visual plate · Architectural study on public space and mobility',
      treatment: 'mono',
      objectPosition: 'center 35%',
    },
    stats: [
      {
        value: '7,068',
        label: 'Rape cases filed (2025)',
        detail: 'Police HQ data · up from 5,570 in 2024 (+27%)',
        barPct: 86,
        tone: 'rust',
      },
      {
        value: '84%',
        label: 'Women harassed',
        detail: 'Across public spaces & workplaces',
        barPct: 84,
        tone: 'ink',
      },
      {
        value: '~3%',
        label: 'Conviction rate',
        detail: 'While ~70% end in acquittal',
        barPct: 6,
        tone: 'rust',
      },
    ],
    sections: [
      'Introduction: A National Emergency in the Making',
      'The Patriarchal Foundation: Structural Inequality and the Culture of Impunity',
      'The Rape Epidemic: Numbers Behind the Crisis',
      'Harassment and Molestation: The Everyday Terror of Public Space',
      'The Deterrence Effect: How Fear Restructures Mobility and Travel',
      'Conclusion: The Cost of Patriarchy',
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
  },
  {
    id: 'post-period',
    slug: 'why-does-half-the-population-bleed-in-silence',
    dispatchNumber: '03',
    tag: 'Society & Health',
    category: 'society',
    visualMode: 'illustration',
    title:
      "Why Does Half the Population Bleed in Silence? The Period Chapter Bangladesh's Classrooms Forgot to Teach — And Every Brother, Father, Son, Husband, and Boyfriend Needs to Read",
    shortTitle: 'Why Does Half the Population Bleed in Silence?',
    coverLines: ['BLEED IN', 'SILENCE'],
    coverAccentLine: 'BLEED IN',
    subtitle:
      'Every single month, roughly half the people in Bangladesh and South Asia who are of reproductive age go through something completely normal — yet it remains one of the most unspeakable subjects in the region.',
    excerpt:
      'Every single month, roughly half the people in Bangladesh and South Asia who are of reproductive age go through something biologically unremarkable — and yet classrooms skip it, shops hide it, and silence endures.',
    publishedAt: '2026-09-09',
    displayDate: 'September 9, 2026',
    readTime: '8 min read',
    author: 'Alter Editorial Desk',
    illustrationImage: {
      src: periodCrescentImg,
      alt: 'Monochrome botanical crescent illustration with blooming flowers and leaves on soft warm bone ground',
      caption: 'Editorial artwork · Botanical crescent study',
      bgHex: '#E1E1DD',
    },
    stats: [
      {
        value: '32%',
        label: 'Knew beforehand',
        detail: 'Girls aware before their first period (UNICEF)',
        barPct: 32,
        tone: 'verdigris',
      },
      {
        value: '69%',
        label: 'Felt scared',
        detail: 'Among girls caught unprepared',
        barPct: 69,
        tone: 'rust',
      },
      {
        value: '6%',
        label: 'Schools teaching it',
        detail: 'Delivering real health & hygiene education',
        barPct: 8,
        tone: 'amber',
      },
    ],
    sections: [
      'The Question Nobody Asks Out Loud',
      '"Shorom-Lojja": The Shame We Inherited, Not Chose',
      'The Textbook Chapter That Exists on Paper Only',
      'The Numbers Behind the Whisper',
      'What Silence Actually Costs',
      '"Not a Girls\' Issue": The Case for Every Man in the Room',
      'What Changing the Story Actually Looks Like',
      'A Short, Honest To-Do List for the Men Reading This',
      'The Last Word',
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
  },
  {
    id: 'post-tabs',
    slug: 'free-tabs-for-ssc-toppers',
    dispatchNumber: '02',
    tag: 'Technology & Policy',
    category: 'policy',
    visualMode: 'illustration',
    title:
      'Free Tabs for SSC Toppers: A Good Idea Bangladesh Has Failed to Execute Before — Will 2026 Be Different?',
    shortTitle: 'Free Tabs for SSC Toppers',
    coverLines: ['FREE TABS FOR', 'SSC TOPPERS'],
    coverAccentLine: 'SSC TOPPERS',
    subtitle:
      "A look at the newly announced device giveaway for SSC 2026's GPA-5 achievers, read against the country's track record with the Doel laptop and its unresolved e-waste crisis.",
    excerpt:
      "A look at the newly announced device giveaway for SSC 2026's GPA-5 achievers, read against the country's track record with the Doel laptop and its unresolved e-waste crisis.",
    publishedAt: '2026-09-09',
    displayDate: 'September 9, 2026',
    asOfNote: 'Reporting as of September 3, 2026',
    readTime: '6 min read',
    author: 'Alter Editorial Desk',
    illustrationImage: {
      src: tabsExplodedImg,
      alt: 'Exploded isometric illustration of tablet hardware layers and circuit board on soft sage-bone ground',
      caption: 'Editorial artwork · Exploded hardware layer study',
      bgHex: '#D7E0DD',
    },
    stats: [
      {
        value: '116,676',
        label: 'SSC 2026 GPA-5',
        detail: 'Down from 139,032 in 2025',
        barPct: 78,
        tone: 'indigo',
      },
      {
        value: '3M t',
        label: 'Annual e-waste',
        detail: 'Growing roughly ~20% every year',
        barPct: 92,
        tone: 'rust',
      },
      {
        value: '<10%',
        label: 'Formally recycled',
        detail: '0 of 15 surveyed entities collecting end-of-life hardware',
        barPct: 10,
        tone: 'verdigris',
      },
    ],
    sections: [
      'What was actually announced',
      "Bangladesh has run this experiment before — and it didn't go well",
      "The part nobody's talking about yet: what happens to these devices in three years",
      'Will the hardware actually be usable — or a repeat of the spec sheet that sank Doel?',
      'The fair case for the program',
      'What "doing it with a plan" would actually require',
      'The bottom line',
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
  },
  {
    id: 'post-collapse',
    slug: 'the-silent-collapse',
    dispatchNumber: '01',
    tag: 'Education & Reform',
    category: 'education',
    visualMode: 'photo',
    title: 'The Silent Collapse',
    shortTitle: 'The Silent Collapse',
    coverLines: ['THE SILENT', 'COLLAPSE'],
    coverAccentLine: 'THE SILENT',
    subtitle: 'How the HSC Exam Debacle Exposed the Broken Foundation of Bangladesh’s Education System',
    excerpt:
      'For decades, we comforted ourselves with the illusion that rising pass rates and GPA-5 totals meant our youth were marching toward a brighter future. The 2025 HSC results shattered that illusion.',
    publishedAt: '2026-07-09',
    displayDate: 'July 9, 2026',
    readTime: '9 min read',
    author: 'Alter Editorial Desk',
    heroImage: {
      src: examHallImg,
      alt: 'Empty quiet South Asian college examination hall with symmetrical wooden desks and dramatic morning light through gridded windows',
      caption: 'Editorial visual plate · Empty examination hall study',
      treatment: 'indigo-duotone',
      objectPosition: 'center center',
    },
    insetImage: {
      src: examPapersImg,
      alt: 'Open lined examination booklets and a ballpoint pen on a worn wooden desk in soft directional light',
      caption: 'Editorial visual plate · Examination assessment study',
      statValue: '58.83%',
      statLabel: '2025 HSC National Pass Rate',
      statDetail: 'Down sharply from ~75%–80% in prior years — lowest in 21 years',
      // Illustrative directional trend reflecting decline from ~78% historical band down to 58.83%
      sparklinePoints: [80, 78, 79, 75, 76, 70, 65, 58.83],
    },
    stats: [
      {
        value: '58.83%',
        label: '2025 HSC pass rate',
        detail: 'Lowest in 21 years (41.17% failed)',
        barPct: 59,
        tone: 'rust',
      },
      {
        value: '63,219',
        label: 'GPA-5 achievers',
        detail: 'Down from ~131,376 in 2024 general boards',
        barPct: 48,
        tone: 'indigo',
      },
      {
        value: '202',
        label: 'Zero-pass colleges',
        detail: 'More than triple the 65 recorded previously',
        barPct: 74,
        tone: 'amber',
      },
    ],
    sections: [
      'The Anatomy of a Debacle: 2025 by the Numbers',
      'Why Did the System Fail the Class of 2025?',
      'The Deeper, Structural Rot',
      'How to Save Our Future: A Plan for Radical Reform',
      'The Wake-Up Call We Needed',
    ],
    sources: [
      { label: 'National Education Boards (HSC 2025 Results)', note: 'Pass rate, GPA-5, 100%-pass & zero-pass colleges' },
      { label: 'Holy Cross College Statement', note: 'Sr. Shikha Laetitia Gomes quote on 21-year low' },
      { label: 'UNESCO Education Budget Benchmark', note: '4%–6% recommended GDP allocation vs ~1.8% allocated / 1.3% spent' },
    ],
    searchKeywords:
      'hsc 2025 exam collapse education reform pass rate 58.83 gpa-5 coaching centers unesco budget ict english bangladesh colleges',
  },
];

// Always sorted deterministically newest-first by ISO date
export const SORTED_ESSAYS: Essay[] = [...ESSAYS].sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt)
);

export const getEssayBySlug = (slug: string): Essay | undefined =>
  ESSAYS.find((e) => e.slug === slug || e.id === slug);

export const SITE_META = {
  name: 'Alter',
  tagline: 'Independent dispatches and essays on education, society, policy, and culture.',
  subTagline: 'A sanctuary for focused reading in Bangladesh and South Asia.',
  copyright: '© Alter. An Editorial of Naz.',
};
