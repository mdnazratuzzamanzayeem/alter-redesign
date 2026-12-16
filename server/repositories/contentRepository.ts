import type { PoolClient } from 'pg';
import { DatabaseError, query, withTransaction } from '../db.ts';
import type {
  AuthorRecord,
  CategoryRecord,
  ContentHeadingItem,
  ContentItemDetail,
  ContentItemSummary,
  ContentKind,
  ContentStatus,
  EditorialBlock,
  MediaAssetRecord,
  PublicationSettings,
  SyncEventItem,
  TagRecord,
} from '../../src/shared/contentTypes.ts';

export function extractHeadingsFromBlocks(blocks: EditorialBlock[]): ContentHeadingItem[] {
  let h2Count = 0;
  let seq = 0;
  const headings: ContentHeadingItem[] = [];
  for (const b of blocks) {
    if (b.type === 'heading') {
      seq += 1;
      const isH2 = b.level === 2;
      if (isH2) h2Count += 1;
      headings.push({
        id: b.anchor || `sec-${seq}`,
        level: b.level,
        text: b.text,
        number: isH2 ? String(h2Count).padStart(2, '0') : undefined,
      });
    }
  }
  return headings;
}

export function estimateReadTimeMinutes(blocks: EditorialBlock[], markdown: string): number {
  const words = (
    markdown ||
    blocks
      .map((b) => {
        if ('text' in b) return b.text;
        if (b.type === 'list') return b.items.join(' ');
        if (b.type === 'table') return b.rows.flat().join(' ');
        return '';
      })
      .join(' ')
  )
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

function mapMedia(row: Record<string, unknown>, prefix: string): MediaAssetRecord | null {
  const id = row[`${prefix}_id`] as string | null;
  if (!id) return null;
  return {
    id,
    visibility: row[`${prefix}_visibility`] as MediaAssetRecord['visibility'],
    publicUrl: (row[`${prefix}_public_url`] as string | null) ?? null,
    derivatives: (row[`${prefix}_derivatives`] as MediaAssetRecord['derivatives']) ?? {},
    mimeType: row[`${prefix}_mime_type`] as string,
    sizeBytes: Number(row[`${prefix}_size_bytes`] ?? 0),
    width: row[`${prefix}_width`] ? Number(row[`${prefix}_width`]) : null,
    height: row[`${prefix}_height`] ? Number(row[`${prefix}_height`]) : null,
    altText: (row[`${prefix}_alt_text`] as string) ?? '',
    caption: (row[`${prefix}_caption`] as string) ?? '',
    credit: (row[`${prefix}_credit`] as string) ?? '',
    bgHex: (row[`${prefix}_bg_hex`] as string | null) ?? null,
    treatment: (row[`${prefix}_treatment`] as MediaAssetRecord['treatment']) ?? 'none',
    focalPoint: (row[`${prefix}_focal_point`] as string) ?? 'center center',
  };
}

const mediaSelectCols = (alias: string, prefix: string) => `
  ${alias}.id AS ${prefix}_id,
  ${alias}.visibility AS ${prefix}_visibility,
  ${alias}.public_url AS ${prefix}_public_url,
  ${alias}.derivatives AS ${prefix}_derivatives,
  ${alias}.mime_type AS ${prefix}_mime_type,
  ${alias}.size_bytes AS ${prefix}_size_bytes,
  ${alias}.width AS ${prefix}_width,
  ${alias}.height AS ${prefix}_height,
  ${alias}.alt_text AS ${prefix}_alt_text,
  ${alias}.caption AS ${prefix}_caption,
  ${alias}.credit AS ${prefix}_credit,
  ${alias}.bg_hex AS ${prefix}_bg_hex,
  ${alias}.treatment AS ${prefix}_treatment,
  ${alias}.focal_point AS ${prefix}_focal_point
`;

const SUMMARY_SELECT = `
  ci.id, ci.slug, ci.content_kind, ci.dispatch_number, ci.tag_label, ci.visual_mode,
  ci.title, ci.short_title, ci.cover_lines, ci.cover_accent_line, ci.subtitle, ci.excerpt,
  ci.read_time_minutes, ci.featured, ci.published_at, ci.updated_at, ci.version, ci.status,
  ci.stats,
  c.id AS cat_id, c.slug AS cat_slug, c.label AS cat_label, c.short_label AS cat_short_label,
  c.description AS cat_description, c.accent_tone AS cat_accent_tone, c.sort_order AS cat_sort_order,
  a.id AS auth_id, a.slug AS auth_slug, a.name AS auth_name, a.role_title AS auth_role_title,
  a.bio AS auth_bio,
  ${mediaSelectCols('hm', 'hero')},
  ${mediaSelectCols('im', 'ill')}
`;

const DETAIL_SELECT = `
  ${SUMMARY_SELECT},
  ci.body_blocks, ci.body_markdown, ci.body_headings, ci.sources,
  ci.inset_meta, ci.sensitivity_note, ci.as_of_note,
  ci.seo_title, ci.seo_description, ci.canonical_url, ci.noindex, ci.first_published_at,
  ${mediaSelectCols('insm', 'inset')},
  ${mediaSelectCols('ogm', 'og')}
`;

const BASE_JOINS = `
  FROM content_items ci
  JOIN categories c ON c.id = ci.category_id
  JOIN authors a ON a.id = ci.primary_author_id
  LEFT JOIN media_assets hm ON hm.id = ci.hero_media_id
  LEFT JOIN media_assets im ON im.id = ci.illustration_media_id
`;

const DETAIL_JOINS = `
  ${BASE_JOINS}
  LEFT JOIN media_assets insm ON insm.id = ci.inset_media_id
  LEFT JOIN media_assets ogm ON ogm.id = ci.og_media_id
`;

function mapSummary(row: Record<string, unknown>, includeStatus = false): ContentItemSummary {
  const category: CategoryRecord = {
    id: row.cat_id as string,
    slug: row.cat_slug as string,
    label: row.cat_label as string,
    shortLabel: row.cat_short_label as string,
    description: row.cat_description as string,
    accentTone: row.cat_accent_tone as CategoryRecord['accentTone'],
    sortOrder: Number(row.cat_sort_order ?? 0),
  };

  const author: AuthorRecord = {
    id: row.auth_id as string,
    slug: row.auth_slug as string,
    name: row.auth_name as string,
    roleTitle: (row.auth_role_title as string) ?? '',
    bio: (row.auth_bio as string) ?? '',
  };

  return {
    id: row.id as string,
    slug: row.slug as string,
    contentKind: row.content_kind as ContentKind,
    dispatchNumber: (row.dispatch_number as string | null) ?? null,
    tagLabel: (row.tag_label as string) ?? '',
    visualMode: row.visual_mode as ContentItemSummary['visualMode'],
    title: row.title as string,
    shortTitle: row.short_title as string,
    coverLines: (row.cover_lines as string[]) ?? [],
    coverAccentLine: (row.cover_accent_line as string | null) ?? null,
    subtitle: (row.subtitle as string) ?? '',
    excerpt: (row.excerpt as string) ?? '',
    readTimeMinutes: Number(row.read_time_minutes ?? 5),
    featured: Boolean(row.featured),
    publishedAt: row.published_at ? new Date(row.published_at as string).toISOString() : null,
    updatedAt: new Date(row.updated_at as string).toISOString(),
    version: Number(row.version ?? 1),
    ...(includeStatus ? { status: row.status as ContentStatus } : {}),
    category,
    author,
    heroMedia: mapMedia(row, 'hero'),
    illustrationMedia: mapMedia(row, 'ill'),
    stats: (row.stats as ContentItemSummary['stats']) ?? [],
  };
}

async function fetchTagsForContent(contentId: string): Promise<TagRecord[]> {
  const res = await query<{ id: string; slug: string; label: string }>(
    `SELECT t.id, t.slug, t.label
     FROM content_tags ct
     JOIN tags t ON t.id = ct.tag_id
     WHERE ct.content_id = $1
     ORDER BY t.label ASC`,
    [contentId]
  );
  return res.rows;
}

function mapDetail(row: Record<string, unknown>, tags: TagRecord[], includeStatus = false): ContentItemDetail {
  return {
    ...mapSummary(row, includeStatus),
    bodyBlocks: (row.body_blocks as EditorialBlock[]) ?? [],
    bodyMarkdown: (row.body_markdown as string) ?? '',
    bodyHeadings: (row.body_headings as ContentHeadingItem[]) ?? [],
    sources: (row.sources as ContentItemDetail['sources']) ?? [],
    insetMedia: mapMedia(row, 'inset'),
    insetMeta: (row.inset_meta as ContentItemDetail['insetMeta']) ?? null,
    sensitivityNote: (row.sensitivity_note as string | null) ?? null,
    asOfNote: (row.as_of_note as string | null) ?? null,
    tags,
    seoTitle: (row.seo_title as string | null) ?? null,
    seoDescription: (row.seo_description as string | null) ?? null,
    ogMedia: mapMedia(row, 'og'),
    canonicalUrl: (row.canonical_url as string | null) ?? null,
    noindex: Boolean(row.noindex),
    firstPublishedAt: row.first_published_at
      ? new Date(row.first_published_at as string).toISOString()
      : null,
  };
}

export async function getLatestSyncSeq(): Promise<number> {
  const res = await query<{ latest: string | null }>(`SELECT max(seq)::text AS latest FROM sync_events`);
  return Number(res.rows[0]?.latest ?? 0);
}

export async function getPublicationSettings(): Promise<PublicationSettings | null> {
  const res = await query<Record<string, unknown>>(`SELECT * FROM publication_settings WHERE id = 1`);
  const r = res.rows[0];
  if (!r) return null;
  return {
    siteName: r.site_name as string,
    tagline: r.tagline as string,
    subTagline: r.sub_tagline as string,
    copyrightLine: r.copyright_line as string,
    featuredContentId: (r.featured_content_id as string | null) ?? null,
    rssEnabled: Boolean(r.rss_enabled),
    publicCacheTtlSec: Number(r.public_cache_ttl_sec ?? 300),
  };
}

export async function listPublicCategories(): Promise<CategoryRecord[]> {
  const res = await query<Record<string, unknown>>(
    `SELECT c.*,
            count(ci.id) FILTER (WHERE ci.status IN ('published', 'updated'))::int AS published_count
     FROM categories c
     LEFT JOIN content_items ci ON ci.category_id = c.id
     WHERE c.is_active = TRUE
     GROUP BY c.id
     ORDER BY c.sort_order ASC, c.label ASC`
  );
  return res.rows.map((r) => ({
    id: r.id as string,
    slug: r.slug as string,
    label: r.label as string,
    shortLabel: r.short_label as string,
    description: r.description as string,
    accentTone: r.accent_tone as CategoryRecord['accentTone'],
    sortOrder: Number(r.sort_order ?? 0),
    publishedCount: Number(r.published_count ?? 0),
  }));
}

export async function listPublicTags(): Promise<TagRecord[]> {
  const res = await query<Record<string, unknown>>(
    `SELECT t.id, t.slug, t.label, count(ci.id)::int AS published_count
     FROM tags t
     JOIN content_tags ct ON ct.tag_id = t.id
     JOIN content_items ci ON ci.id = ct.content_id AND ci.status IN ('published', 'updated')
     GROUP BY t.id
     ORDER BY t.label ASC`
  );
  return res.rows.map((r) => ({
    id: r.id as string,
    slug: r.slug as string,
    label: r.label as string,
    publishedCount: Number(r.published_count ?? 0),
  }));
}

export async function listPublicContent(filters: {
  kind?: ContentKind;
  category?: string;
  tag?: string;
  featured?: boolean;
  limit: number;
  cursor?: string;
}): Promise<{ items: ContentItemSummary[]; nextCursor: string | null }> {
  const conditions: string[] = [`ci.status IN ('published', 'updated')`];
  const params: unknown[] = [];

  if (filters.kind) {
    params.push(filters.kind);
    conditions.push(`ci.content_kind = $${params.length}`);
  }
  if (filters.category) {
    params.push(filters.category);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (filters.tag) {
    params.push(filters.tag);
    conditions.push(
      `EXISTS (SELECT 1 FROM content_tags ct JOIN tags t ON t.id = ct.tag_id WHERE ct.content_id = ci.id AND t.slug = $${params.length})`
    );
  }
  if (typeof filters.featured === 'boolean') {
    params.push(filters.featured);
    conditions.push(`ci.featured = $${params.length}`);
  }
  if (filters.cursor) {
    const [pubIso, id] = filters.cursor.split('|');
    if (pubIso && id) {
      params.push(pubIso, id);
      conditions.push(`(ci.published_at, ci.id) < ($${params.length - 1}::timestamptz, $${params.length}::uuid)`);
    }
  }

  params.push(filters.limit + 1);
  const sql = `
    SELECT ${SUMMARY_SELECT}
    ${BASE_JOINS}
    WHERE ${conditions.join(' AND ')}
    ORDER BY ci.published_at DESC, ci.id DESC
    LIMIT $${params.length}
  `;
  const res = await query<Record<string, unknown>>(sql, params);
  const hasMore = res.rows.length > filters.limit;
  const rows = hasMore ? res.rows.slice(0, filters.limit) : res.rows;
  const items = rows.map((r) => mapSummary(r));
  const last = rows[rows.length - 1];
  const nextCursor =
    hasMore && last && last.published_at
      ? `${new Date(last.published_at as string).toISOString()}|${last.id}`
      : null;

  return { items, nextCursor };
}

export async function getPublicContentBySlug(slug: string): Promise<ContentItemDetail | null> {
  const res = await query<Record<string, unknown>>(
    `SELECT ${DETAIL_SELECT}
     ${DETAIL_JOINS}
     WHERE ci.slug = $1 AND ci.status IN ('published', 'updated')
     LIMIT 1`,
    [slug]
  );
  const row = res.rows[0];
  if (!row) return null;
  const tags = await fetchTagsForContent(row.id as string);
  return mapDetail(row, tags);
}

export async function getContentByIdForPreview(id: string): Promise<ContentItemDetail | null> {
  const res = await query<Record<string, unknown>>(
    `SELECT ${DETAIL_SELECT}
     ${DETAIL_JOINS}
     WHERE ci.id = $1
     LIMIT 1`,
    [id]
  );
  const row = res.rows[0];
  if (!row) return null;
  const tags = await fetchTagsForContent(row.id as string);
  return mapDetail(row, tags, true);
}

export async function getRelatedPublicContent(slug: string, limit = 3): Promise<ContentItemSummary[]> {
  const res = await query<Record<string, unknown>>(
    `WITH target AS (
       SELECT id, category_id FROM content_items
       WHERE slug = $1 AND status IN ('published', 'updated')
       LIMIT 1
     )
     SELECT ${SUMMARY_SELECT}
     ${BASE_JOINS}
     JOIN target tgt ON ci.id <> tgt.id
     WHERE ci.status IN ('published', 'updated')
     ORDER BY (ci.category_id = tgt.category_id) DESC, ci.published_at DESC
     LIMIT $2`,
    [slug, limit]
  );
  return res.rows.map((r) => mapSummary(r));
}

export async function searchPublicContent(params: {
  q: string;
  category?: string;
  kind?: ContentKind;
  limit: number;
}): Promise<ContentItemSummary[]> {
  const conditions: string[] = [
    `ci.status IN ('published', 'updated')`,
    `ci.search_tsv @@ websearch_to_tsquery('english', $1)`,
  ];
  const values: unknown[] = [params.q];

  if (params.category) {
    values.push(params.category);
    conditions.push(`c.slug = $${values.length}`);
  }
  if (params.kind) {
    values.push(params.kind);
    conditions.push(`ci.content_kind = $${values.length}`);
  }

  values.push(params.limit);
  const res = await query<Record<string, unknown>>(
    `SELECT ${SUMMARY_SELECT},
            ts_rank(ci.search_tsv, websearch_to_tsquery('english', $1)) AS rank
     ${BASE_JOINS}
     WHERE ${conditions.join(' AND ')}
     ORDER BY rank DESC, ci.published_at DESC
     LIMIT $${values.length}`,
    values
  );
  return res.rows.map((r) => mapSummary(r));
}

export async function getPublicMediaById(id: string): Promise<MediaAssetRecord | null> {
  const res = await query<Record<string, unknown>>(
    `SELECT id, visibility, public_url, derivatives, mime_type, size_bytes, width, height,
            alt_text, caption, credit, bg_hex, treatment, focal_point
     FROM media_assets
     WHERE id = $1 AND visibility = 'public'
     LIMIT 1`,
    [id]
  );
  const r = res.rows[0];
  if (!r) return null;
  return {
    id: r.id as string,
    visibility: r.visibility as MediaAssetRecord['visibility'],
    publicUrl: (r.public_url as string | null) ?? null,
    derivatives: (r.derivatives as MediaAssetRecord['derivatives']) ?? {},
    mimeType: r.mime_type as string,
    sizeBytes: Number(r.size_bytes ?? 0),
    width: r.width ? Number(r.width) : null,
    height: r.height ? Number(r.height) : null,
    altText: (r.alt_text as string) ?? '',
    caption: (r.caption as string) ?? '',
    credit: (r.credit as string) ?? '',
    bgHex: (r.bg_hex as string | null) ?? null,
    treatment: (r.treatment as MediaAssetRecord['treatment']) ?? 'none',
    focalPoint: (r.focal_point as string) ?? 'center center',
  };
}

export async function getSyncFeed(sinceSeq: number, limit: number): Promise<{
  upserts: ContentItemDetail[];
  tombstones: { entityType: string; entityId: string; slug: string | null; occurredAt: string }[];
  events: SyncEventItem[];
  latestSeq: number;
  hasMore: boolean;
}> {
  const evRes = await query<Record<string, unknown>>(
    `SELECT seq, entity_type, entity_id, slug, event_type, version, occurred_at
     FROM sync_events
     WHERE seq > $1
     ORDER BY seq ASC
     LIMIT $2`,
    [sinceSeq, limit + 1]
  );

  const hasMore = evRes.rows.length > limit;
  const rows = hasMore ? evRes.rows.slice(0, limit) : evRes.rows;

  const events: SyncEventItem[] = rows.map((r) => ({
    seq: Number(r.seq),
    entityType: r.entity_type as SyncEventItem['entityType'],
    entityId: r.entity_id as string,
    slug: (r.slug as string | null) ?? null,
    eventType: r.event_type as SyncEventItem['eventType'],
    version: r.version !== null ? Number(r.version) : null,
    occurredAt: new Date(r.occurred_at as string).toISOString(),
  }));

  const latestSeq = events.length > 0 ? events[events.length - 1].seq : await getLatestSyncSeq();

  const upsertContentIds = Array.from(
    new Set(events.filter((e) => e.entityType === 'content' && e.eventType === 'upsert').map((e) => e.entityId))
  );

  const upserts: ContentItemDetail[] = [];
  if (upsertContentIds.length > 0) {
    const detRes = await query<Record<string, unknown>>(
      `SELECT ${DETAIL_SELECT}
       ${DETAIL_JOINS}
       WHERE ci.id = ANY($1::uuid[]) AND ci.status IN ('published', 'updated')`,
      [upsertContentIds]
    );
    for (const row of detRes.rows) {
      const tags = await fetchTagsForContent(row.id as string);
      upserts.push(mapDetail(row, tags));
    }
  }

  const tombstones = events
    .filter((e) => e.eventType === 'tombstone')
    .map((e) => ({
      entityType: e.entityType,
      entityId: e.entityId,
      slug: e.slug,
      occurredAt: e.occurredAt,
    }));

  return { upserts, tombstones, events, latestSeq, hasMore };
}

export async function recordRevision(
  client: PoolClient,
  params: {
    contentId: string;
    versionNumber: number;
    statusAtSave: ContentStatus;
    title: string;
    bodyBlocks: EditorialBlock[];
    bodyMarkdown: string;
    metaSnapshot: Record<string, unknown>;
    changeSummary: string;
    actorId: string | null;
  }
): Promise<void> {
  await client.query(
    `INSERT INTO content_revisions
       (content_id, version_number, status_at_save, title, body_blocks, body_markdown, meta_snapshot, change_summary, created_by)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7::jsonb, $8, $9)`,
    [
      params.contentId,
      params.versionNumber,
      params.statusAtSave,
      params.title,
      JSON.stringify(params.bodyBlocks),
      params.bodyMarkdown,
      JSON.stringify(params.metaSnapshot),
      params.changeSummary,
      params.actorId,
    ]
  );
}

export async function publishDueScheduledItems(): Promise<string[]> {
  return withTransaction(async (client) => {
    const due = await client.query<{
      id: string;
      slug: string;
      title: string;
      body_blocks: EditorialBlock[];
      body_markdown: string;
      version: number;
    }>(
      `SELECT id, slug, title, body_blocks, body_markdown, version
       FROM content_items
       WHERE status = 'scheduled' AND scheduled_for <= now()
       ORDER BY scheduled_for ASC
       FOR UPDATE SKIP LOCKED`
    );

    const publishedSlugs: string[] = [];
    for (const item of due.rows) {
      const nextVersion = item.version + 1;
      await client.query(
        `UPDATE content_items
         SET status = 'published',
             published_at = coalesce(published_at, scheduled_for, now()),
             first_published_at = coalesce(first_published_at, now()),
             scheduled_for = NULL,
             version = $2
         WHERE id = $1`,
        [item.id, nextVersion]
      );

      await recordRevision(client, {
        contentId: item.id,
        versionNumber: nextVersion,
        statusAtSave: 'published',
        title: item.title,
        bodyBlocks: item.body_blocks,
        bodyMarkdown: item.body_markdown,
        metaSnapshot: { automatedSchedule: true },
        changeSummary: 'Automatically published on schedule',
        actorId: null,
      });

      await client.query(
        `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
         VALUES ('content', $1, $2, 'upsert', $3)`,
        [item.id, item.slug, nextVersion]
      );

      publishedSlugs.push(item.slug);
    }

    return publishedSlugs;
  });
}

export function handleRepositoryError(res: { status: (code: number) => { json: (body: unknown) => unknown } }, err: unknown) {
  if (err instanceof DatabaseError) {
    return res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
  }
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error.' } });
}
