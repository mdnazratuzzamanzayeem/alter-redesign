import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS, type EssayCategory } from '../data/essays';
import { EssayCard } from '../components/b3/EssayCard';

interface JournalPageProps {
  initialCategory?: EssayCategory | 'all';
  initialQuery?: string;
  onNavigate: (path: string) => void;
  headingOverride?: string;
}

const TOPIC_OPTIONS: { id: EssayCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'society', label: 'Society & Rights' },
  { id: 'policy', label: 'Policy & Tech' },
  { id: 'education', label: 'Education & Reform' },
];

/**
 * B3 Journal Archive with a collapsible Topics toggle panel, inline keyword search,
 * deterministic reverse-chronological sorting, and clean empty state.
 */
export const JournalPage: React.FC<JournalPageProps> = ({
  initialCategory = 'all',
  initialQuery = '',
  onNavigate,
  headingOverride,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [topicsOpen, setTopicsOpen] = useState(initialCategory !== 'all');
  const activeCategory = initialCategory;

  const counts = useMemo(() => {
    const map: Record<EssayCategory | 'all', number> = {
      all: SORTED_ESSAYS.length,
      society: 0,
      policy: 0,
      education: 0,
    };
    for (const essay of SORTED_ESSAYS) {
      map[essay.category] += 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SORTED_ESSAYS.filter((essay) => {
      if (activeCategory !== 'all' && essay.category !== activeCategory) return false;
      if (!q) return true;
      const haystack = [
        essay.title,
        essay.shortTitle,
        essay.subtitle,
        essay.excerpt,
        essay.tag,
        essay.displayDate,
        essay.searchKeywords,
        CATEGORY_META[essay.category].label,
      ]
        .join(' ')
        .toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [activeCategory, query]);

  const pageTitle =
    headingOverride ||
    (activeCategory === 'all' ? 'Journal Archive' : CATEGORY_META[activeCategory].label);
  const pageDesc =
    activeCategory === 'all'
      ? 'Long-form essays and investigative dispatches examining education, public space, policy, and health across Bangladesh and South Asia.'
      : CATEGORY_META[activeCategory].description;

  const handleSelectTopic = (cat: EssayCategory | 'all') => {
    const qPart = query.trim() ? `q=${encodeURIComponent(query.trim())}` : '';
    if (cat === 'all') {
      onNavigate(qPart ? `/journal?${qPart}` : '/journal');
    } else {
      const catPart = `category=${cat}`;
      onNavigate(`/journal?${[catPart, qPart].filter(Boolean).join('&')}`);
    }
  };

  return (
    <div className="paper-grain">
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 pb-8">
        <div className="max-w-[720px]">
          <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
            {activeCategory === 'all' ? 'Complete Index · Reverse Chronological' : 'Topic Filter Active'}
          </div>
          <h1 className="mt-2 font-display font-bold text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            {pageTitle}
          </h1>
          <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.62] text-[var(--ink-muted)]">
            {pageDesc}
          </p>
        </div>

        {/* Control Bar: Topics Toggle + Active Indicator + Inline Search */}
        <div
          className="mt-10 py-3.5 border-y flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTopicsOpen((prev) => !prev)}
              aria-expanded={topicsOpen}
              aria-controls="journal-topics-panel"
              className="inline-flex items-center gap-2 min-h-[42px] px-4 border font-mono-meta text-[12px] uppercase tracking-[0.07em] cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  topicsOpen || activeCategory !== 'all' ? 'var(--ink-primary)' : 'var(--bg-surface)',
                color:
                  topicsOpen || activeCategory !== 'all' ? 'var(--bg-surface)' : 'var(--ink-primary)',
                borderColor:
                  topicsOpen || activeCategory !== 'all' ? 'var(--ink-primary)' : 'var(--border-input)',
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Topics</span>
              {activeCategory !== 'all' && (
                <span className="opacity-80">· {CATEGORY_META[activeCategory].shortLabel}</span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  topicsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {activeCategory !== 'all' && (
              <button
                type="button"
                onClick={() => handleSelectTopic('all')}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3 border font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <span>Clear Topic</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-[13px] text-[var(--ink-muted)] pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter archive…"
              aria-label="Filter dispatches by keyword"
              className="w-full h-[42px] pl-9 pr-9 border bg-[var(--bg-surface)] text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-placeholder)] focus:outline-none focus:border-[var(--focus-ring)]"
              style={{ borderColor: 'var(--border-input)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="absolute right-0 top-0 h-[42px] w-9 inline-flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Topics Toggle Panel */}
        {topicsOpen && (
          <div
            id="journal-topics-panel"
            role="group"
            aria-label="Filter dispatches by topic"
            className="border-x border-b p-4 sm:p-5 flex flex-wrap items-center gap-2.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {TOPIC_OPTIONS.map((opt) => {
              const active = activeCategory === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectTopic(opt.id)}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 border font-mono-meta text-[11px] uppercase tracking-[0.07em] cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                    color: active ? 'var(--bg-surface)' : 'var(--ink-primary)',
                    borderColor: active ? 'var(--ink-primary)' : 'var(--border-hairline)',
                  }}
                >
                  {opt.id !== 'all' && (
                    <span
                      className="w-1.5 h-1.5 shrink-0"
                      style={{
                        backgroundColor: active ? '#DFBC68' : CATEGORY_META[opt.id].dotColor,
                      }}
                    />
                  )}
                  <span>{opt.label}</span>
                  <span className="opacity-65 tabular-nums">({counts[opt.id]})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Live Match Count */}
        <div className="mt-5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Showing {filtered.length} {filtered.length === 1 ? 'dispatch' : 'dispatches'}
          {activeCategory !== 'all' ? ` in ${CATEGORY_META[activeCategory].label}` : ''}
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </div>

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div
            className="mt-10 border p-12 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <h2 className="font-display text-[22px] font-semibold text-[var(--ink-primary)]">
              No matching dispatches
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
              Try clearing your filter or choosing another topic option.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onNavigate('/journal');
              }}
              className="mt-6 min-h-[44px] px-6 font-mono-meta text-[11px] uppercase tracking-[0.08em] cursor-pointer"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--bg-surface)',
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filtered.map((essay, idx) => (
              <EssayCard
                key={essay.id}
                essay={essay}
                onNavigate={onNavigate}
                priority={idx < 2}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
