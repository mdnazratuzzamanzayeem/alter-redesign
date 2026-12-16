import crypto from 'crypto';
import { Router, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { verifyPreviewToken } from '../auth.ts';
import {
  getContentByIdForPreview,
  getLatestSyncSeq,
  getPublicationSettings,
  getPublicContentBySlug,
  getPublicMediaById,
  getRelatedPublicContent,
  getSyncFeed,
  handleRepositoryError,
  listPublicCategories,
  listPublicContent,
  listPublicTags,
  searchPublicContent,
} from '../repositories/contentRepository.ts';
import {
  publicContentListQuerySchema,
  publicSearchQuerySchema,
  publicSyncQuerySchema,
  slugParamSchema,
  uuidParamSchema,
} from '../validation.ts';

export const publicApiRouter = Router();

const searchLimiter = rateLimit({
  windowMs: 60_000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many search requests. Try again shortly.' } },
});

const syncLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many sync requests. Try again shortly.' } },
});

function sendWithEtag(req: Request, res: Response, payload: unknown, cacheControl: string): void {
  const json = JSON.stringify(payload);
  const etag = `"${crypto.createHash('sha1').update(json).digest('hex')}"`;
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', etag);
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }
  res.type('application/json').send(json);
}

// GET /api/v1/meta — Settings, categories, latest sync cursor
publicApiRouter.get('/meta', async (req, res) => {
  try {
    const [settings, categories, latestSeq] = await Promise.all([
      getPublicationSettings(),
      listPublicCategories(),
      getLatestSyncSeq(),
    ]);
    sendWithEtag(
      req,
      res,
      { data: { settings, categories, latestSeq } },
      'public, s-maxage=300, stale-while-revalidate=600'
    );
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/featured — Lead hero dispatch + 3 non-duplicate recent items
publicApiRouter.get('/featured', async (req, res) => {
  try {
    const { items } = await listPublicContent({ limit: 4 });
    const lead = items.find((i) => i.featured) ?? items[0] ?? null;
    const secondary = lead ? items.filter((i) => i.id !== lead.id).slice(0, 3) : [];
    sendWithEtag(
      req,
      res,
      { data: { lead, secondary } },
      'public, s-maxage=120, stale-while-revalidate=300'
    );
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/content — Paginated published feed (supports kind/category/tag/featured/cursor)
publicApiRouter.get('/content', async (req, res) => {
  const parsed = publicContentListQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Invalid query parameters.', details: parsed.error.flatten() } });
    return;
  }
  try {
    const result = await listPublicContent(parsed.data);
    sendWithEtag(
      req,
      res,
      { data: result.items, meta: { nextCursor: result.nextCursor } },
      'public, s-maxage=120, stale-while-revalidate=300'
    );
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/content/:slug — Full article payload + related items
publicApiRouter.get('/content/:slug', async (req, res) => {
  const parsed = slugParamSchema.safeParse(req.params.slug);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_SLUG', message: 'Invalid content slug.' } });
    return;
  }
  try {
    const item = await getPublicContentBySlug(parsed.data);
    if (!item) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Published dispatch not found.' } });
      return;
    }
    const related = await getRelatedPublicContent(parsed.data, 3);
    sendWithEtag(
      req,
      res,
      { data: { item, related } },
      'public, s-maxage=300, stale-while-revalidate=600'
    );
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/content/:slug/related
publicApiRouter.get('/content/:slug/related', async (req, res) => {
  const parsed = slugParamSchema.safeParse(req.params.slug);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_SLUG', message: 'Invalid content slug.' } });
    return;
  }
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 3));
  try {
    const related = await getRelatedPublicContent(parsed.data, limit);
    sendWithEtag(req, res, { data: related }, 'public, s-maxage=300, stale-while-revalidate=600');
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/categories
publicApiRouter.get('/categories', async (req, res) => {
  try {
    const categories = await listPublicCategories();
    sendWithEtag(req, res, { data: categories }, 'public, s-maxage=600, stale-while-revalidate=1200');
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/tags
publicApiRouter.get('/tags', async (req, res) => {
  try {
    const tags = await listPublicTags();
    sendWithEtag(req, res, { data: tags }, 'public, s-maxage=600, stale-while-revalidate=1200');
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/search?q=...
publicApiRouter.get('/search', searchLimiter, async (req, res) => {
  const parsed = publicSearchQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Search query is required.', details: parsed.error.flatten() } });
    return;
  }
  try {
    const results = await searchPublicContent(parsed.data);
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    res.json({ data: results, meta: { query: parsed.data.q, count: results.length } });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/media/:id (public-media only)
publicApiRouter.get('/media/:id', async (req, res) => {
  const parsed = uuidParamSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid media ID.' } });
    return;
  }
  try {
    const asset = await getPublicMediaById(parsed.data);
    if (!asset) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Public media asset not found.' } });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=3600, immutable');
    res.json({ data: asset });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/sync?since_seq=N — Delta sync feed for Web, Android, iOS, Windows, macOS
publicApiRouter.get('/sync', syncLimiter, async (req, res) => {
  const parsed = publicSyncQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Invalid sync cursor.' } });
    return;
  }
  try {
    const feed = await getSyncFeed(parsed.data.since_seq, parsed.data.limit);
    res.setHeader('Cache-Control', 'public, max-age=15');
    res.json({ data: feed });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});

// GET /api/v1/preview?token=... — Signed short-lived unpublished preview
publicApiRouter.get('/preview', async (req, res) => {
  const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
  const contentId = token ? verifyPreviewToken(token) : null;
  if (!contentId) {
    res.status(401).json({ error: { code: 'INVALID_PREVIEW_TOKEN', message: 'Preview link is invalid or expired.' } });
    return;
  }
  try {
    const item = await getContentByIdForPreview(contentId);
    if (!item) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Preview item not found.' } });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.json({ data: item });
  } catch (err) {
    handleRepositoryError(res, err);
  }
});
