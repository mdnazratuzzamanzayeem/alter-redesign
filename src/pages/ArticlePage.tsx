import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Share2,
} from 'lucide-react';
import { CATEGORY_META, SORTED_ESSAYS, type Essay } from '../data/essays';
import {
  ArchPhotoPlate,
  CategoryLabel,
  DataSparkline,
} from '../components/b3/EditorialArt';
import { ReadingProgress } from '../components/b3/ReadingProgress';
import { EssayCard } from '../components/b3/EssayCard';
const ArticlePostMovement = React.lazy(() =>
  import('../components/articles/ArticlePostMovement').then((m) => ({ default: m.ArticlePostMovement }))
);
const ArticlePostPeriod = React.lazy(() =>
  import('../components/articles/ArticlePostPeriod').then((m) => ({ default: m.ArticlePostPeriod }))
);
const ArticlePostTabs = React.lazy(() =>
  import('../components/articles/ArticlePostTabs').then((m) => ({ default: m.ArticlePostTabs }))
);
const ArticlePostCollapse = React.lazy(() =>
  import('../components/articles/ArticlePostCollapse').then((m) => ({ default: m.ArticlePostCollapse }))
);

export type FontScale = 'base' | 'lg' | 'xl';
export type ReaderTone = 'bone' | 'sepia' | 'darkroom';

interface ArticlePageProps {
  essay: Essay;
  fromPath: string;
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  readerTone: ReaderTone;
  onChangeReaderTone: (tone: ReaderTone) => void;
  onNavigate: (path: string) => void;
}

const renderArticleBody = (essayId: string) => {
  switch (essayId) {
    case 'post-movement':
      return <ArticlePostMovement />;
    case 'post-period':
      return <ArticlePostPeriod />;
    case 'post-tabs':
      return <ArticlePostTabs />;
    case 'post-collapse':
      return <ArticlePostCollapse />;
    default:
      return null;
  }
};

export const ArticlePage: React.FC<ArticlePageProps> = ({
  essay,
  fromPath,
  fontScale,
  onChangeFontScale,
  readerTone,
  onChangeReaderTone,
  onNavigate,
}) => {
  const proseRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [tocItems, setTocItems] = useState<
    { id: string; text: string; level: 2 | 3; number?: string }[]
  >([]);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'error'>('idle');

  const isMono = essay.visualMode === 'monochrome';

  // Compute Previous / Next and Related dispatches deterministically
  const { prevEssay, nextEssay, relatedEssays } = useMemo(() => {
    const idx = SORTED_ESSAYS.findIndex((e) => e.id === essay.id);
    const prev = idx > 0 ? SORTED_ESSAYS[idx - 1] : undefined;
    const next = idx >= 0 && idx < SORTED_ESSAYS.length - 1 ? SORTED_ESSAYS[idx + 1] : undefined;
    const related = SORTED_ESSAYS.filter((e) => e.id !== essay.id).slice(0, 3);
    return { prevEssay: prev, nextEssay: next, relatedEssays: related };
  }, [essay.id]);

  // Assign deterministic IDs to all rendered H2/H3 headings (including lazy-loaded bodies) and wire scroll-spy
  useEffect(() => {
    setActiveSectionId('');
    setTocItems([]);
    const root = proseRef.current;
    if (!root) return;

    let io: IntersectionObserver | null = null;

    const scanHeadings = () => {
      const headings = Array.from(root.querySelectorAll<HTMLHeadingElement>('h2, h3'));
      if (headings.length === 0) return;

      let h2Count = 0;
      const mapped = headings.map((el, i) => {
        const level: 2 | 3 = el.tagName === 'H3' ? 3 : 2;
        const id = `sec-${i + 1}`;
        if (el.id !== id) el.id = id;
        let number: string | undefined;
        if (level === 2) {
          h2Count += 1;
          number = String(h2Count).padStart(2, '0');
        }
        return {
          id,
          level,
          number,
          text: el.textContent?.trim() || `Section ${i + 1}`,
        };
      });

      setTocItems((prev) => {
        if (
          prev.length === mapped.length &&
          prev.every((p, idx) => p.id === mapped[idx].id && p.text === mapped[idx].text && p.level === mapped[idx].level)
        ) {
          return prev;
        }
        return mapped;
      });
      setActiveSectionId((curr) => (curr && mapped.some((m) => m.id === curr) ? curr : mapped[0].id));

      io?.disconnect();
      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (visible[0]?.target.id) {
              setActiveSectionId(visible[0].target.id);
            }
          },
          { rootMargin: '-128px 0px -65% 0px', threshold: [0, 1] }
        );
        headings.forEach((h) => io?.observe(h));
      }
    };

    // Initial scan (in case module is already cached) + observe lazy Suspense mount
    scanHeadings();
    const mo = new MutationObserver(() => {
      scanHeadings();
    });
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io?.disconnect();
    };
  }, [essay.id]);

  // Reading progress listener (GPU transform scaleX)
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.65);
      const passed = Math.max(0, -rect.top);
      setProgress(Math.min(1, passed / total));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [essay.id]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: essay.title, url: shareUrl });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareState('copied');
        window.setTimeout(() => setShareState('idle'), 2400);
        return;
      }
      throw new Error('Clipboard unavailable');
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return;
      setShareState('error');
      window.setTimeout(() => setShareState('idle'), 2800);
    }
  };

  const scrollToHeading = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      setActiveSectionId(id);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const backLabel =
    fromPath.startsWith('/topics/') || fromPath.startsWith('/journal')
      ? 'Back to Journal'
      : 'Back to Home';

  return (
    <div
      data-reader-tone={readerTone === 'sepia' ? 'sepia' : undefined}
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-body)' }}
    >
      {/* Sticky Reader Utility Bar */}
      <div
        className="sticky top-14 md:top-16 z-30 border-b no-print"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigate(fromPath || '/journal')}
            className="inline-flex items-center gap-1.5 min-h-[40px] pr-2 font-mono-meta text-[11px] uppercase tracking-[0.07em] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">Back</span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            {/* Font-Size Controls */}
            <div
              className="inline-flex items-center border"
              style={{ borderColor: 'var(--border-hairline)' }}
              role="group"
              aria-label="Reading text size"
            >
              {(
                [
                  { id: 'base', label: 'A' },
                  { id: 'lg', label: 'A+' },
                  { id: 'xl', label: 'A++' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeFontScale(item.id)}
                  aria-pressed={fontScale === item.id}
                  className="px-2 sm:px-2.5 h-8 font-mono-meta text-[11px] cursor-pointer transition-colors"
                  style={{
                    backgroundColor:
                      fontScale === item.id ? 'var(--ink-primary)' : 'transparent',
                    color: fontScale === item.id ? 'var(--bg-surface)' : 'var(--ink-muted)',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Reading Tone Controls */}
            <div
              className="hidden sm:inline-flex items-center border"
              style={{ borderColor: 'var(--border-hairline)' }}
              role="group"
              aria-label="Reading surface tone"
            >
              {(
                [
                  { id: 'bone', label: 'Bone' },
                  { id: 'sepia', label: 'Sepia' },
                  { id: 'darkroom', label: 'Dark' },
                ] as const
              ).map((tone) => (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => onChangeReaderTone(tone.id)}
                  aria-pressed={readerTone === tone.id}
                  className="px-2.5 h-8 font-mono-meta text-[10px] uppercase tracking-[0.06em] cursor-pointer transition-colors"
                  style={{
                    backgroundColor:
                      readerTone === tone.id ? 'var(--ink-primary)' : 'transparent',
                    color: readerTone === tone.id ? 'var(--bg-surface)' : 'var(--ink-muted)',
                  }}
                >
                  {tone.label}
                </button>
              ))}
            </div>

            {/* Share */}
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share this dispatch"
              className="inline-flex items-center gap-1.5 h-8 px-2.5 border font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] cursor-pointer transition-colors shrink-0"
              style={{
                borderColor:
                  shareState === 'error' ? 'var(--status-error)' : 'var(--border-hairline)',
              }}
            >
              {shareState === 'copied' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--status-success)]" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : shareState === 'error' ? (
                <span className="text-[var(--status-error)]">Copy failed</span>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>
          </div>
        </div>
        <ReadingProgress progress={progress} monochrome={isMono} />
      </div>

      <article ref={articleRef}>
        {/* Framed Obsidian Cover Band */}
        <header
          className="w-full relative overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-cover-band)',
            color: 'var(--ink-on-cover)',
          }}
        >
          {/* Optional Collapse Rust drop-bar geometry (Mode P education dispatch) */}
          {essay.id === 'post-collapse' && (
            <div
              aria-hidden="true"
              className="hidden md:block absolute right-[8%] top-0 w-3 h-[68%]"
              style={{ backgroundColor: 'var(--accent-rust)' }}
            />
          )}

          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
              {/* Left Cover Typography */}
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <CategoryLabel
                    category={essay.category}
                    dispatchNumber={essay.dispatchNumber}
                    label={essay.tag}
                    onDark
                  />
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[#B8B4AC]">
                    {essay.displayDate} · {essay.readTime}
                  </span>
                  {essay.asOfNote && (
                    <span className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[#DFBC68]">
                      {essay.asOfNote}
                    </span>
                  )}
                </div>

                <h1 className="mt-5 font-cover font-bold uppercase text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.94] tracking-[0.01em] text-[#F3F1EB]">
                  {essay.coverLines.map((line, i) =>
                    line ? (
                      <span
                        key={i}
                        className="block"
                        style={{
                          color:
                            !isMono && essay.coverAccentLine === line ? '#DFBC68' : '#F3F1EB',
                        }}
                      >
                        {line}
                      </span>
                    ) : null
                  )}
                </h1>

                <p className="mt-5 max-w-[58ch] font-display text-[18px] sm:text-[20px] leading-[1.4] text-[#D6D3CB]">
                  {essay.subtitle}
                </p>

                <div className="mt-7 pt-5 border-t border-white/15 grid grid-cols-3 gap-4 max-w-[580px]">
                  {essay.stats.map((stat) => (
                    <div key={stat.label}>
                      <div
                        className="font-cover font-bold text-[clamp(1.6rem,3vw,2.4rem)] leading-none tabular-nums"
                        style={{
                          color:
                            stat.tone === 'rust'
                              ? '#E46B5C'
                              : stat.tone === 'amber'
                                ? '#DFBC68'
                                : stat.tone === 'verdigris'
                                  ? '#4CA39F'
                                  : '#F3F1EB',
                        }}
                      >
                        {stat.value}
                      </div>
                      <div className="mt-1.5 font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#B8B4AC] leading-tight">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Cover Visual Plate */}
              <div className="lg:col-span-5">
                {essay.visualMode === 'illustration' && essay.illustrationImage ? (
                  <figure>
                    <div
                      className="border border-white/15 overflow-hidden aspect-[4/3]"
                      style={{ backgroundColor: essay.illustrationImage.bgHex }}
                    >
                      <img
                        src={essay.illustrationImage.src}
                        alt={essay.illustrationImage.alt}
                        decoding="sync"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2 font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#A29E95]">
                      {essay.illustrationImage.caption}
                    </figcaption>
                  </figure>
                ) : (
                  essay.heroImage && (
                    <figure>
                      <div className="border border-white/15 overflow-hidden aspect-[16/10] bg-black">
                        <img
                          src={essay.heroImage.src}
                          alt={essay.heroImage.alt}
                          className="w-full h-full object-cover"
                          style={{
                            objectPosition: essay.heroImage.objectPosition,
                            filter:
                              essay.heroImage.treatment === 'indigo-duotone'
                                ? 'var(--filter-photo-duotone)'
                                : 'var(--filter-photo-mono)',
                          }}
                        />
                      </div>
                      <figcaption className="mt-2 font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#A29E95]">
                        {essay.heroImage.caption}
                      </figcaption>
                    </figure>
                  )
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Sensitivity Note Banner (when present) */}
        {essay.sensitivityNote && (
          <div
            className="w-full border-b"
            style={{
              backgroundColor: 'var(--bg-surface-alt)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-start sm:items-center gap-2.5 text-[13px] text-[var(--ink-primary)]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-[var(--accent-rust)]" />
              <span>{essay.sensitivityNote}</span>
            </div>
          </div>
        )}

        {/* Post-Collapse Mid-Essay Data Graphic Dossier (Arch Exam Booklets + Accurate Sparkline) */}
        {essay.insetImage && (
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
            <div
              className="grid grid-cols-1 md:grid-cols-12 border overflow-hidden"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-center">
                <ArchPhotoPlate
                  src={essay.insetImage.src}
                  alt={essay.insetImage.alt}
                  treatment="mono"
                  mode="photo"
                  variant="inset"
                />
                <div className="mt-2.5 font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  {essay.insetImage.caption}
                </div>
              </div>
              <div
                className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between"
                style={{
                  backgroundColor: '#1E5C5A',
                  color: '#FAF9F5',
                }}
              >
                <div>
                  <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[#DFBC68]">
                    {essay.insetImage.statLabel}
                  </div>
                  <div className="mt-2 font-cover font-bold text-[clamp(3.2rem,5.5vw,4.75rem)] leading-none tabular-nums">
                    {essay.insetImage.statValue}
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#E7E4DC]">
                    {essay.insetImage.statDetail}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/20 flex items-end justify-between gap-4">
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#D6D3CB]">
                    Directional trend · Historical band to 2025
                  </span>
                  <DataSparkline
                    points={essay.insetImage.sparklinePoints}
                    strokeColor="#DFBC68"
                    label="Downward sparkline showing HSC pass rate decline from ~80% historical band to 58.83% in 2025"
                    className="w-28 h-10 shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2-Zone Desktop Editorial Reader */}
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-[230px_minmax(0,680px)] justify-center gap-10 lg:gap-14 items-start">
            {/* Left Sticky Numbered Chapter Rail */}
            <aside
              className="hidden lg:block sticky top-32 max-h-[calc(100vh-9.5rem)] overflow-y-auto pr-2 no-print"
              aria-label="Essay sections"
            >
              <div
                className="font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)] mb-3 pb-2 border-b"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                Contents
              </div>
              <nav className="space-y-2 pb-4" aria-label="Table of contents">
                {tocItems.map((item) => {
                  const active = item.id === activeSectionId;
                  const isSub = item.level === 3;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={active ? 'location' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToHeading(item.id);
                      }}
                      className={`w-full text-left flex items-start gap-2 no-underline leading-snug cursor-pointer transition-colors ${
                        isSub
                          ? 'pl-6 text-[11.5px] border-l ml-1.5'
                          : 'text-[12px] pt-0.5'
                      } ${
                        active
                          ? 'text-[var(--ink-primary)] font-semibold'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                      style={
                        isSub
                          ? {
                              borderColor: active
                                ? isMono
                                  ? 'var(--accent-rust)'
                                  : 'var(--accent-verdigris)'
                                : 'var(--border-hairline)',
                            }
                          : undefined
                      }
                    >
                      {!isSub && (
                        <span
                          className="font-mono-meta text-[10px] mt-0.5 shrink-0"
                          style={{
                            color: active
                              ? isMono
                                ? 'var(--accent-rust)'
                                : 'var(--accent-verdigris)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          {item.number}
                        </span>
                      )}
                      <span>{item.text}</span>
                    </a>
                  );
                })}
              </nav>
            </aside>

            {/* Central 65ch Prose Column */}
            <div className="min-w-0">
              <div
                ref={proseRef}
                className="b3-prose"
                data-scale={fontScale}
                data-mode={essay.visualMode}
              >
                <Suspense
                  fallback={
                    <div className="py-12 font-mono-meta text-[12px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      Loading dispatch…
                    </div>
                  }
                >
                  {renderArticleBody(essay.id)}
                </Suspense>
              </div>

              {/* Sources & Methodology Dossier */}
              <section
                className="mt-14 pt-8 border-t-2"
                style={{ borderColor: 'var(--border-strong)' }}
                aria-label="Sources and methodology"
              >
                <div className="font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--accent-verdigris)]">
                  Sources & Methodology
                </div>
                <h2 className="mt-1 font-display text-[22px] font-semibold text-[var(--ink-primary)]">
                  Primary References Cited
                </h2>
                <ul className="mt-5 divide-y border-y" style={{ borderColor: 'var(--border-hairline)' }}>
                  {essay.sources.map((src) => (
                    <li
                      key={src.label}
                      className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <span className="font-display text-[14px] font-semibold text-[var(--ink-primary)]">
                        {src.label}
                      </span>
                      {src.note && (
                        <span className="text-[13px] text-[var(--ink-muted)] sm:text-right">
                          {src.note}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          {/* Explicit Non-Wrapping Previous / Next Dispatches */}
          <nav
            aria-label="Adjacent dispatches"
            className="mt-16 pt-8 border-t grid grid-cols-1 sm:grid-cols-2 gap-4 no-print"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            {prevEssay ? (
              <a
                href={`/essays/${prevEssay.slug}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate(`/essays/${prevEssay.slug}`);
                }}
                className="p-5 border text-left no-underline hover:border-[var(--ink-primary)] transition-colors flex flex-col justify-between"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Newer Dispatch</span>
                </span>
                <span className="mt-2 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  {prevEssay.shortTitle}
                </span>
              </a>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextEssay && (
              <a
                href={`/essays/${nextEssay.slug}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onNavigate(`/essays/${nextEssay.slug}`);
                }}
                className="p-5 border text-right no-underline hover:border-[var(--ink-primary)] transition-colors flex flex-col items-end justify-between"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <span>Previous Dispatch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                <span className="mt-2 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  {nextEssay.shortTitle}
                </span>
              </a>
            )}
          </nav>

          {/* Related Dispatches */}
          <section className="mt-16 no-print" aria-label="Related dispatches">
            <div className="flex items-center justify-between mb-6 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
              <h2 className="font-display text-[20px] font-semibold text-[var(--ink-primary)]">
                Continue Reading
              </h2>
              <span
                className="font-mono-meta text-[11px] uppercase tracking-[0.08em]"
                style={{ color: CATEGORY_META[essay.category].colorVar }}
              >
                Alter Archive
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedEssays.map((rel) => (
                <EssayCard key={rel.id} essay={rel} onNavigate={onNavigate} showExcerpt={false} />
              ))}
            </div>
          </section>
        </div>
      </article>
    </div>
  );
};
