import { useEffect, useMemo, useState } from 'react';
import {
  Binoculars,
  Bird,
  Camera,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Expand,
  Landmark,
  MapPin,
  Tent,
  X,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  JAWAI_GALLERY_PHOTOS,
  type GalleryCategory,
} from '../data/gallery';
import { getRouteSeoData } from '../data/seoRoutes';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { InquiryBox } from '../components/InquiryBox';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';

interface GalleryPageProps {
  onNavigate: (path: string) => void;
}

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useSeo(getRouteSeoData('/gallery', window.location.origin));

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return JAWAI_GALLERY_PHOTOS;
    return JAWAI_GALLERY_PHOTOS.filter((photo) => photo.category === activeCategory);
  }, [activeCategory]);

  const activePhoto =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < filteredPhotos.length
      ? filteredPhotos[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, filteredPhotos.length]);

  const handleCategoryChange = (cat: GalleryCategory) => {
    setActiveCategory(cat);
    setLightboxIndex(null);
  };

  const countForCategory = (cat: GalleryCategory) =>
    cat === 'all'
      ? JAWAI_GALLERY_PHOTOS.length
      : JAWAI_GALLERY_PHOTOS.filter((p) => p.category === cat).length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
      {/* Header & Breadcrumbs */}
      <div>
        <Breadcrumbs
          items={[
            { label: t.nav.home, path: '/' },
            { label: 'Jawai Gallery' },
          ]}
          onNavigate={onNavigate}
          className="mb-5"
        />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {JAWAI_GALLERY_PHOTOS.length} Original, Copyright-Free Regional Visuals · Jawai, Rajasthan
              </span>
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
              Experience Jawai in Frames
            </h1>
            <p className="text-base text-[#4C524E] leading-relaxed">
              Golden dawns over Jawai Dam, ancient granite boulder domes in Bera, wild leopards, winter migratory birds, Rabari village life, and starry Marwar nights.
            </p>
          </div>

          <a
            href="/map"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/map');
            }}
            className="jc-btn-hover h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>Explore Jawai Live Map</span>
          </a>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div
        role="tablist"
        aria-label="Gallery categories"
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#DDD6C9]"
      >
        {GALLERY_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(cat.id)}
              className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1C3B2E] text-[#FDFCF9] transition-colors'
                  : 'jc-chip-hover border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E]'
              }`}
            >
              {cat.id === 'all' && <Camera className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              {cat.id === 'dam' && <Droplets className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              {cat.id === 'wildlife' && <Binoculars className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              {cat.id === 'birds' && <Bird className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              {cat.id === 'villages' && <Landmark className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              {cat.id === 'nights' && <Tent className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#1C3B2E]'}`} aria-hidden="true" />}
              <span>{cat.labelEn}</span>
              <span className={active ? 'text-[#EFEAE0]/80' : 'text-[#4C524E]/75'}>
                ({countForCategory(cat.id)})
              </span>
            </button>
          );
        })}
      </div>

      {/* Photo Grid */}
      <div
        key={activeCategory}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredPhotos.map((photo, index) => (
          <figure
            key={photo.id}
            style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            className="jc-gallery-item-enter group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`View full photo: ${photo.titleEn}`}
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C3B2E]"
            >
              <img
                src={photo.src}
                alt={photo.titleEn}
                loading={index < 6 ? 'eager' : 'lazy'}
                decoding="async"
                className="jc-img-zoom w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-[#1A1D1B]/70 text-[#FDFCF9] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Expand className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/75 via-[#1A1D1B]/25 to-transparent px-4 py-3">
                <p className="text-[11px] text-[#EFEAE0] inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#D6A461] shrink-0" aria-hidden="true" />
                  <span>{photo.locationEn}</span>
                </p>
              </div>
            </button>

            <figcaption className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2">
              <div className="space-y-1.5">
                <h2 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors leading-snug">
                  {photo.titleEn}
                </h2>
                <p className="text-sm text-[#4C524E] leading-relaxed">
                  {photo.captionEn}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Honest Visual Source Note */}
      <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-5 py-4 text-xs text-[#4C524E] leading-relaxed">
        Note: All {JAWAI_GALLERY_PHOTOS.length} images in this gallery are original, non-copyrighted regional Jawai scenery visuals created for JAWAI CONNECT to showcase the landscape, wildlife, and heritage of the Jawai region—not scraped or private hotel photographs.
      </div>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* Embedded Visitor Inquiry Box */}
      <InquiryBox id="gallery-inquiry" />

      {/* Accessible Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.titleEn}
          className="fixed inset-0 z-50 bg-[#1A1D1B]/95 flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 text-[#EFEAE0]"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-mono tabular-nums text-[#C7C2B8]">
              {lightboxIndex + 1} / {filteredPhotos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
              className="w-11 h-11 rounded-lg border border-[#3C423E] bg-[#262B28] text-[#FDFCF9] hover:bg-[#343A36] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Image Stage */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                )
              }
              aria-label="Previous photo"
              className="hidden sm:inline-flex w-11 h-11 rounded-lg border border-[#3C423E] bg-[#262B28]/90 text-[#FDFCF9] hover:bg-[#343A36] items-center justify-center shrink-0 mr-4 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.titleEn}
              className="jc-lightbox-enter max-h-[70vh] max-w-full w-auto object-contain rounded-xl border border-[#2E3330]"
            />

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
              }
              aria-label="Next photo"
              className="hidden sm:inline-flex w-11 h-11 rounded-lg border border-[#3C423E] bg-[#262B28]/90 text-[#FDFCF9] hover:bg-[#343A36] items-center justify-center shrink-0 ml-4 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Caption & Mobile Controls */}
          <div
            className="max-w-3xl mx-auto w-full space-y-3 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs text-[#D6A461] font-medium">
              {activePhoto.locationEn}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl text-[#FDFCF9]">
              {activePhoto.titleEn}
            </h3>
            <p className="text-sm text-[#C7C2B8] leading-relaxed">
              {activePhoto.captionEn}
            </p>

            <div className="flex sm:hidden items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                  )
                }
                className="h-11 px-4 rounded-lg border border-[#3C423E] bg-[#262B28] text-[#FDFCF9] text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                }
                className="h-11 px-4 rounded-lg border border-[#3C423E] bg-[#262B28] text-[#FDFCF9] text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
