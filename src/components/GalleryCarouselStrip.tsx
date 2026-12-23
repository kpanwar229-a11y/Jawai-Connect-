import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { JAWAI_GALLERY_PHOTOS } from '../data/gallery';

interface GalleryCarouselStripProps {
  onNavigate: (path: string) => void;
}

export function GalleryCarouselStrip({ onNavigate }: GalleryCarouselStripProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const pauseUntilRef = useRef<number>(0);
  const dragRef = useRef<{ active: boolean; startX: number; startScrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const total = JAWAI_GALLERY_PHOTOS.length;

  // Observe visibility so auto-slide only runs while on-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Measure horizontal scroll step (one card width + gap)
  const getStepWidth = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 320;
    const firstCard = track.querySelector<HTMLElement>('[data-gallery-card]');
    if (!firstCard) return 320;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '16') || 16;
    return firstCard.getBoundingClientRect().width + gap;
  }, []);

  const scrollToStep = useCallback(
    (direction: -1 | 1) => {
      const track = trackRef.current;
      if (!track) return;
      const step = getStepWidth();
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

      if (direction === 1 && track.scrollLeft >= maxScroll - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else if (direction === -1 && track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: direction * step, behavior: 'smooth' });
      }
    },
    [getStepWidth]
  );

  // Sync active slide indicator on native swipe/scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const step = getStepWidth();
        if (step <= 0) return;
        const idx = Math.round(track.scrollLeft / step);
        const clamped = Math.max(0, Math.min(total - 1, idx));
        setActiveIndex(clamped);
      });
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [getStepWidth, total]);

  // Smooth auto-slide timer (respects reduced motion, visibility, hover & recent swipe)
  useEffect(() => {
    if (!isPlaying || !isInView || isHovered || isDragging) return undefined;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      if (Date.now() < pauseUntilRef.current) return;
      scrollToStep(1);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [isPlaying, isInView, isHovered, isDragging, scrollToStep]);

  const postponeAutoSlide = () => {
    pauseUntilRef.current = Date.now() + 6000;
  };

  // Mouse click-and-drag support on desktop
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    postponeAutoSlide();
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || e.pointerType !== 'mouse') return;
    const track = trackRef.current;
    if (!track) return;
    const delta = e.clientX - dragRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragRef.current.moved = true;
    }
    track.scrollLeft = dragRef.current.startScrollLeft - delta;
  };

  const endPointerDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    // Keep moved flag briefly so click handler knows a drag just happened
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 60);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (dragRef.current.moved) return;
    onNavigate('/gallery');
  };

  const progressPct = total > 1 ? ((activeIndex + 1) / total) * 100 : 100;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="jawai-gallery-preview-heading"
      className="jc-defer-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16 border-b border-[#DDD6C9]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        endPointerDrag();
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-[#1C3B2E]">
            {total} Original Regional Visuals · Swipe or auto-slide
          </p>
          <h2
            id="jawai-gallery-preview-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            Explore Jawai Photo Gallery
          </h2>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Gallery carousel controls">
            <button
              type="button"
              onClick={() => {
                postponeAutoSlide();
                scrollToStep(-1);
              }}
              aria-label="Previous gallery photos"
              className="w-9 h-9 rounded-full border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
              aria-pressed={!isPlaying}
              className="w-9 h-9 rounded-full border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                postponeAutoSlide();
                scrollToStep(1);
              }}
              aria-label="Next gallery photos"
              className="w-9 h-9 rounded-full border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E] hover:border-[#1C3B2E] hover:bg-[#E8EFEA] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/gallery');
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline whitespace-nowrap"
          >
            <span>View all {total}</span>
            <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Horizontal swipeable + auto-sliding gallery track */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
        onTouchStart={postponeAutoSlide}
        onWheel={postponeAutoSlide}
        role="region"
        aria-roledescription="carousel"
        aria-label="Jawai regional photo gallery"
        className={`jc-no-scrollbar flex gap-4 overflow-x-auto pb-2 touch-pan-x select-none ${
          isDragging ? 'cursor-grabbing' : 'snap-x snap-mandatory cursor-grab'
        }`}
      >
        {JAWAI_GALLERY_PHOTOS.map((photo) => (
          <a
            key={photo.id}
            data-gallery-card
            href="/gallery"
            onClick={handleCardClick}
            draggable={false}
            className="group jc-card-hover snap-start shrink-0 w-[84%] sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-48px)/4)] relative aspect-[4/3] rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#EFEAE0] block"
          >
            <img
              src={photo.src}
              alt={photo.titleEn}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              draggable={false}
              referrerPolicy="no-referrer"
              className="jc-img-zoom w-full h-full object-cover pointer-events-none"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/88 via-[#1A1D1B]/38 to-transparent p-4">
              <p className="text-[11px] text-[#D6A461] font-medium truncate">{photo.locationEn}</p>
              <p className="font-serif text-base text-[#FDFCF9] mt-0.5 leading-snug line-clamp-2">
                {photo.titleEn}
              </p>
            </div>
          </a>
        ))}
      </div>

      {/* Subtle progress bar + counter */}
      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1 h-1 rounded-full bg-[#E5DFD3] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#1C3B2E] transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(4, progressPct))}%` }}
          />
        </div>
        <span className="font-mono text-xs text-[#4C524E] tabular-nums shrink-0">
          {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
    </section>
  );
}
