import React from 'react';

interface AlterWordmarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Unified ALTER geometric display wordmark (Space Grotesk Bold feel).
 * Rendered consistently across desktop header, mobile header, footer, and covers.
 */
export const AlterWordmark: React.FC<AlterWordmarkProps> = ({ className = '', size = 'md' }) => {
  const heightClass = size === 'sm' ? 'h-4' : size === 'lg' ? 'h-7' : 'h-5';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`${heightClass} w-auto shrink-0`}
      >
        <path
          d="M3 20 A9 9 0 0 1 21 20"
          fill="none"
          stroke="var(--accent-verdigris)"
          strokeWidth="2.4"
        />
        <circle cx="18.5" cy="6.5" r="3" fill="var(--accent-amber)" />
        <line
          x1="3"
          y1="20"
          x2="21"
          y2="20"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <span
        className={`font-display font-bold uppercase tracking-[0.06em] leading-none text-current ${
          size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-[26px]' : 'text-[19px]'
        }`}
      >
        Alter
      </span>
    </span>
  );
};
