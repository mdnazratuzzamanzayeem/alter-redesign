import React, { Suspense, useCallback, useEffect, useState } from 'react';
import {
  CATEGORY_META,
  getEssayBySlug,
  SITE_META,
  type EssayCategory,
} from './data/essays';
import { TopMasthead } from './components/b3/TopMasthead';
import { MobileTabBar } from './components/b3/MobileTabBar';
import { SiteFooter } from './components/b3/SiteFooter';
import { ScrollIndicator } from './components/b3/ScrollIndicator';
import { HomePage } from './pages/HomePage';
import type { FontScale, ReaderTone } from './pages/ArticlePage';

const JournalPage = React.lazy(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const ArticlePage = React.lazy(() =>
  import('./pages/ArticlePage').then((m) => ({ default: m.ArticlePage }))
);
const AboutPage = React.lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = React.lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const LegalPage = React.lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const NotFoundPage = React.lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const SearchOverlay = React.lazy(() =>
  import('./components/b3/SearchOverlay').then((m) => ({ default: m.SearchOverlay }))
);

const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode failures
  }
};

interface RouteInfo {
  pathname: string;
  search: string;
}

const getInitialRoute = (): RouteInfo => ({
  pathname: window.location.pathname || '/',
  search: window.location.search || '',
});

const updateDocumentMeta = (title: string, description: string) => {
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);
};

export function App() {
  const [route, setRoute] = useState<RouteInfo>(getInitialRoute);
  const [fromPath, setFromPath] = useState<string>('/journal');

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readStorage('alter-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  const [readerTonePref, setReaderTonePref] = useState<'default' | 'sepia'>(() => {
    return readStorage('alter-reader-tone') === 'sepia' ? 'sepia' : 'default';
  });

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = readStorage('alter-font-scale');
    return saved === 'lg' || saved === 'xl' ? saved : 'base';
  });

  const [searchOpen, setSearchOpen] = useState(false);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage('alter-theme', theme);
  }, [theme]);

  useEffect(() => {
    writeStorage('alter-reader-tone', readerTonePref);
  }, [readerTonePref]);

  useEffect(() => {
    writeStorage('alter-font-scale', fontScale);
  }, [fontScale]);

  // History API listener
  useEffect(() => {
    const onPopState = () => {
      setRoute({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global keyboard shortcut: '/' or Cmd/Ctrl+K opens SearchOverlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '/' && !inEditable) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((rawPath: string) => {
    const url = new URL(rawPath, window.location.origin);
    const nextPathname = url.pathname;
    const nextSearch = url.search;

    if (
      !window.location.pathname.startsWith('/essays/') &&
      nextPathname.startsWith('/essays/')
    ) {
      setFromPath(window.location.pathname + window.location.search);
    }

    if (nextPathname !== window.location.pathname || nextSearch !== window.location.search) {
      window.history.pushState({}, '', nextPathname + nextSearch);
      setRoute({ pathname: nextPathname, search: nextSearch });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        setReaderTonePref('default');
      }
      return next;
    });
  }, []);

  const handleChangeReaderTone = useCallback((tone: ReaderTone) => {
    if (tone === 'darkroom') {
      setTheme('dark');
      setReaderTonePref('default');
    } else if (tone === 'sepia') {
      setTheme('light');
      setReaderTonePref('sepia');
    } else {
      setTheme('light');
      setReaderTonePref('default');
    }
  }, []);

  const effectiveReaderTone: ReaderTone =
    theme === 'dark' ? 'darkroom' : readerTonePref === 'sepia' ? 'sepia' : 'bone';

  // Resolve current route
  const pathname = route.pathname.replace(/\/+$/, '') || '/';
  const searchParams = new URLSearchParams(route.search);
  const activeEssay = pathname.startsWith('/essays/')
    ? getEssayBySlug(pathname.replace('/essays/', ''))
    : undefined;

  // Dynamic document metadata per route
  useEffect(() => {
    if (pathname === '/') {
      updateDocumentMeta(`${SITE_META.name} — Independent Dispatches & Essays`, SITE_META.tagline);
    } else if (pathname === '/journal') {
      updateDocumentMeta(`Journal Archive — ${SITE_META.name}`, SITE_META.tagline);
    } else if (pathname.startsWith('/topics/')) {
      const cat = pathname.replace('/topics/', '') as EssayCategory;
      if (cat in CATEGORY_META) {
        updateDocumentMeta(
          `${CATEGORY_META[cat].label} — ${SITE_META.name}`,
          CATEGORY_META[cat].description
        );
      } else {
        updateDocumentMeta(`Not Found — ${SITE_META.name}`, SITE_META.tagline);
      }
    } else if (activeEssay) {
      updateDocumentMeta(`${activeEssay.shortTitle} — ${SITE_META.name}`, activeEssay.excerpt);
    } else if (pathname === '/about') {
      updateDocumentMeta(`About — ${SITE_META.name}`, SITE_META.subTagline);
    } else if (pathname === '/contact') {
      updateDocumentMeta(`Contact — ${SITE_META.name}`, 'Write to the Alter editorial desk.');
    } else if (pathname === '/privacy') {
      updateDocumentMeta(`Privacy Policy — ${SITE_META.name}`, 'Privacy disclosures for Alter.');
    } else if (pathname === '/terms') {
      updateDocumentMeta(`Terms of Use — ${SITE_META.name}`, 'Terms of use for Alter.');
    } else {
      updateDocumentMeta(`404 — ${SITE_META.name}`, 'This dispatch could not be found.');
    }
  }, [pathname, activeEssay]);

  const renderPage = () => {
    if (pathname === '/') {
      return <HomePage onNavigate={navigate} />;
    }

    if (pathname === '/journal') {
      const catParam = searchParams.get('category');
      const validCat: EssayCategory | 'all' =
        catParam === 'society' || catParam === 'policy' || catParam === 'education'
          ? catParam
          : 'all';
      return (
        <JournalPage
          key={`journal-${validCat}-${searchParams.get('q') || ''}`}
          initialCategory={validCat}
          initialQuery={searchParams.get('q') || ''}
          onNavigate={navigate}
        />
      );
    }

    if (pathname.startsWith('/topics/')) {
      const cat = pathname.replace('/topics/', '') as EssayCategory;
      if (cat === 'society' || cat === 'policy' || cat === 'education') {
        return <JournalPage key={`topic-${cat}`} initialCategory={cat} onNavigate={navigate} />;
      }
      return <NotFoundPage onNavigate={navigate} />;
    }

    if (pathname.startsWith('/essays/')) {
      if (activeEssay) {
        return (
          <ArticlePage
            essay={activeEssay}
            fromPath={fromPath}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            readerTone={effectiveReaderTone}
            onChangeReaderTone={handleChangeReaderTone}
            onNavigate={navigate}
          />
        );
      }
      return <NotFoundPage onNavigate={navigate} />;
    }

    if (pathname === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }

    if (pathname === '/contact') {
      return <ContactPage onNavigate={navigate} />;
    }

    if (pathname === '/privacy') {
      return <LegalPage doc="privacy" />;
    }

    if (pathname === '/terms') {
      return <LegalPage doc="terms" />;
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <TopMasthead
        currentPath={pathname}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16 font-mono-meta text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Loading…
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </main>

      <SiteFooter onNavigate={navigate} />

      <ScrollIndicator routeKey={route.pathname + route.search} />

      <MobileTabBar currentPath={pathname} onNavigate={navigate} />

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={navigate}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
