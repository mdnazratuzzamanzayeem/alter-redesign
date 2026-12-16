import React, { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AlterWordmark } from './AlterWordmark';

interface TopMastheadProps {
  currentPath: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { label: 'Journal', path: '/journal' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

/**
 * Opaque B3 Top Masthead (64px desktop / 56px mobile). Zero frosted glass blur, zero idle dimming.
 */
export const TopMasthead: React.FC<TopMastheadProps> = ({
  currentPath,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenSearch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change or Escape
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const isNavActive = (path: string) => {
    if (path === '/journal') {
      return (
        currentPath === '/journal' ||
        currentPath.startsWith('/topics/') ||
        currentPath.startsWith('/essays/')
      );
    }
    return currentPath === path;
  };

  return (
    <>
      <header
        className="sticky top-0 z-40 h-14 md:h-16 w-full border-b no-print"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label="Alter — Return to homepage"
            className="inline-flex items-center min-h-[44px] pr-2 text-[var(--ink-primary)] hover:text-[var(--accent-verdigris)] transition-colors no-underline"
          >
            <AlterWordmark size="md" />
          </a>

          {/* Primary Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => {
              const active = isNavActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center h-16 font-mono-meta text-[12px] uppercase tracking-[0.08em] no-underline transition-colors ${
                    active
                      ? 'text-[var(--ink-primary)] font-medium'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                      style={{ backgroundColor: 'var(--accent-verdigris)' }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search dispatches (shortcut slash)"
              title="Search (/)"
              className="inline-flex items-center justify-center gap-2 min-w-[44px] h-[44px] px-2 sm:px-3 border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span className="hidden lg:inline font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                /
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light Gallery Bone theme' : 'Switch to dark Darkroom Ink theme'}
              title={theme === 'dark' ? 'Gallery Bone (Light)' : 'Darkroom Ink (Dark)'}
              className="inline-flex items-center justify-center min-w-[44px] h-[44px] border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
              ) : (
                <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center min-w-[44px] h-[44px] border border-transparent hover:bg-[var(--bg-surface)] text-[var(--ink-primary)] cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Opaque Mobile Sheet */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex flex-col no-print"
          style={{ backgroundColor: 'var(--bg-canvas)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div
            className="h-14 px-4 flex items-center justify-between border-b"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <AlterWordmark size="md" className="text-[var(--ink-primary)]" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center min-w-[44px] h-[44px] text-[var(--ink-primary)] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          <nav className="flex-1 flex flex-col justify-center px-6 gap-2" aria-label="Mobile menu">
            {[{ label: 'Home', path: '/' }, ...NAV_LINKS].map((item, idx) => {
              const active = item.path === '/' ? currentPath === '/' : isNavActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className="py-4 border-b flex items-baseline justify-between no-underline"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <span
                    className={`font-display text-[30px] font-semibold tracking-[-0.02em] ${
                      active ? 'text-[var(--accent-verdigris)]' : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    0{idx + 1}
                  </span>
                </a>
              );
            })}
          </nav>

          <div
            className="px-6 py-5 border-t flex items-center justify-between font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <span>Independent Editorial</span>
            <button
              type="button"
              onClick={onToggleTheme}
              className="text-[var(--ink-primary)] underline underline-offset-4 cursor-pointer min-h-[44px] px-2"
            >
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
