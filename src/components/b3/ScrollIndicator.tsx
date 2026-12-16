import React, { useEffect, useState } from 'react';

interface ScrollIndicatorProps {
  routeKey: string;
}

/**
 * Full-height right-edge vertical scroll progress rail.
 * Distinct yet subtle dedicated channel with zero numbers or text clutter.
 */
export const ScrollIndicator: React.FC<ScrollIndicatorProps> = ({ routeKey }) => {
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const measure = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 40) {
        setScrollable(false);
        setProgress(0);
        return;
      }
      setScrollable(true);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(ratio);
    };

    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(measure);
    };

    schedule();
    const timer = window.setTimeout(schedule, 220);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [routeKey]);

  if (!scrollable) return null;

  const scrolledPct = Math.round(progress * 100);

  return (
    <div
      className="fixed top-0 right-0 bottom-0 w-[6px] z-40 pointer-events-none select-none no-print border-l"
      style={{
        backgroundColor: 'var(--bg-surface-alt)',
        borderColor: 'var(--border-hairline)',
      }}
      role="progressbar"
      aria-label="Page scroll progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={scrolledPct}
    >
      <div
        className="w-full h-full origin-top will-change-transform"
        style={{
          transform: `scaleY(${progress})`,
          backgroundColor: 'var(--accent-verdigris)',
        }}
      />
      <span
        aria-hidden="true"
        className="absolute left-0 right-0 h-[2px] -translate-y-1/2 will-change-transform"
        style={{
          top: `${progress * 100}%`,
          backgroundColor: 'var(--accent-rust)',
        }}
      />
    </div>
  );
};
