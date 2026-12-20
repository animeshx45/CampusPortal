import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';

const TOUR_STEPS = [
  {
    selector: '[data-tour="events"]',
    title: 'Events',
    description: 'Browse workshops, hackathons, and fests. Click any card for full details.',
  },
  {
    selector: '[data-tour="clubs"]',
    title: 'Clubs',
    description: 'Explore campus clubs and connect with student coordinators.',
  },
  {
    selector: '[data-tour="placements"]',
    title: 'Placements',
    description: 'View live hiring drives with automatic branch and CGPA eligibility.',
  },
  {
    selector: '[data-tour="stats"]',
    title: 'Placement Stats',
    description: 'Compare company CTC packages and total student selections.',
  },
  {
    selector: '[data-tour="community"]',
    title: 'Community',
    description: 'Read and share interview experiences and prep tips with peers.',
  },
  {
    selector: '[data-tour="search"]',
    title: 'Quick Search',
    description: 'Press / or Ctrl+K anytime to search events, drives, and clubs.',
  },
  {
    selector: '[data-tour="notifications"]',
    title: 'Live Alerts',
    description: 'Get instant notifications when new events or drives are posted.',
  },
  {
    selector: '[data-tour="ask-ai"]',
    title: 'CampusPortal AI',
    description: 'Ask about eligibility, upcoming events, or placement stats anytime.',
  },
];

const POPOVER_WIDTH = 288;
const POPOVER_HEIGHT_ESTIMATE = 148;
const VIEWPORT_MARGIN = 12;
const SPOTLIGHT_PAD = 6;

export default function OnboardingTourModal({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const step = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const handleClose = useCallback(() => {
    setStepIndex(0);
    onClose();
  }, [onClose]);

  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector(step.selector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      setTargetRect(null);
      return;
    }
    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      bottom: rect.bottom,
      right: rect.right,
    });
  }, [isOpen, step.selector]);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    measureTarget();

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, measureTarget]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') {
        if (isLast) handleClose();
        else setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
      }
      if (e.key === 'ArrowLeft' && !isFirst) {
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, isFirst, isLast, handleClose]);

  if (!isOpen) return null;

  // Compute popover placement near the spotlighted target, or centered if hidden
  let popoverStyle;
  let arrowSide = null;
  let arrowLeft = 24;

  if (targetRect) {
    const placeAbove =
      targetRect.bottom + SPOTLIGHT_PAD + POPOVER_HEIGHT_ESTIMATE + 16 > viewport.height &&
      targetRect.top - SPOTLIGHT_PAD - POPOVER_HEIGHT_ESTIMATE - 16 > 0;

    const targetCenterX = targetRect.left + targetRect.width / 2;
    const rawLeft = targetCenterX - POPOVER_WIDTH / 2;
    const clampedLeft = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rawLeft, viewport.width - POPOVER_WIDTH - VIEWPORT_MARGIN)
    );

    arrowLeft = Math.max(
      16,
      Math.min(targetCenterX - clampedLeft - 5, POPOVER_WIDTH - 26)
    );

    if (placeAbove) {
      arrowSide = 'bottom';
      popoverStyle = {
        width: POPOVER_WIDTH,
        left: clampedLeft,
        bottom: viewport.height - targetRect.top + SPOTLIGHT_PAD + 10,
      };
    } else {
      arrowSide = 'top';
      popoverStyle = {
        width: POPOVER_WIDTH,
        left: clampedLeft,
        top: targetRect.bottom + SPOTLIGHT_PAD + 10,
      };
    }
  } else {
    popoverStyle = {
      width: Math.min(POPOVER_WIDTH, viewport.width - VIEWPORT_MARGIN * 2),
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
    };
  }

  return (
    <div className="fixed inset-0 z-[70] pointer-events-auto">
      {/* Backdrop: either spotlight cutout around target or soft dim when centered */}
      {targetRect ? (
        <div
          aria-hidden="true"
          className="fixed rounded-lg ring-2 ring-white/80 dark:ring-white/75 transition-all duration-300 ease-out pointer-events-none"
          style={{
            top: targetRect.top - SPOTLIGHT_PAD,
            left: targetRect.left - SPOTLIGHT_PAD,
            width: targetRect.width + SPOTLIGHT_PAD * 2,
            height: targetRect.height + SPOTLIGHT_PAD * 2,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.58)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-black/55 transition-opacity duration-200"
          onClick={handleClose}
        />
      )}

      {/* Click-blocker outside popover so user interacts with tour controls */}
      <div className="fixed inset-0" onClick={handleClose} />

      {/* Compact Floating Popover */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={step.title}
        onClick={(e) => e.stopPropagation()}
        style={popoverStyle}
        className="fixed z-[71] rounded-xl bg-white dark:bg-[#0E0E11] border border-zinc-200 dark:border-white/15 shadow-2xl p-3.5 transition-all duration-300 ease-out"
      >
        {arrowSide === 'top' && (
          <span
            aria-hidden="true"
            style={{ left: arrowLeft }}
            className="absolute -top-[5px] w-2.5 h-2.5 rotate-45 bg-white dark:bg-[#0E0E11] border-l border-t border-zinc-200 dark:border-white/15"
          />
        )}
        {arrowSide === 'bottom' && (
          <span
            aria-hidden="true"
            style={{ left: arrowLeft }}
            className="absolute -bottom-[5px] w-2.5 h-2.5 rotate-45 bg-white dark:bg-[#0E0E11] border-r border-b border-zinc-200 dark:border-white/15"
          />
        )}

        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <span className="text-[10.5px] font-semibold text-zinc-400 dark:text-zinc-500">
              {stepIndex + 1} / {TOUR_STEPS.length}
            </span>
            <h4 className="text-[13.5px] font-semibold text-zinc-950 dark:text-white leading-snug">
              {step.title}
            </h4>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close tour"
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="mt-1.5 text-[12px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {step.description}
        </p>

        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="text-[11.5px] font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
          >
            Skip
          </button>

          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="h-7 px-2.5 rounded-md border border-zinc-200 dark:border-white/15 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) handleClose();
                else setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
              }}
              className="h-7 px-2.5 rounded-md bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>{isLast ? 'Done' : 'Next'}</span>
              {!isLast && <ArrowRight className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
