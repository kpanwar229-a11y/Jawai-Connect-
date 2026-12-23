import { ArrowLeft, ArrowRight, Globe, MapPin, ShieldCheck } from 'lucide-react';
import { TOURISM_GUIDES, getGuideBySlug } from '../data/guides';
import { GUIDE_FAQS_BY_SLUG } from '../data/guideFaqs';
import { COUNTRY_GUIDES } from '../data/countryGuides';
import { getPublishedArticles } from '../data/articles';
import { JAWAI_VILLAGES } from '../data/villages';
import { getRouteSeoData } from '../data/seoRoutes';
import { getGuideSlides } from '../data/guideSlides';
import type { PlaceCategory, SearchArea, VillageArea } from '../types/osm';
import { GuidePhotoSlider } from '../components/GuidePhotoSlider';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { TopicMotionStrip, type TopicMotionVariant } from '../components/TopicMotionStrip';
import { TopicIcon } from '../components/TopicIcon';
import { PartnerAirHelpCard } from '../components/PartnerAirHelpCard';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { HighlightImportantText } from '../components/KeyFactText';

const GUIDE_MOTION_MAP: Record<string, { variant: TopicMotionVariant; label: string }> = {
  'about-jawai': { variant: 'camel', label: 'Jawai Hills & Village Heritage' },
  'jawai-dam-travel-guide': { variant: 'bird', label: 'Jawai Dam & Migratory Birds' },
  'best-time-to-visit': { variant: 'bird', label: 'Winter Birding & Safari Season' },
  'leopard-safari-guide': { variant: 'gypsy', label: '4×4 Open-Top Leopard Safari' },
  'nearby-villages': { variant: 'camel', label: 'Bera · Perwa · Sena · Bijapur' },
  'travel-safety-tips': { variant: 'car', label: 'Safe Daylight Transfers' },
  'jawai-hotels-resorts-stay': { variant: 'gypsy', label: 'Camp-to-Hill Safari Access' },
  'jawai-safari-camps': { variant: 'gypsy', label: 'Luxury Tented Safari Drives' },
  'jawai-wildlife-guide': { variant: 'bird', label: 'Granite Hills & Wetland Wildlife' },
  'international-travelers-jawai': { variant: 'airplane', label: 'International Flights to Rajasthan' },
  'jawai-3-day-itinerary': { variant: 'gypsy', label: '3-Day Safari & Dam Circuit' },
  'rajasthan-10-day-itinerary-jawai': { variant: 'airplane', label: 'DEL / BOM → UDR / JDH Loop' },
  'udaipur-to-jawai-jodhpur-circuit': { variant: 'bus', label: 'Udaipur · Ranakpur · Jawai · Jodhpur' },
  'jaipur-ranthambore-jawai-wildlife-circuit': { variant: 'gypsy', label: 'Wildlife Safari Circuit' },
  'ranakpur-kumbhalgarh-jawai-heritage-route': { variant: 'bus', label: 'Marble Temple & Fort Road Route' },
  'jodhpur-jaisalmer-jawai-desert-safari': { variant: 'bus', label: 'Desert & Granite Hills Route' },
  'jawai-vs-ranthambore-bandhavgarh-kabini': { variant: 'gypsy', label: 'Private 4×4 Reserve Comparison' },
  'india-2-week-itinerary-golden-triangle-jawai': { variant: 'airplane', label: 'Fly Golden Triangle → Jawai' },
  'solo-female-travel-rajasthan-jawai-safety': { variant: 'car', label: 'Private Pre-Booked Transfers' },
  'luxury-safari-camps-india-jawai-alternatives': { variant: 'gypsy', label: 'Private Tracker & Gypsy Drives' },
};

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface GuidePageProps {
  slug?: string;
  onNavigate: (path: string) => void;
  onOpenMapFocus: (area: SearchArea, category?: PlaceCategory) => void;
  onExploreVillage: (village: VillageArea) => void;
}

export function GuidePage({
  slug,
  onNavigate,
  onOpenMapFocus,
  onExploreVillage,
}: GuidePageProps) {
  const { t } = useLanguage();
  const guide = getGuideBySlug(slug || 'about-jawai') ?? TOURISM_GUIDES[0];
  const currentIndex = TOURISM_GUIDES.findIndex((g) => g.slug === guide.slug);
  const prevGuide = currentIndex > 0 ? TOURISM_GUIDES[currentIndex - 1] : null;
  const nextGuide =
    currentIndex < TOURISM_GUIDES.length - 1 ? TOURISM_GUIDES[currentIndex + 1] : null;

  useSeo(getRouteSeoData(`/guide/${guide.slug}`, window.location.origin));

  const chapterCurrent = String(currentIndex + 1).padStart(2, '0');
  const chapterTotal = String(TOURISM_GUIDES.length).padStart(2, '0');

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.nav.travelGuide, path: '/guide/about-jawai' },
          { label: guide.title },
        ]}
        onNavigate={onNavigate}
        className="mb-6"
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sidebar Chapter Index */}
        <aside
          aria-label="Tourism Guide chapters"
          className="lg:col-span-3 lg:sticky lg:top-24 space-y-6"
        >
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4">
            <h2 className="text-xs font-semibold text-[#1C3B2E] tracking-wide mb-3">
              {t.guideSection.sidebarTitle}
            </h2>
            <nav className="space-y-1">
              {TOURISM_GUIDES.map((item, idx) => {
                const active = item.slug === guide.slug;
                return (
                  <a
                    key={item.slug}
                    href={`/guide/${item.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/guide/${item.slug}`);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-start gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-[#1C3B2E] text-[#FDFCF9] font-medium'
                        : 'text-[#4C524E] hover:bg-[#E8EFEA]/80 hover:text-[#1C3B2E]'
                    }`}
                  >
                    <TopicIcon
                      topic={`${item.slug} ${item.title}`}
                      className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${active ? 'text-[#D6A461]' : 'text-[#C8A25A]'}`}
                    />
                    <span className="leading-snug">
                      <span className="tabular-nums opacity-70 mr-1 text-xs">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {item.title}
                    </span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-4 space-y-3">
            <p className="text-xs font-medium text-[#1C3B2E]">{t.guideSection.exploreLiveMap}</p>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              Inspect publicly listed hotels, camps, restaurants, and landmarks near{' '}
              {guide.mapFocus.label}.
            </p>
            <button
              type="button"
              onClick={() =>
                onOpenMapFocus(
                  {
                    label: guide.mapFocus.label,
                    lat: guide.mapFocus.lat,
                    lng: guide.mapFocus.lng,
                    zoom: guide.mapFocus.zoom,
                    radiusMeters: 25000,
                  },
                  guide.mapFocus.category ?? 'all'
                )
              }
              className="jc-btn-hover w-full px-3.5 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.guideSection.openLiveMapHere}</span>
            </button>
          </div>

          <AdsterraBannerSlot variant="skyscraper-160x300" className="hidden lg:flex" />
        </aside>

        {/* Main Editorial Article Column */}
        <article className="lg:col-span-9 max-w-3xl">
          <div className="space-y-4 pb-6 border-b border-[#DDD6C9]">
            <div className="text-xs text-[#4C524E] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-[#1C3B2E] font-medium">
                <TopicIcon topic={guide.slug} className="w-3.5 h-3.5 text-[#C8A25A] shrink-0" />
                <span>{guide.eyebrow}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Chapter {chapterCurrent} of {chapterTotal}</span>
              <span aria-hidden="true">·</span>
              <span>{guide.readingTime}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#1C3B2E] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Field-Verified · Updated Dec 2026
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
              {guide.title}
            </h1>
            <p className="text-base sm:text-lg text-[#4C524E] leading-relaxed">
              {guide.summary}
            </p>

            {/* In-Page Table of Contents (Encourages Google SERP Sitelink Jump Links) */}
            {guide.sections.length > 1 && (
              <nav
                aria-label="In this guide"
                className="pt-2 flex flex-wrap items-center gap-2 text-xs"
              >
                <span className="font-medium text-[#4C524E]">In this guide:</span>
                {guide.sections.map((section) => {
                  const secId = slugifyHeading(section.heading);
                  return (
                    <a
                      key={secId}
                      href={`#${secId}`}
                      className="jc-chip-hover px-2.5 py-1 rounded-md border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E]"
                    >
                      {section.heading}
                    </a>
                  );
                })}
                {GUIDE_FAQS_BY_SLUG[guide.slug] && (
                  <a
                    href="#guide-faqs"
                    className="jc-chip-hover px-2.5 py-1 rounded-md border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E]"
                  >
                    FAQs
                  </a>
                )}
              </nav>
            )}
          </div>

          <GuidePhotoSlider
            guideSlug={guide.slug}
            guideTitle={guide.title}
            slides={getGuideSlides(guide.slug)}
            className="mt-8"
          />

          {/* Topic-matched subtle running micro-animation */}
          {guide.slug === 'how-to-reach' ? (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <TopicMotionStrip variant="airplane" label="By Air" compact />
              <TopicMotionStrip variant="train" label="By Train" compact />
              <TopicMotionStrip variant="bus" label="By Bus / Road" compact />
            </div>
          ) : GUIDE_MOTION_MAP[guide.slug] ? (
            <TopicMotionStrip
              variant={GUIDE_MOTION_MAP[guide.slug].variant}
              label={GUIDE_MOTION_MAP[guide.slug].label}
              compact
              className="mt-6"
            />
          ) : null}

          {guide.practicalNotes && guide.practicalNotes.length > 0 && (
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5">
              {guide.practicalNotes.map((note) => (
                <div key={note.label}>
                  <dt className="text-xs font-medium text-[#4C524E]">{note.label}</dt>
                  <dd className="text-sm font-medium text-[#1A1D1B] mt-0.5">
                    <HighlightImportantText text={note.value} maxHighlights={3} />
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-10 space-y-9">
            {guide.sections.map((section) => {
              const secId = slugifyHeading(section.heading);
              return (
                <section key={section.heading} id={secId} className="scroll-mt-24 space-y-4">
                  <h2 className="font-serif text-2xl font-medium text-[#1A1D1B] flex items-center gap-2.5">
                    <TopicIcon topic={`${section.heading} ${guide.slug}`} className="w-5 h-5 text-[#C8A25A] shrink-0" />
                    <span>{section.heading}</span>
                  </h2>
                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-[15px] sm:text-base text-[#1A1D1B]/90 leading-[1.75]"
                    >
                      <HighlightImportantText text={paragraph} maxHighlights={4} />
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-2.5 pl-5 list-disc text-[15px] text-[#1A1D1B]/90 leading-relaxed">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={bIdx}>
                          <HighlightImportantText text={bullet} maxHighlights={3} />
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          {(['how-to-reach', 'international-travelers-jawai', 'india-2-week-itinerary-golden-triangle-jawai', 'rajasthan-10-day-itinerary-jawai'].includes(guide.slug)) && (
            <div className="mt-10">
              <PartnerAirHelpCard contextLabel="Flight Delays & Missed Connections · Partner Link" />
            </div>
          )}

          {/* Dedicated Country-Specific Planning Strip (All Guides) */}
          <section className="mt-10 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#1C3B2E]">
              <Globe className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-serif text-lg font-medium text-[#1A1D1B]">
                Country-Specific Jawai Planning Guides (Flights, Visas &amp; Local Currency)
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {COUNTRY_GUIDES.map((c) => (
                <a
                  key={c.slug}
                  href={`/${c.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/${c.slug}`);
                  }}
                  className="group jc-chip-hover rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] px-3.5 py-2.5 text-xs font-medium text-[#1C3B2E] flex items-center justify-between gap-2"
                >
                  <span>
                    {c.shortLabel} ({c.currencyCode})
                  </span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>

          <div className="mt-10">
            <AdsterraBannerSlot variant="responsive-leaderboard" />
          </div>

          {/* Featured Snippet & People-Also-Ask FAQ Section (Synced with FAQPage JSON-LD) */}
          {GUIDE_FAQS_BY_SLUG[guide.slug] && (
            <section
              id="guide-faqs"
              className="mt-10 pt-8 border-t border-[#DDD6C9] scroll-mt-24 space-y-4"
            >
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {GUIDE_FAQS_BY_SLUG[guide.slug].map((faq) => (
                  <details
                    key={faq.question}
                    open
                    className="jc-faq-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:p-5"
                  >
                    <summary className="cursor-pointer list-none font-serif text-base sm:text-lg font-medium text-[#1A1D1B] hover:text-[#1C3B2E] transition-colors">
                      {faq.question}
                    </summary>
                    <p className="mt-2 text-sm sm:text-[15px] text-[#4C524E] leading-relaxed">
                      <HighlightImportantText text={faq.answer} maxHighlights={4} />
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <div className="mt-10">
            <AdsterraBannerSlot variant="rect-300x250" />
          </div>

          {/* Interactive Village Directory inside Nearby Villages Guide */}
          {guide.slug === 'nearby-villages' && (
            <section className="mt-10 pt-8 border-t border-[#DDD6C9] space-y-4">
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                {t.guideSection.jumpToVillages}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {JAWAI_VILLAGES.map((village) => (
                  <div
                    key={village.slug}
                    className="jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-[#4C524E]">{village.distanceFromDam}</p>
                      <h3 className="font-serif text-lg font-medium text-[#1A1D1B] mt-0.5">
                        {village.name}
                      </h3>
                      <p className="text-sm text-[#4C524E] mt-1 leading-relaxed">
                        {village.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onExploreVillage(village)}
                      className="text-xs font-medium text-[#1C3B2E] hover:underline self-start cursor-pointer"
                    >
                      {t.guideSection.searchOsmNear} {village.name}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Travel Articles (Internal Topic-Cluster Linking) */}
          {(() => {
            const matchingArticles = getPublishedArticles().filter(
              (a) => a.relatedGuideSlug === guide.slug
            );
            if (matchingArticles.length === 0) return null;
            return (
              <section className="mt-10 pt-8 border-t border-[#DDD6C9] space-y-4">
                <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  Related Travel Articles
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {matchingArticles.map((art) => (
                    <a
                      key={art.slug}
                      href={`/articles/${art.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/articles/${art.slug}`);
                      }}
                      className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 block space-y-1.5"
                    >
                      <p className="text-xs text-[#1C3B2E] font-medium">
                        {art.topic} · {art.readingTime}
                      </p>
                      <h3 className="font-serif text-base font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                        {art.title}
                      </h3>
                      <p className="text-xs text-[#4C524E] line-clamp-2">{art.excerpt}</p>
                    </a>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Previous / Next Chapter Pagination */}
          <nav
            aria-label="Guide chapter navigation"
            className="mt-12 pt-6 border-t border-[#DDD6C9] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
          >
            {prevGuide ? (
              <a
                href={`/guide/${prevGuide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/guide/${prevGuide.slug}`);
                }}
                className="group jc-card-hover text-left rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:max-w-xs"
              >
                <span className="text-xs text-[#4C524E] inline-flex items-center gap-1">
                  <ArrowLeft className="jc-arrow-left w-3.5 h-3.5" aria-hidden="true" />
                  {t.guideSection.prevChapter}
                </span>
                <p className="font-serif text-base font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors mt-1">
                  {prevGuide.title}
                </p>
              </a>
            ) : (
              <div />
            )}

            {nextGuide && (
              <a
                href={`/guide/${nextGuide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/guide/${nextGuide.slug}`);
                }}
                className="group jc-card-hover text-left sm:text-right rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 sm:max-w-xs"
              >
                <span className="text-xs text-[#4C524E] inline-flex items-center sm:justify-end gap-1">
                  {t.guideSection.nextChapter}
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <p className="font-serif text-base font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors mt-1">
                  {nextGuide.title}
                </p>
              </a>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
