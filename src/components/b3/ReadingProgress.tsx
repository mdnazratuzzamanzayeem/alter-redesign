import React from 'react';

interface ReadingProgressProps {
  progress: number; // 0..1
  monochrome?: boolean;
}

/**
 * Razor-thin 3px GPU-composited reading progress indicator (Rust -> Verdigris, or Rust only in Mode M).
 */
export const ReadingProgress: React.FC<ReadingProgressProps> = ({ progress, monochrome = false }) => {
  const clamped = Math.min(1, Math.max(0, progress));
  const pct = Math.round(clamped * 100);

  return (
    <div
      className="w-full h-[3px] relative overflow-hidden no-print"
      style={{ backgroundColor: 'var(--border-hairline)' }}
      role="progressbar"
      aria-label="Article reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div
        className="h-full w-full origin-left will-change-transform"
        style={{
          transform: `scaleX(${clamped})`,
          background: monochrome
            ? 'var(--accent-rust)'
            : 'linear-gradient(90deg, var(--accent-rust) 0%, var(--accent-verdigris) 100%)',
        }}
      />
    </div>
  );
};
