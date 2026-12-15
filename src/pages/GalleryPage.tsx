import { useEffect, useMemo, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Expand, MapPin, X } from 'lucide-react';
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
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useSeo(getRouteSeoData('/gallery', window.location.origin, lang));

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
            { label: isHi ? 'जवाई गैलरी' : 'Jawai Gallery' },
          ]}
          onNavigate={onNavigate}
          className="mb-5"
        />

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-[#1C3B2E] inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isHi
                  ? `${JAWAI_GALLERY_PHOTOS.length} मूल, कॉपीराइट-मुक्त क्षेत्रीय दृश्य · जवाई, राजस्थान`
                  : `${JAWAI_GALLERY_PHOTOS.length} Original, Copyright-Free Regional Visuals · Jawai, Rajasthan`}
              </span>
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
              {isHi
                ? 'जवाई की सुंदरता देखें — फोटो गैलरी'
                : 'Experience Jawai in Frames'}
            </h1>
            <p className="text-base text-[#4C524E] leading-relaxed">
              {isHi
                ? 'जवाई बांध के सुनहरे सूर्योदय, बेरा की ग्रेनाइट पहाड़ियां, लेपर्ड, सर्दियों के प्रवासी पक्षी, रबारी ग्रामीण संस्कृति और तारों भरी रातें — राजस्थान के इस शांत रत्न की झलकियां।'
                : 'Golden dawns over Jawai Dam, ancient granite boulder domes in Bera, wild leopards, winter migratory birds, Rabari village life, and starry Marwar nights.'}
            </p>
          </div>

          <a
            href="/map"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/map');
            }}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start lg:self-end"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'जवाई लाइव मैप देखें' : 'Explore Jawai Live Map'}</span>
          </a>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div
        role="tablist"
        aria-label={isHi ? 'गैलरी श्रेणियां' : 'Gallery categories'}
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
              className={`h-10 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                  : 'border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1A1D1B]'
              }`}
            >
              {isHi ? cat.labelHi : cat.labelEn}{' '}
              <span className={active ? 'text-[#EFEAE0]/80' : 'text-[#4C524E]/75'}>
                ({countForCategory(cat.id)})
              </span>
            </button>
          );
        })}
      </div>

      {/* Photo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPhotos.map((photo, index) => (
          <figure
            key={photo.id}
            className="group rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col hover:border-[#1C3B2E] transition-colors"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`${isHi ? 'बड़ा दृश्य देखें' : 'View full photo'}: ${
                isHi ? photo.titleHi : photo.titleEn
              }`}
              className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C3B2E]"
            >
              <img
                src={photo.src}
                alt={isHi ? photo.titleHi : photo.titleEn}
                loading={index < 6 ? 'eager' : 'lazy'}
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-[#1A1D1B]/65 text-[#FDFCF9] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Expand className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/75 via-[#1A1D1B]/25 to-transparent px-4 py-3">
                <p className="text-[11px] text-[#EFEAE0] inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#D6A461] shrink-0" aria-hidden="true" />
                  <span>{isHi ? photo.locationHi : photo.locationEn}</span>
                </p>
              </div>
            </button>

            <figcaption className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2">
              <div className="space-y-1.5">
                <h2 className="font-serif text-lg font-medium text-[#1A1D1B] leading-snug">
                  {isHi ? photo.titleHi : photo.titleEn}
                </h2>
                <p className="text-sm text-[#4C524E] leading-relaxed">
                  {isHi ? photo.captionHi : photo.captionEn}
                </p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Honest Visual Source Note */}
      <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-5 py-4 text-xs text-[#4C524E] leading-relaxed">
        {isHi
          ? 'नोट: इस गैलरी में दिखाए गए सभी 24 दृश्य JAWAI CONNECT के लिए तैयार किए गए मूल, कॉपीराइट-मुक्त क्षेत्रीय जवाई चित्र हैं। यह किसी निजी होटल या रिसॉर्ट की कॉपी की गई तस्वीरें नहीं हैं।'
          : 'Note: All 24 images in this gallery are original, non-copyrighted regional Jawai scenery visuals created for JAWAI CONNECT to showcase the landscape, wildlife, and heritage of the Jawai region—not scraped or private hotel photographs.'}
      </div>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* Embedded Visitor Inquiry Box */}
      <InquiryBox id="gallery-inquiry" />

      {/* Accessible Fullscreen Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isHi ? activePhoto.titleHi : activePhoto.titleEn}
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
              aria-label={isHi ? 'बंद करें' : 'Close photo viewer'}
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
              aria-label={isHi ? 'पिछली फ़ोटो' : 'Previous photo'}
              className="hidden sm:inline-flex w-11 h-11 rounded-lg border border-[#3C423E] bg-[#262B28]/90 text-[#FDFCF9] hover:bg-[#343A36] items-center justify-center shrink-0 mr-4 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={activePhoto.src}
              alt={isHi ? activePhoto.titleHi : activePhoto.titleEn}
              className="max-h-[70vh] max-w-full w-auto object-contain rounded-xl border border-[#2E3330]"
            />

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
              }
              aria-label={isHi ? 'अगली फ़ोटो' : 'Next photo'}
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
              {isHi ? activePhoto.locationHi : activePhoto.locationEn}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl text-[#FDFCF9]">
              {isHi ? activePhoto.titleHi : activePhoto.titleEn}
            </h3>
            <p className="text-sm text-[#C7C2B8] leading-relaxed">
              {isHi ? activePhoto.captionHi : activePhoto.captionEn}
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
                <span>{isHi ? 'पिछली' : 'Prev'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                }
                className="h-11 px-4 rounded-lg border border-[#3C423E] bg-[#262B28] text-[#FDFCF9] text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{isHi ? 'अगली' : 'Next'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
