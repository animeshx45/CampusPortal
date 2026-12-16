import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

/**
 * Clean, minimal half-width slideshow:
 * Poster image stays completely uncluttered; title + action sit cleanly in a slim footer bar.
 */
export default function BannerSlider({
  slides = [],
  sectionTag = 'Featured',
  fallbackIcon: FallbackIcon,
  fallbackRoute = '/',
  fallbackLabel = 'View All',
  autoPlayMs = 4000,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, slides.length, autoPlayMs]);

  if (slides.length === 0) return null;

  const activeSlide = slides[currentIndex] || slides[0];

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div
      className="syncra-card overflow-hidden group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Clean Poster Viewport */}
      <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-zinc-100 dark:bg-[#050507]">
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {slides.map((slide) => (
            <div key={slide.id} className="w-full h-full shrink-0">
              {slide.imageUrl ? (
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-zinc-100 to-zinc-200/70 dark:from-[#111113] dark:to-[#050507] flex flex-col items-center justify-center gap-2 px-6 text-center">
                  {FallbackIcon && (
                    <FallbackIcon className="w-8 h-8 text-slate-400 dark:text-neutral-600" />
                  )}
                  <p className="text-[14px] font-semibold text-slate-700 dark:text-neutral-200 truncate max-w-full">
                    {slide.title}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Minimal Tag Top-Left */}
        <span className="absolute top-2.5 left-3 px-2.5 py-0.5 rounded-full text-[10.5px] font-medium bg-black/55 text-white backdrop-blur-sm">
          {sectionTag}
        </span>

        {/* Arrows & Dots */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Previous ${sectionTag}`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={`Next ${sectionTag}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Slim, Clean Footer Strip Below Poster */}
      <div className="px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-slate-900 truncate">
            {activeSlide.title}
          </p>
          {activeSlide.subtitle && (
            <p className="text-[11.5px] text-slate-500 truncate">{activeSlide.subtitle}</p>
          )}
        </div>

        <div className="shrink-0">
          {activeSlide.actionUrl ? (
            <a
              href={activeSlide.actionUrl}
              target="_blank"
              rel="noreferrer"
              className="syncra-btn-secondary h-[30px] px-3 text-[12px]"
            >
              {activeSlide.actionLabel || 'Open'}
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <Link to={fallbackRoute} className="syncra-btn-secondary h-[30px] px-3 text-[12px]">
              {fallbackLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
