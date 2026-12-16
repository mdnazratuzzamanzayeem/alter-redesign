import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config, isSupabaseAuthConfigured } from './config.ts';
import { query } from './db.ts';
import type { UserRole } from '../src/shared/contentTypes.ts';

export interface AuthenticatedAdmin {
  userId: string;
  authUid: string;
  email: string;
  displayName: string;
  role: UserRole;
  aal: 'aal1' | 'aal2' | 'unknown';
  mfaEnrolled: boolean;
  mfaVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

let serverSupabase: SupabaseClient | null = null;

function getServerSupabase(): SupabaseClient {
  if (!isSupabaseAuthConfigured()) {
    throw new Error('SUPABASE_AUTH_NOT_CONFIGURED');
  }
  if (!serverSupabase) {
    // Server-side only client using service role key (never exposed to frontend)
    serverSupabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return serverSupabase;
}

/**
 * Extracts the `aal` claim ONLY from a JWT that has already been verified
 * server-side via supabase.auth.getUser(token).
 */
function readAalFromVerifiedJwt(verifiedJwt: string): 'aal1' | 'aal2' | 'unknown' {
  try {
    const parts = verifiedJwt.split('.');
    if (parts.length !== 3) return 'unknown';
    const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
    const payload = JSON.parse(payloadJson) as { aal?: string };
    if (payload.aal === 'aal2') return 'aal2';
    if (payload.aal === 'aal1') return 'aal1';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

export async function logAuditEvent(params: {
  actorId?: string | null;
  actorEmail?: string | null;
  actorRole?: UserRole | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await query(
      `INSERT INTO audit_logs
         (actor_id, actor_email, actor_role, action, entity_type, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)`,
      [
        params.actorId ?? null,
        params.actorEmail ?? null,
        params.actorRole ?? null,
        params.action,
        params.entityType,
        params.entityId ?? null,
        JSON.stringify(params.details ?? {}),
        params.ipAddress ?? null,
      ]
    );
  } catch (err) {
    console.error('[audit] Failed to record audit log:', (err as Error)?.message || err);
  }
}

/**
 * Verifies Supabase JWT signature via Supabase Auth server, confirms Google SSO
 * email is explicitly allowlisted in admin_allowlist, and loads DB-backed role.
 * Fails closed whenever Auth or DB is unconfigured.
 */
export async function requireAdminAllowlisted(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isSupabaseAuthConfigured()) {
    res.status(503).json({
      error: {
        code: 'AUTH_NOT_CONFIGURED',
        message: 'Supabase authentication is not configured on this server.',
      },
    });
    return;
  }

  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Missing bearer access token.' },
    });
    return;
  }

  const token = header.slice(7).trim();
  if (!token) {
    res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Empty bearer access token.' },
    });
    return;
  }

  try {
    const sb = getServerSupabase();
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data?.user?.email) {
      res.status(401).json({
        error: { code: 'INVALID_TOKEN', message: 'Invalid or expired access token.' },
      });
      return;
    }

    const email = data.user.email.toLowerCase();
    const authUid = data.user.id;
    const provider = data.user.app_metadata?.provider;

    // Enforce Google SSO only (reject any unexpected auth provider)
    if (provider && provider !== 'google') {
      await logAuditEvent({
        actorEmail: email,
        action: 'auth.rejected_provider',
        entityType: 'auth',
        details: { provider },
        ipAddress: req.ip ?? null,
      });
      res.status(403).json({
        error: {
          code: 'PROVIDER_NOT_ALLOWED',
          message: 'Only Google SSO sign-in is permitted for Alter Studio.',
        },
      });
      return;
    }

    // 1. Check explicit allowlist in PostgreSQL
    const allowRes = await query<{ granted_role: UserRole; is_enabled: boolean }>(
      `SELECT granted_role, is_enabled
       FROM admin_allowlist
       WHERE email = $1`,
      [email]
    );

    const allowRow = allowRes.rows[0];
    if (!allowRow || !allowRow.is_enabled) {
      await logAuditEvent({
        actorEmail: email,
        action: 'auth.rejected_not_allowlisted',
        entityType: 'auth',
        ipAddress: req.ip ?? null,
      });
      res.status(403).json({
        error: {
          code: 'NOT_ALLOWLISTED',
          message: 'This Google account is not authorized for Alter Studio.',
        },
      });
      return;
    }

    const aal = readAalFromVerifiedJwt(token);
    const factors = data.user.factors ?? [];
    const mfaEnrolled = factors.some((f) => f.factor_type === 'totp' && f.status === 'verified');
    const displayName =
      (data.user.user_metadata?.full_name as string | undefined) ||
      (data.user.user_metadata?.name as string | undefined) ||
      email.split('@')[0];

    // 2. Atomic upsert into users table (keeps DB role authoritative)
    const userRes = await query<{ id: string; role: UserRole; is_active: boolean }>(
      `INSERT INTO users (auth_uid, email, display_name, role, is_active, mfa_enrolled, last_login_at)
       VALUES ($1, $2, $3, $4, TRUE, $5, now())
       ON CONFLICT (auth_uid) DO UPDATE SET
         email = EXCLUDED.email,
         display_name = EXCLUDED.display_name,
         mfa_enrolled = EXCLUDED.mfa_enrolled,
         last_login_at = now()
       RETURNING id, role, is_active`,
      [authUid, email, displayName, allowRow.granted_role, mfaEnrolled]
    );

    const userRow = userRes.rows[0];
    if (!userRow || !userRow.is_active) {
      res.status(403).json({
        error: { code: 'ACCOUNT_DISABLED', message: 'This administrator account is disabled.' },
      });
      return;
    }

    req.admin = {
      userId: userRow.id,
      authUid,
      email,
      displayName,
      role: userRow.role,
      aal,
      mfaEnrolled,
      mfaVerified: aal === 'aal2' && mfaEnrolled,
    };

    next();
  } catch (err) {
    console.error('[auth] Verification error:', (err as Error)?.message || err);
    res.status(500).json({
      error: { code: 'AUTH_ERROR', message: 'Unable to verify administrator session.' },
    });
  }
}

/**
 * Mandatory TOTP MFA guard — rejects aal1 or unverified sessions on ALL
 * administrative data and mutation routes.
 */
export function requireMfaAal2(req: Request, res: Response, next: NextFunction): void {
  if (!req.admin) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }
  if (!req.admin.mfaEnrolled || req.admin.aal !== 'aal2') {
    res.status(403).json({
      error: {
        code: 'MFA_REQUIRED',
        message: 'TOTP multi-factor verification (aal2) is required.',
      },
    });
    return;
  }
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
      return;
    }
    if (!allowedRoles.includes(req.admin.role)) {
      res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Insufficient role permissions for this operation.' },
      });
      return;
    }
    next();
  };
}

/**
 * Constant-time bearer secret check for scheduled publishing worker endpoint.
 */
export function requireCronSecret(req: Request, res: Response, next: NextFunction): void {
  if (!config.cronSecret) {
    res.status(503).json({
      error: { code: 'CRON_NOT_CONFIGURED', message: 'CRON_SECRET is not configured.' },
    });
    return;
  }
  const auth = req.headers.authorization || '';
  const provided = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const a = Buffer.from(provided);
  const b = Buffer.from(config.cronSecret);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid cron credential.' } });
    return;
  }
  next();
}

/**
 * Signed HMAC-SHA256 preview tokens (15 min expiry, scoped to one content UUID).
 */
export function signPreviewToken(contentId: string, ttlSeconds = 900): string {
  const payload = Buffer.from(
    JSON.stringify({ cid: contentId, exp: Math.floor(Date.now() / 1000) + ttlSeconds })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', config.previewJwtSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyPreviewToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto
      .createHmac('sha256', config.previewJwtSecret)
      .update(payload)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      cid?: string;
      exp?: number;
    };
    if (!decoded.cid || !decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded.cid;
  } catch {
    return null;
  }
}
