import {
  ArrowRight,
  Car,
  CheckCircle2,
  Compass,
  MapPin,
  Plane,
  ShieldCheck,
  Train,
  Wallet,
} from 'lucide-react';
import type { VillageArea } from '../types/osm';
import {
  VILLAGE_LANDING_PROFILES,
  getVillageCoordinates,
  getVillageLandingBySlug,
} from '../data/villageLandingPages';
import { GUIDE_INDEX } from '../data/guideIndex';
import { getRouteSeoData } from '../data/seoRoutes';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LandscapeFigure } from '../components/LandscapeFigure';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { HighlightImportantText, KeyFact } from '../components/KeyFactText';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';

interface VillageLandingPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onExploreVillage: (village: VillageArea) => void;
}

export function VillageLandingPage({
  slug,
  onNavigate,
  onExploreVillage,
}: VillageLandingPageProps) {
  const { t } = useLanguage();
  const profile = getVillageLandingBySlug(slug) ?? VILLAGE_LANDING_PROFILES[0];
  const villageCoords = getVillageCoordinates(profile.slug);

  useSeo(getRouteSeoData(`/stays/${profile.slug}`, window.location.origin));

  const nearbyProfiles = profile.nearbySlugs
    .map((s) => getVillageLandingBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedGuides = profile.relatedGuideSlugs
    .map((gSlug) => GUIDE_INDEX.find((g) => g.slug === gSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: 'Live Map', path: '/map' },
          { label: profile.name },
        ]}
        onNavigate={onNavigate}
        className="mb-6"
      />

      <article className="space-y-10 max-w-5xl">
        {/* Hero Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1C3B2E]">
            <MapPin className="w-3.5 h-3.5 text-[#C8A25A] shrink-0" aria-hidden="true" />
            <span>{profile.eyebrow}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Field-Verified · Updated Dec 2026
            </span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,4vw,3.15rem)] font-medium leading-[1.12] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {profile.h1}
          </h1>

          <p className="text-base sm:text-lg text-[#4C524E] leading-relaxed max-w-3xl">
            <HighlightImportantText text={profile.introSummary} maxHighlights={3} />
          </p>

          {/* Primary Action Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {villageCoords && (
              <button
                type="button"
                onClick={() => onExploreVillage(villageCoords)}
                className="jc-btn-hover h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open {profile.name} on Live Map</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
            <a
              href="/drivers"
              onClick={(e) => handleLink(e, '/drivers')}
              className="jc-btn-hover h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Local 4×4 Drivers</span>
            </a>
            <a
              href="/explore?tab=budget"
              onClick={(e) => handleLink(e, '/explore?tab=budget')}
              className="jc-btn-hover h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Trip Budget</span>
            </a>
          </div>
        </header>

        <LandscapeFigure
          src={profile.heroImage}
          alt={profile.heroAlt}
          caption={profile.heroCaption}
          aspectClass="aspect-[16/9]"
          priority
        />

        {/* Quick Logistics Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5">
          <div className="space-y-1">
            <dt className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C524E]">
              <Train className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
              <span>Nearest Railway</span>
            </dt>
            <dd className="text-sm font-semibold text-[#1A1D1B] leading-snug">
              <HighlightImportantText text={profile.nearestStation} maxHighlights={3} />
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C524E]">
              <Plane className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
              <span>Nearest Airports</span>
            </dt>
            <dd className="text-sm font-semibold text-[#1A1D1B] leading-snug">
              <HighlightImportantText text={profile.nearestAirport} maxHighlights={3} />
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C524E]">
              <Compass className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
              <span>Typical Stay Style</span>
            </dt>
            <dd className="text-sm font-semibold text-[#1A1D1B] leading-snug">
              {profile.stayStyle}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C524E]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
              <span>Best For</span>
            </dt>
            <dd className="text-sm font-semibold text-[#1A1D1B] leading-snug">
              {profile.bestFor}
            </dd>
          </div>
        </dl>

        {/* Editorial Overview */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            {profile.overviewHeading}
          </h2>
          {profile.overviewParagraphs.map((paragraph, idx) => (
            <p key={idx} className="text-[15px] sm:text-base text-[#1A1D1B]/90 leading-[1.8]">
              <HighlightImportantText text={paragraph} maxHighlights={4} />
            </p>
          ))}
        </section>

        {/* Highlights + Practical Tips */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-3">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              Key Highlights Around {profile.name}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#1A1D1B]/90 leading-relaxed">
              {profile.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    <HighlightImportantText text={item} maxHighlights={3} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 p-5 sm:p-6 space-y-3">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              Practical Tips Before You Go
            </h2>
            <div className="space-y-2 text-xs text-[#4C524E] pb-2 border-b border-[#DDD6C9]">
              <p>
                <KeyFact>Safari Access:</KeyFact>{' '}
                <HighlightImportantText text={profile.typicalSafariAccess} maxHighlights={2} />
              </p>
              <p>
                <KeyFact>Fuel &amp; ATMs:</KeyFact>{' '}
                <HighlightImportantText text={profile.essentialsAccess} maxHighlights={2} />
              </p>
            </div>
            <ul className="space-y-2.5 text-sm text-[#1A1D1B]/90 leading-relaxed">
              {profile.practicalTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#1C3B2E] mt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span>
                    <HighlightImportantText text={tip} maxHighlights={3} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <AdsterraBannerSlot variant="responsive-leaderboard" />

        {/* Village-Specific FAQs (Synced with FAQPage JSON-LD) */}
        <section id="village-faqs" className="pt-4 border-t border-[#DDD6C9] space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
            Frequently Asked Questions About {profile.name}
          </h2>
          <div className="space-y-3">
            {profile.faqs.map((faq) => (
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

        {/* Nearby Villages Cross-Linking Hub */}
        <section className="pt-6 border-t border-[#DDD6C9] space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-[#1C3B2E]">Compare Neighboring Belts</p>
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B] mt-0.5">
                Nearby Villages &amp; Stay Zones Around {profile.name}
              </h2>
            </div>
            <a
              href="/trip-pass"
              onClick={(e) => handleLink(e, '/trip-pass')}
              className="text-xs font-semibold text-[#1C3B2E] hover:underline whitespace-nowrap"
            >
              Open 5-Zone Stay Comparator →
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nearbyProfiles.map((near) => (
              <a
                key={near.slug}
                href={`/stays/${near.slug}`}
                onClick={(e) => handleLink(e, `/stays/${near.slug}`)}
                className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#1C3B2E]">{near.eyebrow}</p>
                  <h3 className="font-serif text-lg font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                    {near.name}
                  </h3>
                  <p className="text-xs text-[#4C524E] leading-relaxed line-clamp-2">
                    {near.introSummary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1C3B2E]">
                  <span>Explore {near.name}</span>
                  <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>

          {/* All 8 Village Quick Switcher */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {VILLAGE_LANDING_PROFILES.map((v) => {
              const active = v.slug === profile.slug;
              return (
                <a
                  key={v.slug}
                  href={`/stays/${v.slug}`}
                  onClick={(e) => handleLink(e, `/stays/${v.slug}`)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E] hover:text-[#1C3B2E]'
                  }`}
                >
                  {v.name}
                </a>
              );
            })}
          </div>
        </section>

        {/* Related In-Depth Guides */}
        {relatedGuides.length > 0 && (
          <section className="pt-6 border-t border-[#DDD6C9] space-y-4">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              Essential Reading for Planning {profile.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedGuides.map((guide) => (
                <a
                  key={guide.slug}
                  href={`/guide/${guide.slug}`}
                  onClick={(e) => handleLink(e, `/guide/${guide.slug}`)}
                  className="group jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-1.5"
                >
                  <p className="text-[11px] font-medium text-[#1C3B2E]">
                    {guide.eyebrow} · {guide.readingTime}
                  </p>
                  <h3 className="font-serif text-base font-medium text-[#1A1D1B] group-hover:text-[#1C3B2E] transition-colors">
                    {guide.title}
                  </h3>
                </a>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
