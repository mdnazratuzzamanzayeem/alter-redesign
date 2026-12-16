import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  logAuditEvent,
  requireAdminAllowlisted,
  requireMfaAal2,
  requireRole,
  signPreviewToken,
} from '../auth.ts';
import { query, withTransaction } from '../db.ts';
import {
  estimateReadTimeMinutes,
  extractHeadingsFromBlocks,
  handleRepositoryError,
  recordRevision,
} from '../repositories/contentRepository.ts';
import {
  allowlistInputSchema,
  authorInputSchema,
  categoryInputSchema,
  contentKindSchema,
  contentStatusSchema,
  createContentSchema,
  mediaMetaPatchSchema,
  publicationSettingsPatchSchema,
  scheduleContentSchema,
  tagInputSchema,
  updateContentSchema,
  uuidParamSchema,
  versionActionSchema,
} from '../validation.ts';
import type { ContentStatus, EditorialBlock } from '../../src/shared/contentTypes.ts';

export const adminApiRouter = Router();

const adminLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many administrative requests.' } },
});

adminApiRouter.use(adminLimiter);

// Strictly NO caching on any admin response
adminApiRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  next();
});

// -----------------------------------------------------------------------------
// Auth handshake (permits aal1 ONLY here so Studio can route to TOTP enroll/verify)
// -----------------------------------------------------------------------------
adminApiRouter.get('/auth/me', requireAdminAllowlisted, (req, res) => {
  const admin = req.admin!;
  res.json({
    data: {
      allowlisted: true,
      userId: admin.userId,
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role,
      aal: admin.aal,
      mfaEnrolled: admin.mfaEnrolled,
      mfaVerified: admin.mfaVerified,
    },
  });
});

// All routes below strictly enforce BOTH allowlist AND mandatory TOTP MFA (aal2)
adminApiRouter.use(requireAdminAllowlisted, requireMfaAal2);

// -----------------------------------------------------------------------------
// Dashboard Overview
// -----------------------------------------------------------------------------
adminApiRouter.get('/overview', async (_req, res) => {
  try {
    const [statusCounts, kindCounts, scheduledCount, mediaCount, recentRevs] = await Promise.all([
      query<{ status: string; count: string }>(`SELECT status, count(*)::text FROM content_items GROUP BY status`),
      query<{ content_kind: string; count: string }>(`SELECT content_kind, count(*)::text FROM content_items GROUP BY content_kind`),
      query<{ count: string }>(`SELECT count(*)::text FROM content_items WHERE status = 'scheduled'`),
      query<{ count: string }>(`SELECT count(*)::text FROM media_assets`),
      query(
        `SELECT r.id, r.content_id, r.version_number, r.title, r.status_at_save, r.change_summary, r.created_at
         FROM content_revisions r
         ORDER BY r.created_at DESC
         LIMIT 10`
      ),
    ]);

    const byStatus: Record<string, number> = {};
    for (const row of statusCounts.rows) byStatus[row.status] = Number(row.count);

    const byKind: Record<string, number> = {};
    for (const row of kindCounts.rows) byKind[row.content_kind] = Number(row.count);

    res.json({
      data: {
        byStatus,
        byKind,
        scheduledCount: Number(scheduledCount.rows[0]?.count ?? 0),
        mediaCount: Number(mediaCount.rows[0]?.count ?? 0),
        recentRevisions: recentRevs.rows,
      },
    });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// -----------------------------------------------------------------------------
// Content Management (Articles, Essays, Criticism)
// -----------------------------------------------------------------------------
adminApiRouter.get('/content', async (req, res) => {
  const statusParsed = req.query.status ? contentStatusSchema.safeParse(req.query.status) : null;
  const kindParsed = req.query.kind ? contentKindSchema.safeParse(req.query.kind) : null;
  if ((statusParsed && !statusParsed.success) || (kindParsed && !kindParsed.success)) {
    res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Invalid status or kind filter.' } });
    return;
  }

  const conditions: string[] = [];
  const params: unknown[] = [];
  if (statusParsed?.success) {
    params.push(statusParsed.data);
    conditions.push(`ci.status = $${params.length}`);
  }
  if (kindParsed?.success) {
    params.push(kindParsed.data);
    conditions.push(`ci.content_kind = $${params.length}`);
  }
  // Authors only see their own drafts unless editor/super_admin
  if (req.admin!.role === 'author') {
    params.push(req.admin!.userId);
    conditions.push(`ci.created_by = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  try {
    const result = await query(
      `SELECT ci.id, ci.slug, ci.content_kind, ci.dispatch_number, ci.title, ci.short_title,
              ci.status, ci.version, ci.featured, ci.published_at, ci.scheduled_for, ci.updated_at,
              c.slug AS category_slug, c.label AS category_label,
              a.name AS author_name
       FROM content_items ci
       JOIN categories c ON c.id = ci.category_id
       JOIN authors a ON a.id = ci.primary_author_id
       ${where}
       ORDER BY ci.updated_at DESC`,
      params
    );
    res.json({ data: result.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/content', async (req, res) => {
  const parsed = createContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid content payload.', details: parsed.error.flatten() } });
    return;
  }
  const input = parsed.data;
  const admin = req.admin!;
  const headings = extractHeadingsFromBlocks(input.bodyBlocks as EditorialBlock[]);
  const readTime = input.readTimeMinutes || estimateReadTimeMinutes(input.bodyBlocks as EditorialBlock[], input.bodyMarkdown);

  try {
    const created = await withTransaction(async (client) => {
      const insertRes = await client.query<{ id: string; slug: string; version: number }>(
        `INSERT INTO content_items (
           slug, content_kind, dispatch_number, category_id, primary_author_id, tag_label, visual_mode,
           title, short_title, cover_lines, cover_accent_line, subtitle, excerpt,
           body_blocks, body_markdown, body_headings, stats, sources,
           hero_media_id, illustration_media_id, inset_media_id, inset_meta,
           read_time_minutes, featured, sensitivity_note, as_of_note,
           seo_title, seo_description, og_media_id, canonical_url, noindex, search_keywords,
           status, version, created_by, updated_by
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7,
           $8, $9, $10::jsonb, $11, $12, $13,
           $14::jsonb, $15, $16::jsonb, $17::jsonb, $18::jsonb,
           $19, $20, $21, $22::jsonb,
           $23, $24, $25, $26,
           $27, $28, $29, $30, $31, $32,
           'draft', 1, $33, $33
         )
         RETURNING id, slug, version`,
        [
          input.slug,
          input.contentKind,
          input.dispatchNumber ?? null,
          input.categoryId,
          input.primaryAuthorId,
          input.tagLabel,
          input.visualMode,
          input.title,
          input.shortTitle,
          JSON.stringify(input.coverLines),
          input.coverAccentLine ?? null,
          input.subtitle,
          input.excerpt,
          JSON.stringify(input.bodyBlocks),
          input.bodyMarkdown,
          JSON.stringify(headings),
          JSON.stringify(input.stats),
          JSON.stringify(input.sources),
          input.heroMediaId ?? null,
          input.illustrationMediaId ?? null,
          input.insetMediaId ?? null,
          input.insetMeta ? JSON.stringify(input.insetMeta) : null,
          readTime,
          input.featured,
          input.sensitivityNote ?? null,
          input.asOfNote ?? null,
          input.seoTitle ?? null,
          input.seoDescription ?? null,
          input.ogMediaId ?? null,
          input.canonicalUrl ?? null,
          input.noindex,
          input.searchKeywords,
          admin.userId,
        ]
      );

      const row = insertRes.rows[0];
      if (input.tagIds?.length) {
        for (const tagId of input.tagIds) {
          await client.query(
            `INSERT INTO content_tags (content_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [row.id, tagId]
          );
        }
      }

      await recordRevision(client, {
        contentId: row.id,
        versionNumber: 1,
        statusAtSave: 'draft',
        title: input.title,
        bodyBlocks: input.bodyBlocks as EditorialBlock[],
        bodyMarkdown: input.bodyMarkdown,
        metaSnapshot: { slug: input.slug, categoryId: input.categoryId, coverLines: input.coverLines },
        changeSummary: input.changeSummary,
        actorId: admin.userId,
      });

      return row;
    });

    await logAuditEvent({
      actorId: admin.userId,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'content.create_draft',
      entityType: 'content',
      entityId: created.id,
      details: { slug: created.slug },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({ data: created });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/content/:id', async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid content ID.' } });
    return;
  }
  try {
    const result = await query(`SELECT * FROM content_items WHERE id = $1 LIMIT 1`, [idParsed.data]);
    const item = result.rows[0];
    if (!item) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content item not found.' } });
      return;
    }
    if (req.admin!.role === 'author' && item.created_by !== req.admin!.userId) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You can only view your own drafts.' } });
      return;
    }
    res.json({ data: item });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.patch('/content/:id', async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = updateContentSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid update payload.' } });
    return;
  }
  const id = idParsed.data;
  const input = bodyParsed.data;
  const admin = req.admin!;

  try {
    const updated = await withTransaction(async (client) => {
      const existingRes = await client.query(`SELECT * FROM content_items WHERE id = $1 FOR UPDATE`, [id]);
      const existing = existingRes.rows[0];
      if (!existing) return { notFound: true as const };

      if (admin.role === 'author' && existing.created_by !== admin.userId) {
        return { forbidden: true as const };
      }
      if (admin.role === 'author' && ['published', 'updated', 'scheduled'].includes(existing.status)) {
        return { forbidden: true as const };
      }
      if (Number(existing.version) !== input.expectedVersion) {
        return { conflict: true as const };
      }

      const nextBlocks = (input.bodyBlocks ?? existing.body_blocks) as EditorialBlock[];
      const nextMarkdown = input.bodyMarkdown ?? existing.body_markdown;
      const nextHeadings = extractHeadingsFromBlocks(nextBlocks);
      const nextVersion = Number(existing.version) + 1;
      const nextStatus: ContentStatus =
        existing.status === 'published' ? 'updated' : existing.status;

      const updRes = await client.query<{ id: string; slug: string; version: number; status: ContentStatus }>(
        `UPDATE content_items
         SET slug = $2,
             content_kind = $3,
             dispatch_number = $4,
             category_id = $5,
             primary_author_id = $6,
             tag_label = $7,
             visual_mode = $8,
             title = $9,
             short_title = $10,
             cover_lines = $11::jsonb,
             cover_accent_line = $12,
             subtitle = $13,
             excerpt = $14,
             body_blocks = $15::jsonb,
             body_markdown = $16,
             body_headings = $17::jsonb,
             stats = $18::jsonb,
             sources = $19::jsonb,
             read_time_minutes = $20,
             featured = $21,
             sensitivity_note = $22,
             as_of_note = $23,
             seo_title = $24,
             seo_description = $25,
             canonical_url = $26,
             noindex = $27,
             search_keywords = $28,
             status = $29,
             version = $30,
             updated_by = $31
         WHERE id = $1
         RETURNING id, slug, version, status`,
        [
          id,
          input.slug ?? existing.slug,
          input.contentKind ?? existing.content_kind,
          input.dispatchNumber !== undefined ? input.dispatchNumber : existing.dispatch_number,
          input.categoryId ?? existing.category_id,
          input.primaryAuthorId ?? existing.primary_author_id,
          input.tagLabel ?? existing.tag_label,
          input.visualMode ?? existing.visual_mode,
          input.title ?? existing.title,
          input.shortTitle ?? existing.short_title,
          JSON.stringify(input.coverLines ?? existing.cover_lines),
          input.coverAccentLine !== undefined ? input.coverAccentLine : existing.cover_accent_line,
          input.subtitle ?? existing.subtitle,
          input.excerpt ?? existing.excerpt,
          JSON.stringify(nextBlocks),
          nextMarkdown,
          JSON.stringify(nextHeadings),
          JSON.stringify(input.stats ?? existing.stats),
          JSON.stringify(input.sources ?? existing.sources),
          input.readTimeMinutes ?? estimateReadTimeMinutes(nextBlocks, nextMarkdown),
          input.featured ?? existing.featured,
          input.sensitivityNote !== undefined ? input.sensitivityNote : existing.sensitivity_note,
          input.asOfNote !== undefined ? input.asOfNote : existing.as_of_note,
          input.seoTitle !== undefined ? input.seoTitle : existing.seo_title,
          input.seoDescription !== undefined ? input.seoDescription : existing.seo_description,
          input.canonicalUrl !== undefined ? input.canonicalUrl : existing.canonical_url,
          input.noindex ?? existing.noindex,
          input.searchKeywords ?? existing.search_keywords,
          nextStatus,
          nextVersion,
          admin.userId,
        ]
      );

      const saved = updRes.rows[0];

      await recordRevision(client, {
        contentId: id,
        versionNumber: nextVersion,
        statusAtSave: nextStatus,
        title: input.title ?? existing.title,
        bodyBlocks: nextBlocks,
        bodyMarkdown: nextMarkdown,
        metaSnapshot: { slug: saved.slug, status: nextStatus },
        changeSummary: input.changeSummary,
        actorId: admin.userId,
      });

      if (nextStatus === 'published' || nextStatus === 'updated') {
        await client.query(
          `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
           VALUES ('content', $1, $2, 'upsert', $3)`,
          [id, saved.slug, nextVersion]
        );
      }

      return { saved };
    });

    if ('notFound' in updated) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content item not found.' } });
      return;
    }
    if ('forbidden' in updated) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You do not have permission to edit this item.' } });
      return;
    }
    if ('conflict' in updated) {
      res.status(409).json({ error: { code: 'VERSION_CONFLICT', message: 'This item was modified by another editor. Reload and retry.' } });
      return;
    }

    await logAuditEvent({
      actorId: admin.userId,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'content.update',
      entityType: 'content',
      entityId: id,
      details: { version: updated.saved.version, status: updated.saved.status },
      ipAddress: req.ip ?? null,
    });

    res.json({ data: updated.saved });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// Lifecycle: Draft -> Review
adminApiRouter.post('/content/:id/submit-review', async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = versionActionSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid request.' } });
    return;
  }
  try {
    const r = await query(
      `UPDATE content_items
       SET status = 'review', version = version + 1, updated_by = $3
       WHERE id = $1 AND version = $2 AND status = 'draft'
       RETURNING id, slug, status, version`,
      [idParsed.data, bodyParsed.data.expectedVersion, req.admin!.userId]
    );
    if (!r.rows[0]) {
      res.status(409).json({ error: { code: 'INVALID_TRANSITION', message: 'Item must be a draft at the expected version.' } });
      return;
    }
    res.json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// Lifecycle: Schedule (editor / super_admin only)
adminApiRouter.post('/content/:id/schedule', requireRole('editor', 'super_admin'), async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = scheduleContentSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Valid future ISO timestamp required.' } });
    return;
  }
  try {
    const r = await query(
      `UPDATE content_items
       SET status = 'scheduled', scheduled_for = $3::timestamptz, version = version + 1, updated_by = $4
       WHERE id = $1 AND version = $2 AND status IN ('draft', 'review', 'scheduled')
       RETURNING id, slug, status, scheduled_for, version`,
      [idParsed.data, bodyParsed.data.expectedVersion, bodyParsed.data.scheduledFor, req.admin!.userId]
    );
    if (!r.rows[0]) {
      res.status(409).json({ error: { code: 'VERSION_CONFLICT', message: 'Could not schedule at the expected version.' } });
      return;
    }
    await logAuditEvent({
      actorId: req.admin!.userId,
      actorEmail: req.admin!.email,
      actorRole: req.admin!.role,
      action: 'content.schedule',
      entityType: 'content',
      entityId: idParsed.data,
      details: { scheduledFor: bodyParsed.data.scheduledFor },
      ipAddress: req.ip ?? null,
    });
    res.json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// Lifecycle: Publish immediately (editor / super_admin only)
adminApiRouter.post('/content/:id/publish', requireRole('editor', 'super_admin'), async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = versionActionSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid publish request.' } });
    return;
  }
  const id = idParsed.data;
  const admin = req.admin!;

  try {
    const result = await withTransaction(async (client) => {
      const existingRes = await client.query(`SELECT * FROM content_items WHERE id = $1 FOR UPDATE`, [id]);
      const existing = existingRes.rows[0];
      if (!existing) return { notFound: true as const };
      if (Number(existing.version) !== bodyParsed.data.expectedVersion) {
        return { conflict: true as const };
      }

      const nextVersion = Number(existing.version) + 1;
      const headings = extractHeadingsFromBlocks((existing.body_blocks ?? []) as EditorialBlock[]);
      const upd = await client.query(
        `UPDATE content_items
         SET status = 'published',
             body_headings = $2::jsonb,
             published_at = coalesce(published_at, now()),
             first_published_at = coalesce(first_published_at, now()),
             scheduled_for = NULL,
             archived_at = NULL,
             version = $3,
             updated_by = $4
         WHERE id = $1
         RETURNING id, slug, status, published_at, version`,
        [id, JSON.stringify(headings), nextVersion, admin.userId]
      );

      await recordRevision(client, {
        contentId: id,
        versionNumber: nextVersion,
        statusAtSave: 'published',
        title: existing.title,
        bodyBlocks: (existing.body_blocks ?? []) as EditorialBlock[],
        bodyMarkdown: existing.body_markdown ?? '',
        metaSnapshot: { publishedBy: admin.email },
        changeSummary: bodyParsed.data.note || 'Published live',
        actorId: admin.userId,
      });

      await client.query(
        `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
         VALUES ('content', $1, $2, 'upsert', $3)`,
        [id, existing.slug, nextVersion]
      );

      return { saved: upd.rows[0] };
    });

    if ('notFound' in result) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Content item not found.' } });
      return;
    }
    if ('conflict' in result) {
      res.status(409).json({ error: { code: 'VERSION_CONFLICT', message: 'Version mismatch. Reload before publishing.' } });
      return;
    }

    await logAuditEvent({
      actorId: admin.userId,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'content.publish',
      entityType: 'content',
      entityId: id,
      details: { slug: result.saved.slug, version: result.saved.version },
      ipAddress: req.ip ?? null,
    });

    res.json({ data: result.saved });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// Lifecycle: Archive (emits tombstone sync event for offline clients)
adminApiRouter.post('/content/:id/archive', requireRole('editor', 'super_admin'), async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = versionActionSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid archive request.' } });
    return;
  }
  const id = idParsed.data;
  const admin = req.admin!;

  try {
    const result = await withTransaction(async (client) => {
      const upd = await client.query<{ id: string; slug: string; status: ContentStatus; version: number }>(
        `UPDATE content_items
         SET status = 'archived', archived_at = now(), version = version + 1, updated_by = $3
         WHERE id = $1 AND version = $2
         RETURNING id, slug, status, version`,
        [id, bodyParsed.data.expectedVersion, admin.userId]
      );
      const row = upd.rows[0];
      if (!row) return null;

      await client.query(
        `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
         VALUES ('content', $1, $2, 'tombstone', $3)`,
        [row.id, row.slug, row.version]
      );
      return row;
    });

    if (!result) {
      res.status(409).json({ error: { code: 'VERSION_CONFLICT', message: 'Could not archive at the expected version.' } });
      return;
    }

    await logAuditEvent({
      actorId: admin.userId,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'content.archive',
      entityType: 'content',
      entityId: id,
      details: { slug: result.slug },
      ipAddress: req.ip ?? null,
    });

    res.json({ data: result });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// Signed 15-min preview token for unpublished items
adminApiRouter.post('/content/:id/preview-token', async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid content ID.' } });
    return;
  }
  const token = signPreviewToken(idParsed.data, 900);
  res.json({ data: { token, expiresInSeconds: 900 } });
});

// Revisions list & non-destructive forward restore
adminApiRouter.get('/content/:id/revisions', async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  if (!idParsed.success) {
    res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid content ID.' } });
    return;
  }
  try {
    const result = await query(
      `SELECT id, version_number, status_at_save, title, change_summary, created_by, created_at
       FROM content_revisions
       WHERE content_id = $1
       ORDER BY version_number DESC`,
      [idParsed.data]
    );
    res.json({ data: result.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/content/:id/revisions/:version/restore', requireRole('editor', 'super_admin'), async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const ver = Number(req.params.version);
  if (!idParsed.success || !Number.isInteger(ver) || ver < 1) {
    res.status(400).json({ error: { code: 'INVALID_PARAMS', message: 'Invalid content ID or version.' } });
    return;
  }
  const id = idParsed.data;
  const admin = req.admin!;

  try {
    const result = await withTransaction(async (client) => {
      const revRes = await client.query(
        `SELECT * FROM content_revisions WHERE content_id = $1 AND version_number = $2 LIMIT 1`,
        [id, ver]
      );
      const rev = revRes.rows[0];
      if (!rev) return null;

      const currRes = await client.query(`SELECT id, slug, version, status FROM content_items WHERE id = $1 FOR UPDATE`, [id]);
      const curr = currRes.rows[0];
      if (!curr) return null;

      const nextVersion = Number(curr.version) + 1;
      const headings = extractHeadingsFromBlocks((rev.body_blocks ?? []) as EditorialBlock[]);
      const upd = await client.query(
        `UPDATE content_items
         SET title = $2,
             body_blocks = $3::jsonb,
             body_markdown = $4,
             body_headings = $5::jsonb,
             version = $6,
             updated_by = $7
         WHERE id = $1
         RETURNING id, slug, status, version`,
        [id, rev.title, JSON.stringify(rev.body_blocks), rev.body_markdown, JSON.stringify(headings), nextVersion, admin.userId]
      );

      await recordRevision(client, {
        contentId: id,
        versionNumber: nextVersion,
        statusAtSave: curr.status as ContentStatus,
        title: rev.title,
        bodyBlocks: (rev.body_blocks ?? []) as EditorialBlock[],
        bodyMarkdown: rev.body_markdown,
        metaSnapshot: { restoredFromVersion: ver },
        changeSummary: `Restored content from version ${ver}`,
        actorId: admin.userId,
      });

      if (curr.status === 'published' || curr.status === 'updated') {
        await client.query(
          `INSERT INTO sync_events (entity_type, entity_id, slug, event_type, version)
           VALUES ('content', $1, $2, 'upsert', $3)`,
          [id, curr.slug, nextVersion]
        );
      }

      return upd.rows[0];
    });

    if (!result) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Revision not found.' } });
      return;
    }

    await logAuditEvent({
      actorId: admin.userId,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'revision.restore',
      entityType: 'content',
      entityId: id,
      details: { restoredFrom: ver, newVersion: result.version },
      ipAddress: req.ip ?? null,
    });

    res.json({ data: result });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// -----------------------------------------------------------------------------
// Categories, Tags, Authors
// -----------------------------------------------------------------------------
adminApiRouter.get('/categories', async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM categories ORDER BY sort_order ASC, label ASC`);
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/categories', requireRole('editor', 'super_admin'), async (req, res) => {
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid category payload.' } });
    return;
  }
  const c = parsed.data;
  try {
    const r = await query(
      `INSERT INTO categories (slug, label, short_label, description, accent_tone, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [c.slug, c.label, c.shortLabel, c.description, c.accentTone, c.sortOrder, c.isActive]
    );
    res.status(201).json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/tags', async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM tags ORDER BY label ASC`);
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/tags', requireRole('editor', 'super_admin'), async (req, res) => {
  const parsed = tagInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid tag payload.' } });
    return;
  }
  try {
    const r = await query(
      `INSERT INTO tags (slug, label) VALUES ($1, $2) RETURNING *`,
      [parsed.data.slug, parsed.data.label]
    );
    res.status(201).json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/authors', async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM authors ORDER BY name ASC`);
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/authors', requireRole('editor', 'super_admin'), async (req, res) => {
  const parsed = authorInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid author payload.' } });
    return;
  }
  const a = parsed.data;
  try {
    const r = await query(
      `INSERT INTO authors (slug, name, role_title, bio, avatar_media_id, is_default)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [a.slug, a.name, a.roleTitle, a.bio, a.avatarMediaId ?? null, a.isDefault]
    );
    res.status(201).json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// -----------------------------------------------------------------------------
// Media Library Metadata
// -----------------------------------------------------------------------------
adminApiRouter.get('/media', async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 200`);
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.patch('/media/:id', requireRole('editor', 'super_admin'), async (req, res) => {
  const idParsed = uuidParamSchema.safeParse(req.params.id);
  const bodyParsed = mediaMetaPatchSchema.safeParse(req.body);
  if (!idParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid media metadata.' } });
    return;
  }
  const m = bodyParsed.data;
  try {
    const r = await query(
      `UPDATE media_assets
       SET alt_text = coalesce($2, alt_text),
           caption = coalesce($3, caption),
           credit = coalesce($4, credit),
           bg_hex = CASE WHEN $5::boolean THEN $6 ELSE bg_hex END,
           treatment = coalesce($7, treatment),
           focal_point = coalesce($8, focal_point)
       WHERE id = $1
       RETURNING *`,
      [
        idParsed.data,
        m.altText ?? null,
        m.caption ?? null,
        m.credit ?? null,
        m.bgHex !== undefined,
        m.bgHex ?? null,
        m.treatment ?? null,
        m.focalPoint ?? null,
      ]
    );
    if (!r.rows[0]) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Media asset not found.' } });
      return;
    }
    res.json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// -----------------------------------------------------------------------------
// Publication Settings, Allowlist, Users & Audit Logs
// -----------------------------------------------------------------------------
adminApiRouter.get('/settings', requireRole('editor', 'super_admin'), async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM publication_settings WHERE id = 1`);
    res.json({ data: r.rows[0] ?? null });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.patch('/settings', requireRole('super_admin'), async (req, res) => {
  const parsed = publicationSettingsPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid settings payload.' } });
    return;
  }
  const s = parsed.data;
  try {
    const r = await query(
      `UPDATE publication_settings
       SET site_name = coalesce($1, site_name),
           tagline = coalesce($2, tagline),
           sub_tagline = coalesce($3, sub_tagline),
           copyright_line = coalesce($4, copyright_line),
           featured_content_id = CASE WHEN $5::boolean THEN $6 ELSE featured_content_id END,
           rss_enabled = coalesce($7, rss_enabled),
           public_cache_ttl_sec = coalesce($8, public_cache_ttl_sec),
           updated_by = $9
       WHERE id = 1
       RETURNING *`,
      [
        s.siteName ?? null,
        s.tagline ?? null,
        s.subTagline ?? null,
        s.copyrightLine ?? null,
        s.featuredContentId !== undefined,
        s.featuredContentId ?? null,
        s.rssEnabled ?? null,
        s.publicCacheTtlSec ?? null,
        req.admin!.userId,
      ]
    );
    res.json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/allowlist', requireRole('super_admin'), async (_req, res) => {
  try {
    const r = await query(`SELECT * FROM admin_allowlist ORDER BY email ASC`);
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.post('/allowlist', requireRole('super_admin'), async (req, res) => {
  const parsed = allowlistInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid allowlist entry.' } });
    return;
  }
  const e = parsed.data;
  try {
    const r = await query(
      `INSERT INTO admin_allowlist (email, granted_role, is_enabled, notes, added_by)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET
         granted_role = EXCLUDED.granted_role,
         is_enabled = EXCLUDED.is_enabled,
         notes = EXCLUDED.notes
       RETURNING *`,
      [e.email, e.grantedRole, e.isEnabled, e.notes, req.admin!.userId]
    );
    await logAuditEvent({
      actorId: req.admin!.userId,
      actorEmail: req.admin!.email,
      actorRole: req.admin!.role,
      action: 'allowlist.upsert',
      entityType: 'admin_allowlist',
      details: { email: e.email, grantedRole: e.grantedRole, isEnabled: e.isEnabled },
      ipAddress: req.ip ?? null,
    });
    res.status(201).json({ data: r.rows[0] });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/users', requireRole('super_admin'), async (_req, res) => {
  try {
    const r = await query(
      `SELECT id, email, display_name, role, is_active, mfa_enrolled, last_login_at, created_at
       FROM users
       ORDER BY created_at ASC`
    );
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

adminApiRouter.get('/audit-logs', requireRole('editor', 'super_admin'), async (_req, res) => {
  try {
    const r = await query(
      `SELECT id, actor_email, actor_role, action, entity_type, entity_id, details, created_at
       FROM audit_logs
       ORDER BY created_at DESC
       LIMIT 200`
    );
    res.json({ data: r.rows });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});
