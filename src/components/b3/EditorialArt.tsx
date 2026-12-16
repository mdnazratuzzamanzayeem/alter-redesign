import React from 'react';
import { CATEGORY_META, type Essay, type EssayCategory } from '../../data/essays';

/**
 * Small crisp monospace category marker with sharp 4px square ink dot (zero rounded pills).
 */
export const CategoryLabel: React.FC<{
  category: EssayCategory;
  label?: string;
  dispatchNumber?: string;
  onDark?: boolean;
  className?: string;
}> = ({ category, label, dispatchNumber, onDark = false, className = '' }) => {
  const meta = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] leading-none ${
        onDark ? 'text-[#D6D3CB]' : 'text-[var(--ink-muted)]'
      } ${className}`}
    >
      <span
        className="w-1.5 h-1.5 shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>
        {dispatchNumber ? `NO. ${dispatchNumber} · ` : ''}
        {label || meta.label}
      </span>
    </span>
  );
};

/**
 * B3 Geometric Arch-Masked Documentary Photography Plate (≤4 overlay primitives).
 */
export const ArchPhotoPlate: React.FC<{
  src: string;
  alt: string;
  treatment: 'mono' | 'indigo-duotone';
  mode: 'photo' | 'monochrome';
  objectPosition?: string;
  variant?: 'hero' | 'card' | 'inset';
  priority?: boolean;
  className?: string;
}> = ({
  src,
  alt,
  treatment,
  mode,
  objectPosition = 'center center',
  variant = 'hero',
  priority = false,
  className = '',
}) => {
  const isMonoRestraint = mode === 'monochrome';

  if (variant === 'card') {
    return (
      <div className={`relative w-full aspect-[4/3] overflow-hidden bg-[var(--bg-surface-alt)] ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          style={{
            objectPosition,
            filter:
              treatment === 'indigo-duotone'
                ? 'var(--filter-photo-duotone)'
                : 'var(--filter-photo-mono)',
          }}
        />
        {treatment === 'indigo-duotone' && (
          <div
            className="absolute inset-0 pointer-events-none mix-blend-multiply"
            style={{ backgroundColor: 'var(--duotone-indigo-wash)' }}
            aria-hidden="true"
          />
        )}
        {/* Minimal 4×3 architectural hairline grid overlay */}
        <svg
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {treatment === 'indigo-duotone' ? (
            <g stroke="rgba(243,241,235,0.22)" strokeWidth="1">
              <line x1="100" y1="0" x2="100" y2="300" />
              <line x1="200" y1="0" x2="200" y2="300" />
              <line x1="300" y1="0" x2="300" y2="300" />
              <line x1="0" y1="100" x2="400" y2="100" />
              <line x1="0" y1="200" x2="400" y2="200" />
            </g>
          ) : (
            <g>
              <circle
                cx="200"
                cy="150"
                r="76"
                fill="none"
                stroke="rgba(243,241,235,0.45)"
                strokeWidth="1.2"
              />
              <line
                x1="0"
                y1="150"
                x2="400"
                y2="150"
                stroke="var(--accent-rust)"
                strokeWidth="1.2"
              />
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (variant === 'inset') {
    return (
      <div className={`relative w-full aspect-[3/2] overflow-hidden ${className}`}>
        <div
          className="w-full h-full overflow-hidden bg-[var(--bg-surface-alt)]"
          style={{ borderRadius: '9999px 9999px 0 0' }}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            style={{
              objectPosition,
              filter: 'var(--filter-photo-mono)',
            }}
          />
        </div>
      </div>
    );
  }

  // Hero arch composition (≤4 geometric overlay primitives)
  return (
    <div className={`relative w-full max-w-[440px] mx-auto lg:ml-auto ${className}`}>
      {/* Primitive 1: Semicircle anchored behind left edge */}
      <div
        aria-hidden="true"
        className="absolute -left-5 sm:-left-9 top-[24%] w-[42%] aspect-[1/2] rounded-l-full pointer-events-none z-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          backgroundColor: isMonoRestraint ? 'var(--border-hairline)' : 'var(--accent-verdigris)',
        }}
      />

      {/* Primitive 2: Vertical arch-masked documentary plate */}
      <div
        className="relative z-10 w-full aspect-[4/5] overflow-hidden bg-[var(--bg-surface-alt)]"
        style={{ borderRadius: '9999px 9999px 0 0' }}
      >
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="w-full h-full object-cover"
          style={{
            objectPosition,
            filter:
              treatment === 'indigo-duotone'
                ? 'var(--filter-photo-duotone)'
                : 'var(--filter-photo-mono)',
          }}
        />
        {treatment === 'indigo-duotone' && (
          <div
            className="absolute inset-0 pointer-events-none mix-blend-multiply"
            style={{ backgroundColor: 'var(--duotone-indigo-wash)' }}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Primitive 3: Hollow geometric ring intersecting upper-right arch edge */}
      {!isMonoRestraint ? (
        <div
          aria-hidden="true"
          className="absolute -right-4 sm:-right-8 top-[28%] w-[36%] aspect-square rounded-full pointer-events-none z-20"
          style={{
            border: '22px solid var(--accent-amber)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute -right-4 sm:-right-7 top-[28%] w-[34%] aspect-square rounded-full pointer-events-none z-20"
          style={{
            border: '1.5px solid var(--ink-primary)',
          }}
        />
      )}

      {/* Primitive 4: Single horizontal coordinate line with terminal dot */}
      <svg
        viewBox="0 0 460 16"
        aria-hidden="true"
        className="absolute -left-10 -right-6 bottom-[36%] w-[calc(100%+4rem)] h-4 pointer-events-none z-20 hidden sm:block"
      >
        <line x1="0" y1="8" x2="444" y2="8" stroke="var(--accent-rust)" strokeWidth="1.5" />
        <circle cx="448" cy="8" r="4" fill="var(--accent-rust)" />
      </svg>
    </div>
  );
};

/**
 * Data-accurate SVG sparkline (never decorative / never contradicts metric direction).
 */
export const DataSparkline: React.FC<{
  points: number[];
  strokeColor?: string;
  label: string;
  className?: string;
}> = ({ points, strokeColor = '#DFBC68', label, className = '' }) => {
  if (points.length < 2) return null;
  const width = 120;
  const height = 38;
  const min = Math.min(...points) - 4;
  const max = Math.max(...points) + 4;
  const range = Math.max(1, max - min);

  const coords = points.map((val, idx) => {
    const x = 4 + (idx / (points.length - 1)) * (width - 14);
    const y = 6 + (1 - (val - min) / range) * (height - 12);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const last = coords[coords.length - 1].split(',').map(Number);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <polyline
        points={coords.join(' ')}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3" fill={strokeColor} />
    </svg>
  );
};

/**
 * Renders the appropriate visual card artwork for any Essay automatically.
 */
export const EssayVisualThumb: React.FC<{
  essay: Essay;
  priority?: boolean;
}> = ({ essay, priority = false }) => {
  if (essay.visualMode === 'illustration' && essay.illustrationImage) {
    return (
      <div
        className="relative w-full aspect-[4/3] overflow-hidden"
        style={{ backgroundColor: essay.illustrationImage.bgHex }}
      >
        <img
          src={essay.illustrationImage.src}
          alt={essay.illustrationImage.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  if (essay.heroImage) {
    return (
      <ArchPhotoPlate
        src={essay.heroImage.src}
        alt={essay.heroImage.alt}
        treatment={essay.heroImage.treatment}
        mode={essay.visualMode === 'monochrome' ? 'monochrome' : 'photo'}
        objectPosition={essay.heroImage.objectPosition}
        variant="card"
        priority={priority}
      />
    );
  }
  return <div className="w-full aspect-[4/3] bg-[var(--bg-surface-alt)]" aria-hidden="true" />;
};
