// =============================================================================
// Alter — Shared Platform-Agnostic Content Contract
// Consumed by Express API, Public Web SPA, Alter Studio, and native client SDKs.
// =============================================================================

export type UserRole = 'super_admin' | 'editor' | 'author';
export type ContentKind = 'article' | 'essay' | 'criticism';
export type ContentStatus =
  | 'draft'
  | 'review'
  | 'scheduled'
  | 'published'
  | 'updated'
  | 'archived';
export type VisualMode = 'photo' | 'illustration' | 'monochrome';
export type AccentTone = 'verdigris' | 'rust' | 'amber' | 'indigo' | 'ink';
export type MediaVisibility = 'private' | 'public';
export type PhotoTreatment = 'none' | 'mono' | 'indigo-duotone';

export interface ContentHeadingItem {
  id: string;
  level: 2 | 3;
  text: string;
  number?: string;
}

export interface ContentStat {
  value: string;
  label: string;
  detail: string;
  barPct: number;
  tone: AccentTone;
}

export interface ContentSource {
  label: string;
  note?: string;
}

export interface InsetMeta {
  statValue: string;
  statLabel: string;
  statDetail: string;
  sparklinePoints: number[];
}

export type EditorialBlock =
  | { type: 'paragraph'; id: string; text: string }
  | { type: 'heading'; id: string; level: 2 | 3; text: string; anchor: string }
  | { type: 'quote'; id: string; text: string; attribution?: string }
  | { type: 'list'; id: string; style: 'bullet' | 'ordered'; items: string[] }
  | {
      type: 'table';
      id: string;
      headers: string[];
      rows: string[][];
      highlightColumn?: number;
      caption?: string;
    }
  | {
      type: 'image';
      id: string;
      mediaId: string;
      caption?: string;
      credit?: string;
      treatment?: PhotoTreatment;
      frame?: 'rect' | 'arch';
    }
  | {
      type: 'illustration';
      id: string;
      mediaId: string;
      bgHex: string;
      caption?: string;
      credit?: string;
    }
  | {
      type: 'chart';
      id: string;
      chartType: 'sparkline' | 'bar' | 'comparison';
      title: string;
      sourceNote?: string;
      accent: Exclude<AccentTone, 'ink'>;
      series: { label: string; value: number; displayValue?: string }[];
    }
  | { type: 'callout'; id: string; tone: 'note' | 'warning' | 'source'; text: string };

export interface MediaAssetRecord {
  id: string;
  visibility: MediaVisibility;
  publicUrl: string | null;
  derivatives: Partial<Record<'thumb' | 'card' | 'hero' | 'og', string>>;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  caption: string;
  credit: string;
  bgHex: string | null;
  treatment: PhotoTreatment;
  focalPoint: string;
}

export interface AuthorRecord {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  bio: string;
  avatarMedia?: MediaAssetRecord | null;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  description: string;
  accentTone: AccentTone;
  sortOrder: number;
  publishedCount?: number;
}

export interface TagRecord {
  id: string;
  slug: string;
  label: string;
  publishedCount?: number;
}

export interface ContentItemSummary {
  id: string;
  slug: string;
  contentKind: ContentKind;
  dispatchNumber: string | null;
  tagLabel: string;
  visualMode: VisualMode;
  title: string;
  shortTitle: string;
  coverLines: string[];
  coverAccentLine: string | null;
  subtitle: string;
  excerpt: string;
  readTimeMinutes: number;
  featured: boolean;
  publishedAt: string | null;
  updatedAt: string;
  version: number;
  status?: ContentStatus;
  category: CategoryRecord;
  author: AuthorRecord;
  heroMedia: MediaAssetRecord | null;
  illustrationMedia: MediaAssetRecord | null;
  stats: ContentStat[];
}

export interface ContentItemDetail extends ContentItemSummary {
  bodyBlocks: EditorialBlock[];
  bodyMarkdown: string;
  bodyHeadings: ContentHeadingItem[];
  sources: ContentSource[];
  insetMedia: MediaAssetRecord | null;
  insetMeta: InsetMeta | null;
  sensitivityNote: string | null;
  asOfNote: string | null;
  tags: TagRecord[];
  seoTitle: string | null;
  seoDescription: string | null;
  ogMedia: MediaAssetRecord | null;
  canonicalUrl: string | null;
  noindex: boolean;
  firstPublishedAt: string | null;
}

export interface PublicationSettings {
  siteName: string;
  tagline: string;
  subTagline: string;
  copyrightLine: string;
  featuredContentId: string | null;
  rssEnabled: boolean;
  publicCacheTtlSec: number;
}

export interface SyncEventItem {
  seq: number;
  entityType: 'content' | 'category' | 'tag' | 'author' | 'settings' | 'media';
  entityId: string;
  slug: string | null;
  eventType: 'upsert' | 'tombstone';
  version: number | null;
  occurredAt: string;
}

export interface SyncFeedResponse {
  upserts: ContentItemDetail[];
  tombstones: { entityType: string; entityId: string; slug: string | null; occurredAt: string }[];
  events: SyncEventItem[];
  latestSeq: number;
  hasMore: boolean;
}

export interface ApiSuccess<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
