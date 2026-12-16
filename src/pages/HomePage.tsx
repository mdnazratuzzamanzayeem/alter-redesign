import React from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS } from '../data/essays';
import { ArchPhotoPlate, CategoryLabel } from '../components/b3/EditorialArt';
import { EssayCard } from '../components/b3/EssayCard';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

/**
 * B3 Editorial Homepage:
 * 1. Asymmetric 7/5 Hero Spread (Mode M: featured investigation with arch-masked plate & hairline restraint)
 * 2. Subtle -36px desktop overlap into 3-column mixed-medium showcase (Photo, Isometric SVG, Crescent SVG)
 * 3. Numbered Archive Ledger (01–04)
 * 4. Quiet Editorial Standards Band
 */
export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const heroEssay = SORTED_ESSAYS[0];
  const moreRecentEssays = SORTED_ESSAYS.slice(1, 4);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="paper-grain">
      {/* 1. Hero Spread */}
      <section
        className="w-full border-b"
        style={{ borderColor: 'var(--border-hairline)' }}
        aria-label="Featured dispatch"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Typography Column (7 cols) */}
            <div className="lg:col-span-7 flex flex-col items-start b3-fade-up">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <CategoryLabel
                  category={heroEssay.category}
                  dispatchNumber={heroEssay.dispatchNumber}
                  label={heroEssay.tag}
                />
                <span className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Featured · {heroEssay.displayDate} · {heroEssay.readTime}
                </span>
              </div>

              <h1 className="mt-5 font-display font-bold text-[clamp(2.3rem,5.2vw,4.35rem)] leading-[0.98] tracking-[-0.03em] text-[var(--ink-primary)] max-w-[16ch]">
                <a
                  href={`/essays/${heroEssay.slug}`}
                  onClick={(e) => go(e, `/essays/${heroEssay.slug}`)}
                  className="no-underline text-inherit hover:text-[var(--accent-rust)] transition-colors"
                >
                  {heroEssay.shortTitle}
                </a>
              </h1>

              <p className="mt-5 max-w-[54ch] text-[17px] sm:text-[18px] leading-[1.58] text-[var(--ink-body)]">
                {heroEssay.excerpt}
              </p>

              {/* Inline Verified Stat Strip */}
              <div
                className="mt-8 w-full max-w-[580px] grid grid-cols-3 border-y py-4 gap-4"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {heroEssay.stats.map((stat) => (
                  <div key={stat.label}>
                    <div
                      className="font-cover font-bold text-[clamp(1.75rem,3vw,2.35rem)] leading-none tabular-nums"
                      style={{
                        color: stat.tone === 'rust' ? 'var(--accent-rust)' : 'var(--ink-primary)',
                      }}
                    >
                      {stat.value}
                    </div>
                    <div className="mt-1.5 font-mono-meta text-[10px] sm:text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] leading-tight">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href={`/essays/${heroEssay.slug}`}
                  onClick={(e) => go(e, `/essays/${heroEssay.slug}`)}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 font-mono-meta text-[12px] uppercase tracking-[0.08em] no-underline transition-colors"
                  style={{
                    backgroundColor: 'var(--ink-primary)',
                    color: 'var(--bg-surface)',
                  }}
                >
                  <span>Read Dispatch</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="/journal"
                  onClick={(e) => go(e, '/journal')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 border font-mono-meta text-[12px] uppercase tracking-[0.08em] no-underline text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <span>Browse Archive</span>
                </a>
              </div>
            </div>

            {/* Right Arch-Masked Documentary Plate (5 cols) */}
            <figure className="lg:col-span-5 relative px-4 sm:px-6 lg:px-0 b3-fade-up-delayed">
              {heroEssay.heroImage && (
                <>
                  <a
                    href={`/essays/${heroEssay.slug}`}
                    onClick={(e) => go(e, `/essays/${heroEssay.slug}`)}
                    aria-label={`Read featured dispatch: ${heroEssay.shortTitle}`}
                    className="block no-underline"
                  >
                    <ArchPhotoPlate
                      src={heroEssay.heroImage.src}
                      alt={heroEssay.heroImage.alt}
                      treatment={heroEssay.heroImage.treatment}
                      mode={heroEssay.visualMode === 'monochrome' ? 'monochrome' : 'photo'}
                      objectPosition={heroEssay.heroImage.objectPosition}
                      variant="hero"
                      priority
                    />
                  </a>
                  <figcaption className="mt-4 lg:text-right font-mono-meta text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                    {heroEssay.heroImage.caption}
                  </figcaption>
                </>
              )}
            </figure>
          </div>
        </div>
      </section>

      {/* 2. Next 3 Recent Essays (no repeat of the featured hero essay) */}
      <section
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 lg:-mt-9 relative z-20 pt-10 lg:pt-0"
        aria-label="More recent essays"
      >
        <div
          className="border p-5 sm:p-7 lg:p-8"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div
            className="pb-5 mb-7 border-b flex flex-wrap items-end justify-between gap-4"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div>
              <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
                Earlier Dispatches
              </div>
              <h2 className="mt-1 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                More Recent Essays
              </h2>
            </div>
            <a
              href="/journal"
              onClick={(e) => go(e, '/journal')}
              className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] b3-link-underline pb-0.5"
            >
              <span>Open Journal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-9">
            {moreRecentEssays.map((essay) => (
              <EssayCard key={essay.id} essay={essay} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Explore by Topic (links into Journal with topic toggle active) */}
      <section
        className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20"
        aria-label="Explore by topic"
      >
        <div
          className="border-t-2 pt-8"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Filter in Journal
              </div>
              <h2 className="mt-1 font-display text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-[-0.025em] text-[var(--ink-primary)]">
                Core Beats
              </h2>
            </div>
            <a
              href="/journal"
              onClick={(e) => go(e, '/journal')}
              className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] b3-link-underline pb-0.5"
            >
              <span>Browse All {SORTED_ESSAYS.length}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['society', 'policy', 'education'] as const).map((cat) => {
              const count = SORTED_ESSAYS.filter((e) => e.category === cat).length;
              return (
                <a
                  key={cat}
                  href={`/journal?category=${cat}`}
                  onClick={(e) => go(e, `/journal?category=${cat}`)}
                  className="group border p-6 no-underline flex flex-col justify-between hover:border-[var(--ink-primary)] transition-colors"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)]">
                        <span
                          className="w-2 h-2 shrink-0"
                          style={{ backgroundColor: CATEGORY_META[cat].dotColor }}
                        />
                        <span>{CATEGORY_META[cat].label}</span>
                      </span>
                      <span className="font-mono-meta text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {count} {count === 1 ? 'essay' : 'essays'}
                      </span>
                    </div>
                    <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-muted)]">
                      {CATEGORY_META[cat].description}
                    </p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
                    <span>View in Journal</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
