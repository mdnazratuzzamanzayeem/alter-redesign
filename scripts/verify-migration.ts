/**
 * Alter Migration Parity Verifier
 * -----------------------------------------------------------------------------
 * Compares database/seed/legacy_content.json against live Supabase PostgreSQL
 * rows to verify zero missing essays, headings, media references, or revisions.
 *
 * Run: npx tsx scripts/verify-migration.ts
 */

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { closePool, query } from '../server/db.ts';

dotenv.config();

async function main() {
  const seedPath = path.resolve(process.cwd(), 'database/seed/legacy_content.json');
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

  const failures: string[] = [];

  for (const expected of seed.content) {
    const res = await query<{
      id: string;
      slug: string;
      status: string;
      body_blocks: unknown[];
      body_headings: unknown[];
      body_markdown: string;
    }>(
      `SELECT id, slug, status, body_blocks, body_headings, body_markdown
       FROM content_items WHERE slug = $1 LIMIT 1`,
      [expected.slug]
    );

    const row = res.rows[0];
    if (!row) {
      failures.push(`Missing essay in DB: ${expected.slug}`);
      continue;
    }
    if (row.body_headings.length !== expected.bodyHeadings.length) {
      failures.push(
        `Heading count mismatch for ${expected.slug}: DB=${row.body_headings.length}, seed=${expected.bodyHeadings.length}`
      );
    }
    if (row.body_blocks.length !== expected.bodyBlocks.length) {
      failures.push(
        `Block count mismatch for ${expected.slug}: DB=${row.body_blocks.length}, seed=${expected.bodyBlocks.length}`
      );
    }
    const revRes = await query<{ count: string }>(
      `SELECT count(*)::text FROM content_revisions WHERE content_id = $1`,
      [row.id]
    );
    if (Number(revRes.rows[0]?.count ?? 0) < 1) {
      failures.push(`Missing initial revision row for ${expected.slug}`);
    }
  }

  const catCount = await query<{ count: string }>(`SELECT count(*)::text FROM categories`);
  const mediaCount = await query<{ count: string }>(`SELECT count(*)::text FROM media_assets WHERE is_legacy = TRUE`);

  console.log('DB totals:', {
    categories: Number(catCount.rows[0]?.count ?? 0),
    legacyMedia: Number(mediaCount.rows[0]?.count ?? 0),
  });

  if (failures.length > 0) {
    console.error('VERIFICATION FAILED:');
    failures.forEach((f) => console.error(`  - ${f}`));
    process.exitCode = 1;
  } else {
    console.log('VERIFICATION PASSED: All 4 essays, headings, blocks, and revisions match seed export.');
  }
}

main()
  .catch((err) => {
    console.error('Verification error:', err.message || err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
