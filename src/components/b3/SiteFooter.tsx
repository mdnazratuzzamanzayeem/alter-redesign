import React from 'react';
import { AlterWordmark } from './AlterWordmark';
import { SITE_META } from '../../data/essays';

interface SiteFooterProps {
  onNavigate: (path: string) => void;
}

/**
 * 3-column B3 Editorial Colophon Footer anchored by a crisp 1px strong rule.
 */
export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer
      className="w-full border-t mt-20 md:mt-28 pb-20 md:pb-0 no-print"
      style={{
        borderColor: 'var(--border-strong)',
        backgroundColor: 'var(--bg-canvas)',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Column 1: Brand & Mission */}
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="inline-flex items-center text-[var(--ink-primary)] no-underline"
            >
              <AlterWordmark size="md" />
            </a>
            <p className="mt-4 max-w-[380px] text-[14px] leading-[1.65] text-[var(--ink-muted)]">
              {SITE_META.tagline} {SITE_META.subTagline}
            </p>
            <div className="mt-5 flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-verdigris)' }} />
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-rust)' }} />
              <span className="w-2 h-2" style={{ backgroundColor: 'var(--accent-amber)' }} />
              <span className="ml-1">Dhaka · South Asia</span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="md:col-span-3">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] mb-4">
              Sections
            </div>
            <ul className="space-y-2.5 text-[14px]">
              {[
                { label: 'Journal Archive', path: '/journal' },
                { label: 'About Alter', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => handleLink(e, link.path)}
                    className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Legal & Desk */}
          <div className="md:col-span-4">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] mb-4">
              Colophon & Legal
            </div>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy')}
                  className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLink(e, '/terms')}
                  className="b3-link-underline text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  Terms of Use
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="mt-12 pt-6 border-t flex items-center font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <span>{SITE_META.copyright}</span>
        </div>
      </div>
    </footer>
  );
};
