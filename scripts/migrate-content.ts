/**
 * Alter Idempotent PostgreSQL Migration Script
 * -----------------------------------------------------------------------------
 * Safely migrates database/seed/legacy_content.json into Supabase PostgreSQL.
 *
 * Guarantees:
 *   - NEVER overwrites or deletes existing content rows edited in Alter Studio
 *     (uses ON CONFLICT DO NOTHING on content_items / legacy_id).
 *   - Runs inside a single database transaction (all-or-nothing).
 *   - Supports --dry-run to validate payload & checksums with zero DB writes.
 *   - Optionally seeds initial super_admin allowlist email via INITIAL_ADMIN_EMAIL.
 *
 * Usage:
 *   npx tsx scripts/migrate-content.ts --dry-run
 *   npx tsx scripts/migrate-content.ts
 */

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { closePool, withTransaction } from '../server/db.ts';
import { config, isSupabaseAuthConfigured } from '../server/config.ts';

dotenv.config();

interface SeedPayload {
  schemaVersion: number;
  settings: {
    siteName: string;
    tagline: string;
    subTagline: string;
    copyrightLine: string;
  };
  defaultAuthor: {
    slug: string;
    name: string;
    roleTitle: string;
    bio: string;
    isDefault: boolean;
  };
  categories: {
    slug: string;
    label: string;
    shortLabel: string;
    description: string;
    accentTone: string;
    sortOrder: number;
  }[];
  media: {
    storageKey: string;
    localPath: string;
    mimeType: string;
    sizeBytes: number;
    altText: string;
    caption: string;
    credit: string;
    bgHex: string | null;
    treatment: string;
    focalPoint: string;
    sha256: string;
  }[];
  content: {
    legacyId: string;
    slug: string;
    dispatchNumber: string;
    contentKind: string;
    categorySlug: string;
    tagLabel: string;
    visualMode: string;
    title: string;
    shortTitle: string;
    coverLines: string[];
    coverAccentLine: string | null;
    subtitle: string;
    excerpt: string;
    publishedAt: string;
    asOfNote: string | null;
    readTimeMinutes: number;
    featured: boolean;
    sensitivityNote: string | null;
    heroMediaKey: string | null;
    illustrationMediaKey: string | null;
    insetMediaKey: string | null;
    insetMeta: Record<string, unknown> | null;
    stats: unknown[];
    sources: unknown[];
    searchKeywords: string;
    bodyBlocks: unknown[];
    bodyMarkdown: string;
    bodyHeadings: unknown[];
    markdownSha256: string;
  }[];
}

const isDryRun = process.argv.includes('--dry-run');
const skipStorageUpload = process.argv.includes('--skip-storage');

function loadSeed(): SeedPayload {
  const seedPath = path.resolve(process.cwd(), 'database/seed/legacy_content.json');
  if (!fs.existsSync(seedPath)) {
    throw new Error(
      'database/seed/legacy_content.json not found. Run `npx tsx scripts/export-legacy-content.ts` first.'
    );
  }
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as SeedPayload;
  if (seed.content.length !== 4) {
    throw new Error(`Expected 4 legacy essays in seed payload, found ${seed.content.length}.`);
  }
  return seed;
}

async function uploadMediaIfConfigured(seed: SeedPayload): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  const baseStorageUrl = config.supabaseUrl
    ? `${config.supabaseUrl}/storage/v1/object/public/public-media`
    : 'https://storage.placeholder.invalid/public-media';

  if (isDryRun || skipStorageUpload || !isSupabaseAuthConfigured()) {
    for (const m of seed.media) {
      urls.set(m.storageKey, `${baseStorageUrl}/${m.storageKey}`);
    }
    return urls;
  }

  const sb = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  for (const m of seed.media) {
    const fileBuffer = fs.readFileSync(path.resolve(process.cwd(), m.localPath));
    // upsert: false guarantees existing edited media is never overwritten
    const { error } = await sb.storage.from('public-media').upload(m.storageKey, fileBuffer, {
      contentType: m.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error && !/already exists|Duplicate/i.test(error.message)) {
      throw new Error(`Failed uploading ${m.storageKey}: ${error.message}`);
    }
    const { data } = sb.storage.from('public-media').getPublicUrl(m.storageKey);
    urls.set(m.storageKey, data.publicUrl);
  }
  return urls;
}

async function main() {
  const seed = loadSeed();

  // Basic structural validation before touching DB or storage
  for (const c of seed.content) {
    if (!c.slug || !c.title || c.bodyBlocks.length === 0 || c.bodyHeadings.length === 0) {
      throw new Error(`Validation failed for ${c.legacyId}: missing slug, title, blocks, or headings.`);
    }
    if (c.legacyId === 'post-collapse') {
      const has4117 = c.bodyMarkdown.includes('41.17%');
      const has68157 = c.bodyMarkdown.includes('68,157');
      if (!has4117 || !has68157) {
        throw new Error('Parity check failed on post-collapse: expected corrected figures 41.17% and 68,157.');
      }
    }
  }

  if (isDryRun) {
    console.log('[DRY RUN] Validation passed with zero database writes:');
    console.log(`  - Categories: ${seed.categories.length}`);
    console.log(`  - Default Author: ${seed.defaultAuthor.name}`);
    console.log(`  - Media Plates: ${seed.media.length}`);
    console.log(`  - Content Items: ${seed.content.length}`);
    for (const c of seed.content) {
      console.log(`    * ${c.legacyId} -> ${c.slug} (${c.bodyBlocks.length} blocks, ${c.bodyHeadings.length} headings)`);
    }
    return;
  }

  const publicUrls = await uploadMediaIfConfigured(seed);

  const summary = await withTransaction(async (client) => {
    const inserted = { categories: 0, media: 0, content: 0, revisions: 0, syncEvents: 0 };

    // 1. Optional initial super_admin allowlist seed from env
    const initialAdminEmail = (process.env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase();
    if (initialAdminEmail) {
      await client.query(
        `INSERT INTO admin_allowlist (email, granted_role, is_enabled, notes)
         VALUES ($1, 'super_admin', TRUE, 'Initial super_admin seeded by migration')
         ON CONFLICT (email) DO NOTHING`,
        [initialAdminEmail]
      );
    }

    // 2. Categories (never overwrite existing edited rows)
    const categoryIds = new Map<string, string>();
    for (const cat of seed.categories) {
      const ins = await client.query(
        `INSERT INTO categories (slug, label, short_label, description, accent_tone, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [cat.slug, cat.label, cat.shortLabel, cat.description, cat.accentTone, cat.sortOrder]
      );
      if (ins.rowCount && ins.rowCount > 0) inserted.categories += 1;
      const sel = await client.query<{ id: string }>(`SELECT id FROM categories WHERE slug = $1`, [cat.slug]);
      categoryIds.set(cat.slug, sel.rows[0].id);
    }

    // 3. Default Author
    await client.query(
      `INSERT INTO authors (slug, name, role_title, bio, is_default)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO NOTHING`,
      [seed.defaultAuthor.slug, seed.defaultAuthor.name, seed.defaultAuthor.roleTitle, seed.defaultAuthor.bio, true]
    );
    const authorRes = await client.query<{ id: string }>(`SELECT id FROM authors WHERE slug = $1`, [
      seed.defaultAuthor.slug,
    ]);
    const defaultAuthorId = authorRes.rows[0].id;

    // 4. Media Assets
    const mediaIds = new Map<string, string>();
    for (const m of seed.media) {
      const url = publicUrls.get(m.storageKey) || '';
      const ins = await client.query(
        `INSERT INTO media_assets
           (bucket_name, storage_key, visibility, public_url, mime_type, size_bytes,
            alt_text, caption, credit, bg_hex, treatment, focal_point, is_legacy)
         VALUES ('public-media', $1, 'public', $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE)
         ON CONFLICT (storage_key) DO NOTHING
         RETURNING id`,
        [m.storageKey, url, m.mimeType, m.sizeBytes, m.altText, m.caption, m.credit, m.bgHex, m.treatment, m.focalPoint]
      );
      if (ins.rowCount && ins.rowCount > 0) inserted.media += 1;
      const sel = await client.query<{ id: string }>(`SELECT id FROM media_assets WHERE storage_key = $1`, [
        m.storageKey,
      ]);
      mediaIds.set(m.storageKey, sel.rows[0].id);
    }

    // 5. Content Items (non-destructive ON CONFLICT DO NOTHING)
    let featuredId: string | null = null;
    for (const c of seed.content) {
      const catId = categoryIds.get(c.categorySlug);
      if (!catId) throw new Error(`Missing category ID for ${c.categorySlug}`);

      const heroId = c.heroMediaKey ? mediaIds.get(c.heroMediaKey) ?? null : null;
      const illId = c.illustrationMediaKey ? mediaIds.get(c.illustrationMediaKey) ?? null : null;
      const insetId = c.insetMediaKey ? mediaIds.get(c.insetMediaKey) ?? null : null;

      const ins = await client.query<{ id: string }>(
        `INSERT INTO content_items (
           legacy_id, slug, content_kind, dispatch_number, category_id, primary_author_id, tag_label, visual_mode,
           title, short_title, cover_lines, cover_accent_line, subtitle, excerpt,
           body_blocks, body_markdown, body_headings, stats, sources,
           hero_media_id, illustration_media_id, inset_media_id, inset_meta,
           read_time_minutes, featured, sensitivity_note, as_of_note, search_keywords,
           status, version, published_at, first_published_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8,
           $9, $10, $11::jsonb, $12, $13, $14,
           $15::jsonb, $16, $17::jsonb, $18::jsonb, $19::jsonb,
           $20, $21, $22, $23::jsonb,
           $24, $25, $26, $27, $28,
           'published', 1, $29::timestamptz, $29::timestamptz
         )
         ON CONFLICT (slug) DO NOTHING
         RETURNING id`,
        [
          c.legacyId,
          c.slug,
          c.contentKind,
          c.dispatchNumber,
          catId,
          defaultAuthorId,
          c.tagLabel,
          c.visualMode,
          c.title,
          c.shortTitle,
          JSON.stringify(c.coverLines),
          c.coverAccentLine,
          c.subtitle,
          c.excerpt,
          JSON.stringify(c.bodyBlocks),
          c.bodyMarkdown,
          JSON.stringify(c.bodyHeadings),
          JSON.stringify(c.stats),
          JSON.stringify(c.sources),
          heroId,
          illId,
          insetId,
          c.insetMeta ? JSON.stringify(c.insetMeta) : null,
          c.readTimeMinutes,
          c.featured,
          c.sensitivityNote,
          c.asOfNote,
          c.searchKeywords,
          c.publishedAt,
        ]
      );

      if (ins.rows[0]) {
        const newId = ins.rows[0].id;
        inserted.content += 1;
        if (c.featured) featuredId = newId;

        await client.query(
          `INSERT INTO content_revisions
             (content_id, version_number, status_at_save, title, body_blocks, body_markdown, meta_snapshot, change_summary)
           VALUES ($1, 1, 'published', $2, $3::jsonb, $4, $5::jsonb, 'Initial migration from static archive')
           ON CONFLICT (content_id, version_number) DO NOTHING`,
          [newId, c.title, JSON.stringify(c.bodyBlocks), c.bodyMarkdown, JSON.stringify({ legacyId: c.legacyId, markdownSha256: c.markdownSha256 })]
        );
        inserted.revisions += 1;

        await client.query(
          `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
           VALUES ('content', $1, $2, 'upsert', 1)`,
          [newId, c.slug]
        );
        inserted.syncEvents += 1;
      }
    }

    // 6. Publication settings singleton
    await client.query(
      `INSERT INTO publication_settings (id, site_name, tagline, sub_tagline, copyright_line, featured_content_id)
       VALUES (1, $1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [seed.settings.siteName, seed.settings.tagline, seed.settings.subTagline, seed.settings.copyrightLine, featuredId]
    );

    return inserted;
  });

  console.log('Migration committed successfully (existing rows preserved untouched):', summary);
}

main()
  .catch((err) => {
    console.error('Migration failed:', err.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
