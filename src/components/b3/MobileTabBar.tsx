import React from 'react';
import { BookOpen, Home, Info, Mail } from 'lucide-react';

interface MobileTabBarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const TABS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Journal', path: '/journal', icon: BookOpen },
  { label: 'About', path: '/about', icon: Info },
  { label: 'Contact', path: '/contact', icon: Mail },
];

/**
 * Mobile (<768px) opaque 56px bottom navigation bar. Automatically hidden inside essay reader routes.
 */
export const MobileTabBar: React.FC<MobileTabBarProps> = ({ currentPath, onNavigate }) => {
  if (currentPath.startsWith('/essays/')) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden border-t pb-safe no-print"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="grid grid-cols-4 h-14">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.path === '/'
              ? currentPath === '/'
              : tab.path === '/journal'
                ? currentPath === '/journal' || currentPath.startsWith('/topics/')
                : currentPath === tab.path;
          return (
            <a
              key={tab.path}
              href={tab.path}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate(tab.path);
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] no-underline transition-colors ${
                active ? 'text-[var(--accent-verdigris)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2px]"
                  style={{ backgroundColor: 'var(--accent-verdigris)' }}
                />
              )}
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.1 : 1.75} />
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] leading-none">
                {tab.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};
