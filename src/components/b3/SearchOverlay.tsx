import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS, type Essay } from '../../data/essays';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

/**
 * Sharp 0px command search overlay triggered by '/' or Cmd/Ctrl+K.
 * Keyboard navigable (ArrowUp, ArrowDown, Enter, Escape).
 */
export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches: Essay[] = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return SORTED_ESSAYS;
    return SORTED_ESSAYS.filter((essay) => {
      const haystack = [
        essay.title,
        essay.shortTitle,
        essay.subtitle,
        essay.excerpt,
        essay.tag,
        essay.displayDate,
        CATEGORY_META[essay.category].label,
        essay.searchKeywords,
      ]
        .join(' ')
        .toLowerCase();
      return trimmed.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelect = (essay: Essay) => {
    onClose();
    onNavigate(`/essays/${essay.slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (matches.length > 0) {
        setActiveIndex((prev) => (prev + 1) % matches.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (matches.length > 0) {
        setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
      }
    } else if (e.key === 'Enter' && matches[activeIndex]) {
      e.preventDefault();
      handleSelect(matches[activeIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 no-print"
      style={{ backgroundColor: 'var(--bg-scrim)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Alter dispatches"
    >
      <div
        className="w-full max-w-[680px] border max-h-[82vh] flex flex-col"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          boxShadow: 'var(--shadow-overlay)',
        }}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Row */}
        <div
          className="flex items-center gap-3 px-4 sm:px-5 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <Search className="w-[18px] h-[18px] shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dispatches, topics, dates, or keywords…"
            aria-label="Search dispatches"
            className="flex-1 h-14 bg-transparent border-0 text-[16px] text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="inline-flex items-center justify-center min-w-[36px] h-[36px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer font-mono-meta text-[11px] uppercase"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search overlay"
            className="inline-flex items-center justify-center min-w-[44px] h-[44px] -mr-2 text-[var(--ink-primary)] hover:text-[var(--accent-rust)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meta Count Bar */}
        <div
          className="px-4 sm:px-5 py-2.5 flex items-center justify-between border-b font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-surface-alt)',
          }}
        >
          <span>
            {matches.length} {matches.length === 1 ? 'dispatch' : 'dispatches'}{' '}
            {query.trim() ? `matching “${query.trim()}”` : 'in archive'}
          </span>
          <span className="hidden sm:inline">↑↓ Navigate · Enter Open · Esc Close</span>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto flex-1 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
          {matches.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-display text-[18px] text-[var(--ink-primary)]">
                No dispatches found for “{query.trim()}”
              </p>
              <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
                Try searching for <button type="button" onClick={() => setQuery('HSC')} className="underline text-[var(--accent-verdigris)] cursor-pointer">HSC</button>,{' '}
                <button type="button" onClick={() => setQuery('e-waste')} className="underline text-[var(--accent-verdigris)] cursor-pointer">e-waste</button>,{' '}
                <button type="button" onClick={() => setQuery('mobility')} className="underline text-[var(--accent-verdigris)] cursor-pointer">mobility</button>, or{' '}
                <button type="button" onClick={() => setQuery('UNICEF')} className="underline text-[var(--accent-verdigris)] cursor-pointer">UNICEF</button>.
              </p>
            </div>
          ) : (
            matches.map((essay, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={essay.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(essay)}
                  className="w-full text-left px-4 sm:px-5 py-4 flex items-start justify-between gap-4 border-0 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: selected ? 'var(--bg-surface-alt)' : 'transparent',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      <span
                        className="w-1.5 h-1.5 shrink-0"
                        style={{ backgroundColor: CATEGORY_META[essay.category].dotColor }}
                      />
                      <span>
                        NO. {essay.dispatchNumber} · {essay.tag} · {essay.displayDate}
                      </span>
                    </div>
                    <div className="mt-1.5 font-display text-[17px] font-semibold leading-snug text-[var(--ink-primary)]">
                      {essay.shortTitle}
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-muted)] line-clamp-2">
                      {essay.excerpt}
                    </p>
                  </div>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-colors ${
                      selected ? 'text-[var(--accent-verdigris)]' : 'text-[var(--ink-muted)]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
