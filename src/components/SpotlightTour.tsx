import { ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TOURS } from '../data/tours';
import type { TourKey, TourStep } from '../types';

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SpotlightTourProps {
  tourKey: TourKey | null;
  triggerRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );
}

function resolveTourTarget(step: TourStep | undefined): HTMLElement | null {
  if (!step) return null;
  if (typeof step.target === 'function') return step.target();
  return document.querySelector<HTMLElement>(step.target);
}

export function SpotlightTour({ tourKey, triggerRef, onClose }: SpotlightTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  const cutoutRef = useRef<SVGRectElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<HTMLDivElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentRectRef = useRef<RectBox | null>(null);
  const animRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const repositionTimerRef = useRef<number | null>(null);

  const activeTour = tourKey ? TOURS[tourKey] : null;
  const totalSteps = activeTour ? activeTour.steps.length : 0;
  const currentStep = activeTour ? activeTour.steps[stepIndex] : undefined;

  const applySpotlightGeometry = useCallback((r: RectBox) => {
    const pad = 6;
    const x = Math.max(4, r.x - pad);
    const y = Math.max(4, r.y - pad);
    const w = Math.max(0, Math.min(window.innerWidth - 8, r.w + pad * 2));
    const h = Math.max(0, r.h + pad * 2);

    if (cutoutRef.current) {
      cutoutRef.current.setAttribute('x', x.toFixed(1));
      cutoutRef.current.setAttribute('y', y.toFixed(1));
      cutoutRef.current.setAttribute('width', w.toFixed(1));
      cutoutRef.current.setAttribute('height', h.toFixed(1));
    }
    if (ringRef.current) {
      ringRef.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      ringRef.current.style.width = `${w.toFixed(1)}px`;
      ringRef.current.style.height = `${h.toFixed(1)}px`;
    }
  }, []);

  const animateSpotlightTo = useCallback(
    (goal: RectBox) => {
      if (!currentRectRef.current || prefersReducedMotion()) {
        currentRectRef.current = { ...goal };
        applySpotlightGeometry(goal);
        return;
      }
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);

      const startRect = { ...currentRectRef.current };
      const startTime = performance.now();
      const duration = 260;

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        const nextRect: RectBox = {
          x: startRect.x + (goal.x - startRect.x) * ease,
          y: startRect.y + (goal.y - startRect.y) * ease,
          w: startRect.w + (goal.w - startRect.w) * ease,
          h: startRect.h + (goal.h - startRect.h) * ease,
        };
        currentRectRef.current = nextRect;
        applySpotlightGeometry(nextRect);
        if (t < 1) {
          animRafRef.current = requestAnimationFrame(tick);
        } else {
          animRafRef.current = null;
        }
      };
      animRafRef.current = requestAnimationFrame(tick);
    },
    [applySpotlightGeometry]
  );

  const positionTourCard = useCallback((targetRect: RectBox) => {
    const card = cardRef.current;
    const arrow = arrowRef.current;
    if (!card || !arrow) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 16;

    const cardRect = card.getBoundingClientRect();
    const cw = Math.min(cardRect.width || 360, vw - margin * 2);
    const ch = cardRect.height || 220;

    arrow.style.display = 'none';
    arrow.removeAttribute('data-side');

    const centerX = targetRect.x + targetRect.w / 2;
    const centerY = targetRect.y + targetRect.h / 2;

    if (vw < 640) {
      const left = Math.round((vw - cw) / 2);
      const spaceBelow = vh - (targetRect.y + targetRect.h + gap);
      const spaceAbove = targetRect.y - gap;
      let top: number;
      if (spaceBelow >= ch + margin || spaceBelow >= spaceAbove) {
        top = Math.min(vh - ch - margin, Math.max(margin, targetRect.y + targetRect.h + gap));
        if (targetRect.y + targetRect.h + gap + ch <= vh - margin) {
          arrow.setAttribute('data-side', 'top');
          arrow.style.display = 'block';
          arrow.style.top = '-7px';
          arrow.style.bottom = 'auto';
          arrow.style.right = 'auto';
          arrow.style.left = `${Math.max(18, Math.min(cw - 30, centerX - left - 6))}px`;
        }
      } else {
        top = Math.max(margin, targetRect.y - ch - gap);
        if (top + ch <= targetRect.y - 6) {
          arrow.setAttribute('data-side', 'bottom');
          arrow.style.display = 'block';
          arrow.style.top = 'auto';
          arrow.style.bottom = '-7px';
          arrow.style.right = 'auto';
          arrow.style.left = `${Math.max(18, Math.min(cw - 30, centerX - left - 6))}px`;
        }
      }
      card.style.transform = `translate3d(${left}px,${Math.round(top)}px,0)`;
      return;
    }

    const spaceBelow = vh - (targetRect.y + targetRect.h) - gap - margin;
    const spaceAbove = targetRect.y - gap - margin;
    const spaceRight = vw - (targetRect.x + targetRect.w) - gap - margin;
    const spaceLeft = targetRect.x - gap - margin;

    let side: 'bottom' | 'top' | 'right' | 'left' = 'bottom';
    if (spaceBelow >= ch) side = 'bottom';
    else if (spaceAbove >= ch) side = 'top';
    else if (spaceRight >= cw) side = 'right';
    else if (spaceLeft >= cw) side = 'left';
    else side = spaceBelow >= spaceAbove ? 'bottom' : 'top';

    let left = 0;
    let top = 0;

    if (side === 'bottom') {
      top = Math.min(vh - ch - margin, targetRect.y + targetRect.h + gap);
      left = Math.max(margin, Math.min(vw - cw - margin, centerX - cw / 2));
      if (top >= targetRect.y + targetRect.h + 4) {
        arrow.setAttribute('data-side', 'top');
        arrow.style.display = 'block';
        arrow.style.top = '-7px';
        arrow.style.bottom = 'auto';
        arrow.style.right = 'auto';
        arrow.style.left = `${Math.max(20, Math.min(cw - 32, centerX - left - 6))}px`;
      }
    } else if (side === 'top') {
      top = Math.max(margin, targetRect.y - ch - gap);
      left = Math.max(margin, Math.min(vw - cw - margin, centerX - cw / 2));
      if (top + ch <= targetRect.y - 4) {
        arrow.setAttribute('data-side', 'bottom');
        arrow.style.display = 'block';
        arrow.style.top = 'auto';
        arrow.style.bottom = '-7px';
        arrow.style.right = 'auto';
        arrow.style.left = `${Math.max(20, Math.min(cw - 32, centerX - left - 6))}px`;
      }
    } else if (side === 'right') {
      left = Math.min(vw - cw - margin, targetRect.x + targetRect.w + gap);
      top = Math.max(margin, Math.min(vh - ch - margin, centerY - ch / 2));
      arrow.setAttribute('data-side', 'left');
      arrow.style.display = 'block';
      arrow.style.left = '-7px';
      arrow.style.right = 'auto';
      arrow.style.bottom = 'auto';
      arrow.style.top = `${Math.max(20, Math.min(ch - 32, centerY - top - 6))}px`;
    } else {
      left = Math.max(margin, targetRect.x - cw - gap);
      top = Math.max(margin, Math.min(vh - ch - margin, centerY - ch / 2));
      arrow.setAttribute('data-side', 'right');
      arrow.style.display = 'block';
      arrow.style.left = 'auto';
      arrow.style.right = '-7px';
      arrow.style.bottom = 'auto';
      arrow.style.top = `${Math.max(20, Math.min(ch - 32, centerY - top - 6))}px`;
    }

    card.style.transform = `translate3d(${Math.round(left)}px,${Math.round(top)}px,0)`;
  }, []);

  const measureAndSync = useCallback(
    (instant: boolean) => {
      const el = resolveTourTarget(currentStep);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const rect: RectBox = { x: r.left, y: r.top, w: r.width, h: r.height };
      const isFirstPlace = !currentRectRef.current;

      if (instant || isFirstPlace) {
        if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
        currentRectRef.current = rect;
        applySpotlightGeometry(rect);
        if (cardRef.current) {
          cardRef.current.style.transition = 'none';
          positionTourCard(rect);
          void cardRef.current.offsetWidth;
          cardRef.current.style.transition = '';
        }
      } else {
        animateSpotlightTo(rect);
        positionTourCard(rect);
      }
    },
    [currentStep, animateSpotlightTo, applySpotlightGeometry, positionTourCard]
  );

  // Reset state on tour open/close
  useEffect(() => {
    if (!tourKey) {
      setVisible(false);
      currentRectRef.current = null;
      return;
    }
    setStepIndex(0);
    currentRectRef.current = null;
    const raf = requestAnimationFrame(() => {
      setVisible(true);
      nextBtnRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [tourKey]);

  // Measure and scroll when active step changes
  useEffect(() => {
    if (!tourKey || !currentStep) return;
    const el = resolveTourTarget(currentStep);
    if (!el) return;

    const r = el.getBoundingClientRect();
    const outOfView = r.top < 72 || r.bottom > window.innerHeight - 160;
    if (outOfView) {
      el.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    }

    const syncRaf = requestAnimationFrame(() => {
      measureAndSync(false);
    });
    if (repositionTimerRef.current) window.clearTimeout(repositionTimerRef.current);
    repositionTimerRef.current = window.setTimeout(() => {
      measureAndSync(false);
    }, outOfView ? 380 : 120);

    return () => {
      cancelAnimationFrame(syncRaf);
      if (repositionTimerRef.current) window.clearTimeout(repositionTimerRef.current);
    };
  }, [tourKey, stepIndex, currentStep, measureAndSync]);

  // Keep spotlight synced on scroll, resize, and keyboard shortcuts
  useEffect(() => {
    if (!tourKey || !activeTour) return;

    const handleClose = () => {
      onClose();
      triggerRef.current?.focus({ preventScroll: true });
    };

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (stepIndex < totalSteps - 1) setStepIndex((i) => i + 1);
        else handleClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (stepIndex > 0) setStepIndex((i) => i - 1);
      }
    };

    const handleViewportChange = () => {
      if (scrollRafRef.current) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        measureAndSync(true);
      });
    };

    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('scroll', handleViewportChange, { passive: true, capture: true });

    return () => {
      document.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, { capture: true });
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [tourKey, activeTour, stepIndex, totalSteps, measureAndSync, onClose, triggerRef]);

  if (!tourKey || !activeTour || !currentStep) return null;

  const isLast = stepIndex === totalSteps - 1;
  const progress = (stepIndex + 1) / totalSteps;

  const handleCloseClick = () => {
    onClose();
    triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className={`tour-root ${visible ? 'is-open' : ''}`} aria-hidden={!visible}>
      <svg className="tour-overlay" aria-hidden="true">
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="#FFFFFF" />
            <rect ref={cutoutRef} x="0" y="0" width="0" height="0" rx="10" ry="10" fill="#000000" />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.62)"
          mask="url(#tour-spotlight-mask)"
        />
      </svg>

      <div ref={ringRef} className="tour-ring" aria-hidden="true">
        <span className="tour-bracket tour-bracket-tl" />
        <span className="tour-bracket tour-bracket-tr" />
        <span className="tour-bracket tour-bracket-bl" />
        <span className="tour-bracket tour-bracket-br" />
      </div>

      <div
        ref={cardRef}
        className="tour-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-desc"
      >
        <div ref={arrowRef} className="tour-arrow" aria-hidden="true" />
        <div className="h-1 w-full overflow-hidden rounded-t-[13px] bg-borderline/70">
          <div
            className="tour-progress-fill h-full w-full bg-primary"
            style={{ transform: `scaleX(${progress.toFixed(4)})` }}
          />
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-semibold tracking-wide text-primary tabular-nums">
              {activeTour.label} · Langkah {stepIndex + 1} dari {totalSteps}
            </p>
            <button
              type="button"
              aria-label="Tutup panduan"
              onClick={handleCloseClick}
              className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div key={`${tourKey}-${stepIndex}`} className="tour-step-content-enter mt-2">
            <h3 id="tour-title" className="text-base font-bold leading-snug text-ink">
              {currentStep.title}
            </h3>
            <p id="tour-desc" className="mt-1.5 text-sm leading-relaxed text-muted">
              {currentStep.desc}
            </p>
            {currentStep.tip && (
              <p className="mt-3 border-t border-borderline pt-2.5 text-xs leading-relaxed text-ink/80">
                Tip: {currentStep.tip}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center gap-1.5" role="tablist" aria-label="Langkah panduan">
            {activeTour.steps.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === stepIndex}
                aria-label={`Langkah ${i + 1} dari ${totalSteps}`}
                onClick={() => setStepIndex(i)}
                className={
                  i === stepIndex
                    ? 'h-1.5 w-6 rounded-full bg-primary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30'
                    : i < stepIndex
                      ? 'h-1.5 w-2 rounded-full bg-primary/45 transition-all hover:bg-primary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30'
                      : 'h-1.5 w-2 rounded-full bg-borderline transition-all hover:bg-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30'
                }
              />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-borderline pt-3.5">
            <button
              type="button"
              onClick={handleCloseClick}
              className={`whitespace-nowrap shrink-0 rounded px-1 py-1 text-xs font-semibold text-muted transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                isLast ? 'invisible' : ''
              }`}
            >
              Lewati
            </button>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Kembali
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                onClick={() => {
                  if (isLast) handleCloseClick();
                  else setStepIndex((i) => i + 1);
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <span>{isLast ? 'Selesai' : 'Lanjut'}</span>
                {!isLast && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <p className="mt-2.5 hidden text-center text-[11px] text-muted sm:block">
            Gunakan tombol panah ← → untuk berpindah · Esc untuk menutup
          </p>
        </div>
      </div>
    </div>
  );
}
