import React, { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  FileText,
  FolderOpen,
  History,
  Image as ImageIcon,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import {
  apiBaseUrl,
  getStudioSupabase,
  isStudioAuthConfigured,
} from './studioSupabase';
import type { UserRole } from '../src/shared/contentTypes';

interface AuthMePayload {
  allowlisted: boolean;
  email: string;
  role: UserRole;
  aal: string;
  mfaEnrolled: boolean;
  mfaVerified: boolean;
}

interface OverviewStats {
  byStatus: Record<string, number>;
  byKind: Record<string, number>;
  scheduledCount: number;
  mediaCount: number;
}

type StudioStage =
  | 'unconfigured'
  | 'loading'
  | 'signed_out'
  | 'unauthorized'
  | 'mfa_enroll'
  | 'mfa_verify'
  | 'ready';

export const StudioApp: React.FC = () => {
  const [stage, setStage] = useState<StudioStage>(
    isStudioAuthConfigured ? 'loading' : 'unconfigured'
  );
  const [session, setSession] = useState<Session | null>(null);
  const [authInfo, setAuthInfo] = useState<AuthMePayload | null>(null);
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // TOTP MFA state
  const [enrollFactorId, setEnrollFactorId] = useState<string>('');
  const [enrollQrSvg, setEnrollQrSvg] = useState<string>('');
  const [enrollSecret, setEnrollSecret] = useState<string>('');
  const [verifyFactorId, setVerifyFactorId] = useState<string>('');
  const [totpCode, setTotpCode] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async (accessToken: string) => {
    const res = await fetch(`${apiBaseUrl}/api/admin/v1/overview`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return;
    const body = await res.json();
    setOverview(body.data ?? null);
  }, []);

  const verifyWithServer = useCallback(
    async (activeSession: Session | null) => {
      const sb = getStudioSupabase();
      if (!sb || !activeSession) {
        setSession(null);
        setAuthInfo(null);
        setStage(isStudioAuthConfigured ? 'signed_out' : 'unconfigured');
        return;
      }

      setSession(activeSession);
      setErrorMsg('');

      try {
        const res = await fetch(`${apiBaseUrl}/api/admin/v1/auth/me`, {
          headers: { Authorization: `Bearer ${activeSession.access_token}` },
        });
        const body = await res.json().catch(() => ({}));

        if (res.status === 403 || !res.ok) {
          setErrorMsg(body?.error?.message || 'This Google account is not authorized for Alter Studio.');
          await sb.auth.signOut();
          setSession(null);
          setAuthInfo(null);
          setStage('unauthorized');
          return;
        }

        const me = body.data as AuthMePayload;
        setAuthInfo(me);

        if (!me.mfaVerified) {
          const factorsRes = await sb.auth.mfa.listFactors();
          const verifiedTotp = factorsRes.data?.totp?.find((f) => f.status === 'verified');
          if (verifiedTotp) {
            setVerifyFactorId(verifiedTotp.id);
            setStage('mfa_verify');
          } else {
            setStage('mfa_enroll');
          }
          return;
        }

        setStage('ready');
        await loadOverview(activeSession.access_token);
      } catch {
        setErrorMsg('Unable to reach the Alter API server.');
        setStage('signed_out');
      }
    },
    [loadOverview]
  );

  useEffect(() => {
    const sb = getStudioSupabase();
    if (!sb) return;

    sb.auth.getSession().then(({ data }) => {
      verifyWithServer(data.session);
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) {
        verifyWithServer(nextSession);
      } else {
        setSession(null);
        setAuthInfo(null);
        setStage('signed_out');
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [verifyWithServer]);

  const handleGoogleSignIn = async () => {
    const sb = getStudioSupabase();
    if (!sb) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const { error } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (error) setErrorMsg(error.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStartEnroll = async () => {
    const sb = getStudioSupabase();
    if (!sb) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const { data, error } = await sb.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Alter Studio Authenticator',
      });
      if (error || !data) {
        setErrorMsg(error?.message || 'Could not start TOTP enrollment.');
        return;
      }
      setEnrollFactorId(data.id);
      setEnrollQrSvg(data.totp.qr_code);
      setEnrollSecret(data.totp.secret);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmTotp = async (factorId: string) => {
    const sb = getStudioSupabase();
    if (!sb || totpCode.trim().length !== 6) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const { error } = await sb.auth.mfa.challengeAndVerify({
        factorId,
        code: totpCode.trim(),
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setTotpCode('');
      const { data } = await sb.auth.getSession();
      await verifyWithServer(data.session);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const sb = getStudioSupabase();
    if (sb) await sb.auth.signOut();
    setSession(null);
    setAuthInfo(null);
    setOverview(null);
    setStage(isStudioAuthConfigured ? 'signed_out' : 'unconfigured');
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-body)' }}
    >
      {/* Top Studio Bar */}
      <header
        className="h-14 border-b px-6 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="font-cover font-bold uppercase tracking-[0.06em] text-[20px] text-[var(--ink-primary)]">
            Alter Studio
          </span>
          <span
            className="font-mono-meta text-[10px] uppercase tracking-[0.08em] px-2 py-0.5 border"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--accent-verdigris)',
            }}
          >
            Private CMS
          </span>
        </div>

        {session && (
          <div className="flex items-center gap-4">
            <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] hidden sm:inline">
              {authInfo?.email} · {authInfo?.role} · {authInfo?.aal}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 h-8 border font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        {stage === 'unconfigured' && (
          <section
            className="max-w-lg w-full border p-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-rust)]">
              Phase 1 Shell Ready
            </div>
            <h1 className="mt-2 font-display text-[26px] font-semibold text-[var(--ink-primary)]">
              Connect Supabase Auth to Unlock Alter Studio
            </h1>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-body)]">
              This independent admin bundle is isolated from the public site and contains zero
              service-role keys or database credentials. Configure{' '}
              <code className="font-mono-meta text-[12px]">VITE_SUPABASE_URL</code>,{' '}
              <code className="font-mono-meta text-[12px]">VITE_SUPABASE_ANON_KEY</code>, and{' '}
              <code className="font-mono-meta text-[12px]">VITE_API_BASE_URL</code> for Google SSO
              + mandatory TOTP MFA sign-in.
            </p>
          </section>
        )}

        {stage === 'loading' && (
          <div className="font-mono-meta text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Verifying administrator session…
          </div>
        )}

        {(stage === 'signed_out' || stage === 'unauthorized') && (
          <section
            className="max-w-md w-full border p-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <Lock className="w-5 h-5 text-[var(--accent-verdigris)]" />
            <h1 className="mt-4 font-display text-[26px] font-semibold text-[var(--ink-primary)]">
              Administrator Sign-In
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-muted)]">
              Access is restricted to allowlisted Google accounts verified with TOTP multi-factor
              authentication. Email/password sign-in is disabled.
            </p>

            {errorMsg && (
              <div
                className="mt-4 p-3 border text-[13px]"
                style={{
                  borderColor: 'var(--status-error)',
                  backgroundColor: 'var(--status-error-bg)',
                  color: 'var(--status-error)',
                }}
              >
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="mt-6 w-full h-11 px-4 font-mono-meta text-[12px] uppercase tracking-[0.08em] cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--bg-surface)',
              }}
            >
              {busy ? 'Redirecting…' : 'Continue with Google'}
            </button>
          </section>
        )}

        {stage === 'mfa_enroll' && (
          <section
            className="max-w-md w-full border p-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <ShieldCheck className="w-5 h-5 text-[var(--accent-verdigris)]" />
            <h1 className="mt-3 font-display text-[24px] font-semibold text-[var(--ink-primary)]">
              Mandatory TOTP Setup
            </h1>
            <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
              All Alter Studio administrators must enroll an authenticator app (1Password, Google
              Authenticator, or Authy) before accessing editorial tools.
            </p>

            {!enrollFactorId ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleStartEnroll}
                className="mt-6 w-full h-10 font-mono-meta text-[11px] uppercase tracking-[0.08em] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-verdigris)', color: 'var(--ink-on-verdigris)' }}
              >
                Generate Authenticator Key
              </button>
            ) : (
              <div className="mt-5 space-y-4">
                {enrollQrSvg && (
                  <div className="p-3 bg-white border inline-block" style={{ borderColor: 'var(--border-hairline)' }}>
                    <img src={enrollQrSvg} alt="Scan QR code in your authenticator app" className="w-44 h-44" />
                  </div>
                )}
                <div className="text-[12px]">
                  <div className="font-mono-meta uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Manual Setup Key
                  </div>
                  <code className="block mt-1 p-2 border font-mono-meta text-[12px] break-all" style={{ borderColor: 'var(--border-hairline)' }}>
                    {enrollSecret}
                  </code>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full h-10 px-3 border font-mono-meta tracking-[0.2em]"
                  style={{ borderColor: 'var(--border-input)', backgroundColor: 'var(--bg-canvas)' }}
                />
                <button
                  type="button"
                  disabled={busy || totpCode.length !== 6}
                  onClick={() => handleConfirmTotp(enrollFactorId)}
                  className="w-full h-10 font-mono-meta text-[11px] uppercase tracking-[0.08em] cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: 'var(--ink-primary)', color: 'var(--bg-surface)' }}
                >
                  Verify &amp; Enter Studio
                </button>
              </div>
            )}

            {errorMsg && (
              <p className="mt-4 text-[13px]" style={{ color: 'var(--status-error)' }}>
                {errorMsg}
              </p>
            )}
          </section>
        )}

        {stage === 'mfa_verify' && (
          <section
            className="max-w-md w-full border p-8"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <ShieldCheck className="w-5 h-5 text-[var(--accent-verdigris)]" />
            <h1 className="mt-3 font-display text-[24px] font-semibold text-[var(--ink-primary)]">
              Verify Authenticator Code
            </h1>
            <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
              Enter the 6-digit code from your authenticator app to elevate this session to{' '}
              <code className="font-mono-meta">aal2</code>.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="mt-5 w-full h-11 px-3 border font-mono-meta text-[18px] tracking-[0.3em] text-center"
              style={{ borderColor: 'var(--border-input)', backgroundColor: 'var(--bg-canvas)' }}
            />
            <button
              type="button"
              disabled={busy || totpCode.length !== 6}
              onClick={() => handleConfirmTotp(verifyFactorId)}
              className="mt-4 w-full h-10 font-mono-meta text-[11px] uppercase tracking-[0.08em] cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--ink-primary)', color: 'var(--bg-surface)' }}
            >
              Verify Session
            </button>
            {errorMsg && (
              <p className="mt-4 text-[13px]" style={{ color: 'var(--status-error)' }}>
                {errorMsg}
              </p>
            )}
          </section>
        )}

        {stage === 'ready' && (
          <section className="max-w-5xl w-full space-y-6">
            <div className="border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
                Verified Session · aal2
              </div>
              <h1 className="mt-1 font-display text-[32px] font-semibold text-[var(--ink-primary)]">
                Dashboard Overview
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Published', value: (overview?.byStatus.published ?? 0) + (overview?.byStatus.updated ?? 0), icon: FileText },
                { label: 'Drafts', value: overview?.byStatus.draft ?? 0, icon: FolderOpen },
                { label: 'Scheduled', value: overview?.scheduledCount ?? 0, icon: History },
                { label: 'Media Assets', value: overview?.mediaCount ?? 0, icon: ImageIcon },
              ].map((card) => (
                <div
                  key={card.label}
                  className="p-5 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <card.icon className="w-4 h-4 text-[var(--ink-muted)]" />
                  <div className="mt-3 font-cover font-bold text-[36px] leading-none text-[var(--ink-primary)] tabular-nums">
                    {card.value}
                  </div>
                  <div className="mt-1 font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {card.label}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="p-6 border flex items-center gap-3 text-[14px] text-[var(--ink-muted)]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>
                Phase 1 API and authentication gate are active. The Tiptap + Markdown editorial
                composer, media manager, and revision diff UI land in Phase 3.
              </span>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
