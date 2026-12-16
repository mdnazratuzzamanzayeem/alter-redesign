import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const safeUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/')) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must use http(s) or a relative path.' }
  );

export const userRoleSchema = z.enum(['super_admin', 'editor', 'author']);
export const contentKindSchema = z.enum(['article', 'essay', 'criticism']);
export const contentStatusSchema = z.enum([
  'draft',
  'review',
  'scheduled',
  'published',
  'updated',
  'archived',
]);
export const visualModeSchema = z.enum(['photo', 'illustration', 'monochrome']);
export const accentToneSchema = z.enum(['verdigris', 'rust', 'amber', 'indigo', 'ink']);
export const photoTreatmentSchema = z.enum(['none', 'mono', 'indigo-duotone']);

export const slugParamSchema = z.string().trim().min(1).max(180).regex(slugRegex);
export const uuidParamSchema = z.string().uuid();

export const publicContentListQuerySchema = z.object({
  kind: contentKindSchema.optional(),
  category: slugParamSchema.optional(),
  tag: slugParamSchema.optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  cursor: z.string().max(128).optional(),
});

export const publicSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(160),
  category: slugParamSchema.optional(),
  kind: contentKindSchema.optional(),
  limit: z.coerce.number().int().min(1).max(30).default(12),
});

export const publicSyncQuerySchema = z.object({
  since_seq: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const contentStatSchema = z.object({
  value: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(80),
  detail: z.string().trim().max(240).default(''),
  barPct: z.number().min(0).max(100),
  tone: accentToneSchema,
});

export const contentSourceSchema = z.object({
  label: z.string().trim().min(1).max(200),
  note: z.string().trim().max(400).optional(),
});

export const editorialBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), id: z.string().min(1).max(80), text: z.string() }),
  z.object({
    type: z.literal('heading'),
    id: z.string().min(1).max(80),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().min(1).max(300),
    anchor: z.string().min(1).max(120),
  }),
  z.object({
    type: z.literal('quote'),
    id: z.string().min(1).max(80),
    text: z.string().min(1),
    attribution: z.string().max(240).optional(),
  }),
  z.object({
    type: z.literal('list'),
    id: z.string().min(1).max(80),
    style: z.enum(['bullet', 'ordered']),
    items: z.array(z.string()).min(1).max(200),
  }),
  z.object({
    type: z.literal('table'),
    id: z.string().min(1).max(80),
    headers: z.array(z.string()).min(1).max(20),
    rows: z.array(z.array(z.string())).min(1).max(200),
    highlightColumn: z.number().int().min(0).max(20).optional(),
    caption: z.string().max(400).optional(),
  }),
  z.object({
    type: z.literal('image'),
    id: z.string().min(1).max(80),
    mediaId: z.string().uuid(),
    caption: z.string().max(400).optional(),
    credit: z.string().max(240).optional(),
    treatment: photoTreatmentSchema.optional(),
    frame: z.enum(['rect', 'arch']).optional(),
  }),
  z.object({
    type: z.literal('illustration'),
    id: z.string().min(1).max(80),
    mediaId: z.string().uuid(),
    bgHex: z.string().regex(hexColorRegex),
    caption: z.string().max(400).optional(),
    credit: z.string().max(240).optional(),
  }),
  z.object({
    type: z.literal('chart'),
    id: z.string().min(1).max(80),
    chartType: z.enum(['sparkline', 'bar', 'comparison']),
    title: z.string().min(1).max(200),
    sourceNote: z.string().max(300).optional(),
    accent: z.enum(['verdigris', 'rust', 'amber', 'indigo']),
    series: z
      .array(
        z.object({
          label: z.string().max(80),
          value: z.number().finite(),
          displayValue: z.string().max(40).optional(),
        })
      )
      .min(1)
      .max(100),
  }),
  z.object({
    type: z.literal('callout'),
    id: z.string().min(1).max(80),
    tone: z.enum(['note', 'warning', 'source']),
    text: z.string().min(1),
  }),
]);

export const createContentSchema = z.object({
  slug: slugParamSchema,
  contentKind: contentKindSchema.default('essay'),
  dispatchNumber: z.string().trim().max(16).nullable().optional(),
  categoryId: z.string().uuid(),
  primaryAuthorId: z.string().uuid(),
  tagLabel: z.string().trim().max(80).default(''),
  visualMode: visualModeSchema.default('photo'),
  title: z.string().trim().min(1).max(300),
  shortTitle: z.string().trim().min(1).max(160),
  coverLines: z.array(z.string().trim().max(80)).max(3).default([]),
  coverAccentLine: z.string().trim().max(80).nullable().optional(),
  subtitle: z.string().trim().max(500).default(''),
  excerpt: z.string().trim().max(800).default(''),
  bodyBlocks: z.array(editorialBlockSchema).default([]),
  bodyMarkdown: z.string().default(''),
  stats: z.array(contentStatSchema).max(6).default([]),
  sources: z.array(contentSourceSchema).max(40).default([]),
  heroMediaId: z.string().uuid().nullable().optional(),
  illustrationMediaId: z.string().uuid().nullable().optional(),
  insetMediaId: z.string().uuid().nullable().optional(),
  insetMeta: z
    .object({
      statValue: z.string().max(40),
      statLabel: z.string().max(120),
      statDetail: z.string().max(300),
      sparklinePoints: z.array(z.number().finite()).max(60),
    })
    .nullable()
    .optional(),
  readTimeMinutes: z.number().int().min(1).max(240).default(5),
  featured: z.boolean().default(false),
  sensitivityNote: z.string().trim().max(500).nullable().optional(),
  asOfNote: z.string().trim().max(200).nullable().optional(),
  seoTitle: z.string().trim().max(120).nullable().optional(),
  seoDescription: z.string().trim().max(300).nullable().optional(),
  ogMediaId: z.string().uuid().nullable().optional(),
  canonicalUrl: safeUrlSchema.nullable().optional(),
  noindex: z.boolean().default(false),
  searchKeywords: z.string().trim().max(1000).default(''),
  tagIds: z.array(z.string().uuid()).max(20).optional(),
  changeSummary: z.string().trim().max(300).default('Initial draft'),
});

export const updateContentSchema = createContentSchema.partial().extend({
  expectedVersion: z.number().int().min(1),
  changeSummary: z.string().trim().max(300).default('Updated content'),
});

export const scheduleContentSchema = z.object({
  scheduledFor: z.string().datetime({ offset: true }),
  expectedVersion: z.number().int().min(1),
});

export const versionActionSchema = z.object({
  expectedVersion: z.number().int().min(1),
  note: z.string().trim().max(300).optional(),
});

export const categoryInputSchema = z.object({
  slug: slugParamSchema,
  label: z.string().trim().min(1).max(80),
  shortLabel: z.string().trim().min(1).max(40),
  description: z.string().trim().max(400).default(''),
  accentTone: accentToneSchema.default('verdigris'),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const tagInputSchema = z.object({
  slug: slugParamSchema,
  label: z.string().trim().min(1).max(60),
});

export const authorInputSchema = z.object({
  slug: slugParamSchema,
  name: z.string().trim().min(1).max(120),
  roleTitle: z.string().trim().max(120).default(''),
  bio: z.string().trim().max(1200).default(''),
  avatarMediaId: z.string().uuid().nullable().optional(),
  isDefault: z.boolean().default(false),
});

export const allowlistInputSchema = z.object({
  email: z.string().trim().email().max(254).transform((e) => e.toLowerCase()),
  grantedRole: userRoleSchema,
  isEnabled: z.boolean().default(true),
  notes: z.string().trim().max(300).default(''),
});

export const mediaMetaPatchSchema = z.object({
  altText: z.string().trim().max(400).optional(),
  caption: z.string().trim().max(400).optional(),
  credit: z.string().trim().max(240).optional(),
  bgHex: z.string().regex(hexColorRegex).nullable().optional(),
  treatment: photoTreatmentSchema.optional(),
  focalPoint: z.string().trim().max(40).optional(),
});

export const publicationSettingsPatchSchema = z.object({
  siteName: z.string().trim().min(1).max(80).optional(),
  tagline: z.string().trim().max(300).optional(),
  subTagline: z.string().trim().max(300).optional(),
  copyrightLine: z.string().trim().max(160).optional(),
  featuredContentId: z.string().uuid().nullable().optional(),
  rssEnabled: z.boolean().optional(),
  publicCacheTtlSec: z.number().int().min(0).max(86400).optional(),
});
