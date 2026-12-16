import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS } from '../data/essays';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="paper-grain">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Editorial Column */}
          <div className="lg:col-span-7">
            <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
              About Alter
            </div>
            <h1 className="mt-2 font-display font-bold text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
              A slower room for hard public questions.
            </h1>

            <div className="mt-8 b3-prose" data-scale="base">
              <p>
                <strong>Alter</strong> is an independent digital publication producing long-form dispatches and analytical essays on education, public space, technology policy, and cultural silence — with a primary focus on Bangladesh and South Asia.
              </p>
              <p>
                Most online writing rewards speed and volume. Alter is built around the opposite premise: giving structural problems room to breathe through clear typography, calm matte reading surfaces, verified baseline numbers, and explicit source dossiers.
              </p>
              <h2>Editorial & Visual Standards</h2>
              <p>
                Every dispatch distinguishes between documented public statistics, dated policy reporting, and editorial commentary. Where an article cites evolving figures (such as unannounced hardware tenders or exam-board releases), we mark the reporting cutoff date prominently at the top of the essay.
              </p>
              <p>
                Visual artwork across Alter follows our <strong>B3 Contemporary Graphic Expression</strong> system: photographic plates and conceptual vector illustrations paired with disciplined geometry. Studio-generated visual plates are captioned honestly as illustrative editorial studies rather than attributed news photographs.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="/journal"
                onClick={(e) => go(e, '/journal')}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 font-mono-meta text-[12px] uppercase tracking-[0.08em] no-underline"
                style={{
                  backgroundColor: 'var(--ink-primary)',
                  color: 'var(--bg-surface)',
                }}
              >
                <span>Read the Archive</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/contact"
                onClick={(e) => go(e, '/contact')}
                className="inline-flex items-center min-h-[48px] px-6 border font-mono-meta text-[12px] uppercase tracking-[0.08em] no-underline text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
              >
                <span>Write to the Desk</span>
              </a>
            </div>
          </div>

          {/* Geometric Specification Column */}
          <aside className="lg:col-span-5 space-y-6">
            <div
              className="border p-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-5">
                Publication Snapshot
              </div>

              <dl className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Published Dispatches
                  </dt>
                  <dd className="font-cover font-bold text-[30px] leading-none text-[var(--ink-primary)] tabular-nums">
                    0{SORTED_ESSAYS.length}
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Editorial Focus
                  </dt>
                  <dd className="font-display text-[14px] font-medium text-[var(--ink-primary)] text-right">
                    Bangladesh & South Asia
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    Reading Surfaces
                  </dt>
                  <dd className="font-display text-[14px] font-medium text-[var(--ink-primary)] text-right">
                    Bone · Sepia · Darkroom
                  </dd>
                </div>
              </dl>

              <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)] mb-3">
                  Core Beats
                </div>
                <div className="space-y-3">
                  {(['society', 'policy', 'education'] as const).map((cat) => (
                    <a
                      key={cat}
                      href={`/journal?category=${cat}`}
                      onClick={(e) => go(e, `/journal?category=${cat}`)}
                      className="block p-3 border no-underline hover:border-[var(--ink-primary)] transition-colors"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        backgroundColor: 'var(--bg-canvas)',
                      }}
                    >
                      <div className="flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.07em] text-[var(--ink-primary)]">
                        <span
                          className="w-2 h-2"
                          style={{ backgroundColor: CATEGORY_META[cat].dotColor }}
                        />
                        <span>{CATEGORY_META[cat].label}</span>
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-[var(--ink-muted)]">
                        {CATEGORY_META[cat].description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
