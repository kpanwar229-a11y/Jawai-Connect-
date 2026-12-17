import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Pause, Play } from 'lucide-react';
import type { GuideSlideItem } from '../data/guideSlides';

interface GuidePhotoSliderProps {
  guideSlug: string;
  guideTitle: string;
  slides: GuideSlideItem[];
  className?: string;
}

const AUTO_ADVANCE_MS = 4200;

export function GuidePhotoSlider({
  guideSlug,
  guideTitle,
  slides,
  className = '',
}: GuidePhotoSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Reset to slide 0 whenever switching between the 21 guides
  useEffect(() => {
    setActiveIndex(0);
  }, [guideSlug]);

  // Respect user's OS reduced-motion preference on auto-slide
  useEffect(() => {
    if (!isAutoPlaying || isHovered || slides.length <= 1) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying, isHovered, slides.length]);

  if (slides.length === 0) return null;

  const safeIndex = activeIndex % slides.length;
  const current = slides[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <figure
      className={className}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`${guideTitle} — 5 topic visuals`}
    >
      {/* Main 16:9 Auto-Sliding Stage */}
      <div className="relative overflow-hidden rounded-xl border border-[#DDD6C9] bg-[#1A1D1B] aspect-[16/9]">
        {slides.map((slide, idx) => {
          const active = idx === safeIndex;
          const title = slide.titleEn;
          return (
            <img
              key={`${guideSlug}-${slide.id}`}
              src={slide.src}
              alt={`${guideTitle} — ${title}`}
              loading={idx <= 1 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              referrerPolicy="no-referrer"
              aria-hidden={!active}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                active ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Subtle Bottom Gradient for Caption Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1A1D1B]/85 via-[#1A1D1B]/40 to-transparent z-20 pointer-events-none"
        />

        {/* Top Bar: Minimal Counter + Auto-Slide Toggle */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[#1A1D1B]/65 backdrop-blur-xs text-[11px] font-medium text-[#FDFCF9] tabular-nums">
            {safeIndex + 1} / {slides.length} · Copyright-Free Visual
          </span>

          <button
            type="button"
            onClick={() => setIsAutoPlaying((v) => !v)}
            aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
            className="w-8 h-8 rounded-md bg-[#1A1D1B]/65 backdrop-blur-xs text-[#FDFCF9] hover:bg-[#1C3B2E] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isAutoPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Left / Right Manual Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-lg bg-[#1A1D1B]/60 hover:bg-[#1C3B2E] text-[#FDFCF9] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-lg bg-[#1A1D1B]/60 hover:bg-[#1C3B2E] text-[#FDFCF9] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Active Slide Overlay Title & Location */}
        <div className="absolute bottom-3 inset-x-3 sm:inset-x-4 z-30 flex items-end justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-[11px] font-medium text-[#EFEAE0] inline-flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#D6A461] shrink-0" aria-hidden="true" />
              <span className="truncate">{current.locationEn}</span>
            </p>
            <p className="font-serif text-sm sm:text-base font-medium text-[#FDFCF9] truncate">
              {current.titleEn}
            </p>
          </div>
        </div>
      </div>

      {/* 5 Clickable Thumbnail Selectors */}
      <div
        className="mt-2.5 grid grid-cols-5 gap-2"
        role="tablist"
        aria-label="Select guide visual"
      >
        {slides.map((slide, idx) => {
          const active = idx === safeIndex;
          const title = slide.titleEn;
          return (
            <button
              key={`thumb-${guideSlug}-${slide.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`${idx + 1}. ${title}`}
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-[16/9] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                active
                  ? 'border-[#1C3B2E] ring-2 ring-[#1C3B2E] opacity-100'
                  : 'border-[#DDD6C9] opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={slide.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Active Slide Editorial Caption */}
      <figcaption className="mt-2.5 text-xs text-[#4C524E] leading-relaxed">
        {current.captionEn}
      </figcaption>
    </figure>
  );
}
