import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SORTED_ESSAYS } from '../data/essays';
import { EssayCard } from '../components/b3/EssayCard';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="paper-grain">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 lg:pt-20 pb-12">
        <div
          className="border-b pb-10"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="font-cover font-bold text-[clamp(4.5rem,11vw,8rem)] leading-none tracking-[-0.02em] text-[var(--accent-rust)] tabular-nums">
            404
          </div>
          <h1 className="mt-3 font-display font-bold text-[clamp(1.75rem,3.4vw,2.6rem)] leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            This dispatch could not be found.
          </h1>
          <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-[var(--ink-muted)]">
            The address may have moved or been mistyped. Return to the front page or continue reading from the latest archive below.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="mt-7 inline-flex items-center gap-2 min-h-[46px] px-6 font-mono-meta text-[12px] uppercase tracking-[0.08em] cursor-pointer"
            style={{
              backgroundColor: 'var(--ink-primary)',
              color: 'var(--bg-surface)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Front Page</span>
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {SORTED_ESSAYS.slice(0, 3).map((essay) => (
            <EssayCard key={essay.id} essay={essay} onNavigate={onNavigate} showExcerpt={false} />
          ))}
        </div>
      </div>
    </div>
  );
};
