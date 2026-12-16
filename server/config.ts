import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const parseBool = (val: string | undefined, fallback: boolean): boolean => {
  if (val === undefined || val === '') return fallback;
  return val.toLowerCase() === 'true' || val === '1';
};

// In-memory ephemeral secret fallback strictly for dev when PREVIEW_JWT_SECRET is unset
const ephemeralPreviewSecret = crypto.randomBytes(32).toString('hex');

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 3000,

  publicOrigin: (process.env.PUBLIC_ORIGIN || 'http://localhost:3000').replace(/\/+$/, ''),
  studioOrigin: (process.env.STUDIO_ORIGIN || 'http://localhost:3001').replace(/\/+$/, ''),

  supabaseUrl: (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, ''),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),

  db: {
    host: (process.env.SUPABASE_DB_HOST || '').trim(),
    port: Number(process.env.SUPABASE_DB_PORT) || 6543,
    user: (process.env.SUPABASE_DB_USER || '').trim(),
    password: process.env.SUPABASE_DB_PASSWORD || '',
    database: (process.env.SUPABASE_DB_NAME || 'postgres').trim(),
    ssl: parseBool(process.env.SUPABASE_DB_SSL, true),
    disablePrepared: parseBool(process.env.SUPABASE_DB_DISABLE_PREPARED, true),
  },

  previewJwtSecret: (process.env.PREVIEW_JWT_SECRET || '').trim() || ephemeralPreviewSecret,
  hasConfiguredPreviewSecret: Boolean((process.env.PREVIEW_JWT_SECRET || '').trim()),
  cronSecret: (process.env.CRON_SECRET || '').trim(),
};

export function isDatabaseConfigured(): boolean {
  return Boolean(config.db.host && config.db.user && config.db.password && config.db.database);
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);
}

export function getAllowedCorsOrigins(): string[] {
  const origins = new Set<string>([config.publicOrigin, config.studioOrigin]);
  return Array.from(origins).filter(Boolean);
}
