import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Essay } from '../../data/essays';
import { CategoryLabel, EssayVisualThumb } from './EditorialArt';

interface EssayCardProps {
  essay: Essay;
  onNavigate: (path: string) => void;
  showExcerpt?: boolean;
  priority?: boolean;
}

/**
 * Open gallery-framed B3 editorial card (zero rounded corners, zero drop shadows, semantic <a>).
 */
export const EssayCard: React.FC<EssayCardProps> = ({
  essay,
  onNavigate,
  showExcerpt = true,
  priority = false,
}) => {
  const href = `/essays/${essay.slug}`;

  return (
    <article className="h-full flex flex-col">
      <a
        href={href}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          onNavigate(href);
        }}
        className="group flex flex-col h-full text-left no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
      >
        <div className="overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]">
          <EssayVisualThumb essay={essay} priority={priority} />
        </div>

        <div className="pt-3.5 flex items-center justify-between gap-3">
          <CategoryLabel
            category={essay.category}
            dispatchNumber={essay.dispatchNumber}
            label={essay.tag}
          />
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] shrink-0">
            {essay.readTime.replace(' read', '')}
          </span>
        </div>

        <h3 className="mt-2 font-display text-[20px] font-semibold leading-[1.24] tracking-[-0.015em] text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
          <span className="b3-link-underline">{essay.shortTitle}</span>
        </h3>

        {showExcerpt && (
          <p className="mt-2 text-[14px] leading-[1.58] text-[var(--ink-muted)] line-clamp-3 flex-1">
            {essay.excerpt}
          </p>
        )}

        <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[12px] font-mono-meta uppercase tracking-[0.06em] text-[var(--ink-muted)]">
          <span>{essay.displayDate}</span>
          <span className="inline-flex items-center gap-1 text-[var(--ink-primary)] group-hover:text-[var(--accent-verdigris)] transition-colors">
            Read
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </a>
    </article>
  );
};
