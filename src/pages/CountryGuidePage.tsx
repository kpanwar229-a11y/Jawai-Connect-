import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  DollarSign,
  FileCheck2,
  Globe,
  MapPin,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import {
  COUNTRY_GUIDES,
  getCountryGuideBySlug,
  type CountryGuideSlug,
} from '../data/countryGuides';
import { getRouteSeoData } from '../data/seoRoutes';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { LandscapeFigure } from '../components/LandscapeFigure';
import { TopicMotionStrip } from '../components/TopicMotionStrip';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { PartnerEsimCard } from '../components/PartnerEsimCard';
import { PartnerKlookCard } from '../components/PartnerKlookCard';
import { PartnerAirHelpCard } from '../components/PartnerAirHelpCard';
import { HighlightImportantText } from '../components/KeyFactText';
import { CountryFlag, resolveCountryFlagCode } from '../components/CountryFlag';
import { useSeo } from '../hooks/useSeo';

interface CountryGuidePageProps {
  slug: CountryGuideSlug;
  onNavigate: (path: string) => void;
}

export function CountryGuidePage({ slug, onNavigate }: CountryGuidePageProps) {
  const guide = getCountryGuideBySlug(slug) ?? COUNTRY_GUIDES[0];

  useSeo(getRouteSeoData(`/${guide.slug}`, window.location.origin, 'en'));

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: 'Home', path: '/' },
          { label: 'International Guide', path: '/guide/international-travelers-jawai' },
          { label: guide.shortLabel },
        ]}
        onNavigate={onNavigate}
        className="mb-6"
      />

      {/* Country Edition Switcher Strip */}
      <nav
        aria-label="Switch international traveler edition"
        className="mb-8 flex flex-wrap items-center gap-2 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-3"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E] px-2">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Traveler Country Edition:</span>
        </span>
        {COUNTRY_GUIDES.map((item) => {
          const active = item.slug === guide.slug;
          const flagCode = resolveCountryFlagCode(item.slug);
          return (
            <a
              key={item.slug}
              href={`/${item.slug}`}
              onClick={(e) => handleLink(e, `/${item.slug}`)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
                active
                  ? 'bg-[#1C3B2E] text-[#FDFCF9] transition-colors'
                  : 'jc-chip-hover bg-[#F7F4EE] text-[#4C524E] border border-[#DDD6C9]'
              }`}
            >
              {flagCode && <CountryFlag code={flagCode} className="w-4 h-3" />}
              <span>
                {item.shortLabel} ({item.currencyCode})
              </span>
            </a>
          );
        })}
      </nav>

      {/* Hero Editorial Header */}
      <article className="max-w-5xl space-y-10">
        <header className="space-y-4 pb-6 border-b border-[#DDD6C9]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4C524E]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C3B2E]">
              {resolveCountryFlagCode(guide.slug) && (
                <CountryFlag code={resolveCountryFlagCode(guide.slug)!} className="w-4 h-3" />
              )}
              <span>{guide.eyebrow}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#1C3B2E]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Field-Verified · Updated Dec 2026
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1B] leading-tight">
            {guide.h1}
          </h1>
          <p className="text-base sm:text-lg text-[#4C524E] leading-relaxed max-w-3xl">
            {guide.heroSummary}
          </p>

          {/* In-Page Jump Links (Encourages Google SERP Sitelinks) */}
          <nav
            aria-label="In this country guide"
            className="pt-2 flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="font-medium text-[#4C524E]">Jump to:</span>
            {[
              { id: 'flights', label: 'Flights & Transfers' },
              { id: 'budget', label: `Budget (${guide.currencyCode})` },
              { id: 'visa', label: 'e-Visa & Entry' },
              { id: 'best-time', label: 'Best Months' },
              { id: 'itinerary', label: '10-Day Rajasthan Route' },
              { id: 'faq', label: 'FAQs' },
            ].map((anchor) => (
              <a
                key={anchor.id}
                href={`#${anchor.id}`}
                className="jc-chip-hover px-2.5 py-1 rounded-md border border-[#DDD6C9] bg-[#FDFCF9] text-[#1C3B2E]"
              >
                {anchor.label}
              </a>
            ))}
          </nav>
        </header>

        <LandscapeFigure
          src={guide.heroImage}
          alt={`${guide.h1} — Jawai granite hills and reservoir landscape in Rajasthan, India`}
          caption={guide.heroCaption}
          aspectClass="aspect-[16/9]"
          priority
        />

        {/* Quick Facts Grid */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5">
          {guide.quickFacts.map((fact) => (
            <div key={fact.label} className="space-y-1">
              <dt className="text-xs font-medium text-[#4C524E]">{fact.label}</dt>
              <dd className="text-sm font-semibold text-[#1A1D1B] leading-snug">
                <HighlightImportantText text={fact.value} maxHighlights={2} />
              </dd>
            </div>
          ))}
        </dl>

        {/* Section 1: Flights & Transfers */}
        <section id="flights" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-[#1C3B2E]">
            <Plane className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              How to Fly from {guide.countryName} to Jawai, Rajasthan
            </h2>
          </div>
          <TopicMotionStrip
            variant="airplane"
            label={`${guide.countryName} → DEL/BOM → UDR/JDH`}
            compact
          />
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] divide-y divide-[#EFEAE0]">
            {[
              { label: `Major ${guide.countryName} Departures`, value: guide.flightHubs.departureCities },
              { label: 'International Arrival Hubs', value: guide.flightHubs.internationalHubs },
              { label: 'Domestic Rajasthan Flight', value: guide.flightHubs.domesticHop },
              { label: 'Private Airport-to-Camp Transfer', value: guide.flightHubs.privateTransfer },
              { label: 'Pacing Tip', value: guide.flightHubs.totalDoorToCamp },
            ].map((row) => (
              <div key={row.label} className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1C3B2E]">
                  {row.label}
                </p>
                <p className="sm:col-span-2 text-sm text-[#1A1D1B]/90 leading-relaxed">
                  <HighlightImportantText text={row.value} maxHighlights={3} />
                </p>
              </div>
            ))}
          </div>
          <p className="text-sm text-[#4C524E]">
            Need exact driving routes, express train options, and airport distances? Read our full{' '}
            <a
              href="/guide/how-to-reach"
              onClick={(e) => handleLink(e, '/guide/how-to-reach')}
              className="text-[#1C3B2E] font-medium underline"
            >
              How to Reach Jawai Rajasthan Guide
            </a>
            .
          </p>
          <PartnerAirHelpCard
            contextLabel={`Flying from ${guide.countryName} · Flight Delay Protection`}
          />
        </section>

        {/* Section 2: Trip Costs in Local Currency */}
        <section id="budget" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-[#1C3B2E]">
            <DollarSign className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              Jawai Safari &amp; Luxury Camp Costs in {guide.currencyCode} ({guide.currencySymbol})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {guide.budgetBands.map((band) => (
              <div
                key={band.tier}
                className="jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#1C3B2E]">
                    {band.tier}
                  </p>
                  <p className="font-serif text-xl font-medium text-[#1A1D1B]">
                    {band.threeDayTotal}
                  </p>
                  <p className="text-xs text-[#4C524E] font-medium">
                    Nightly guide: {band.nightlyRange}
                  </p>
                  <p className="text-sm text-[#4C524E] leading-relaxed">{band.includes}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="/explore?tab=budget"
              onClick={(e) => handleLink(e, '/explore?tab=budget')}
              className="group jc-btn-hover inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E]"
            >
              <span>Open Interactive {guide.currencyCode} Budget Calculator</span>
              <ArrowRight className="jc-arrow w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href="/guide/jawai-hotels-resorts-stay"
              onClick={(e) => handleLink(e, '/guide/jawai-hotels-resorts-stay')}
              className="jc-btn-hover inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1C3B2E]/30 bg-[#FDFCF9] text-[#1C3B2E] text-xs font-medium hover:border-[#1C3B2E]"
            >
              <span>Compare Luxury Camps &amp; Boutique Resorts</span>
            </a>
          </div>
        </section>

        <AdsterraBannerSlot variant="responsive-leaderboard" />

        {/* Section 3: e-Visa & Practical Entry */}
        <section id="visa" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-[#1C3B2E]">
            <FileCheck2 className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              Indian e-Visa &amp; Money Essentials for {guide.countryName} Citizens
            </h2>
          </div>
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#EFEAE0]">
              <div>
                <p className="text-xs text-[#4C524E]">Visa Type</p>
                <p className="text-sm font-semibold text-[#1A1D1B] mt-0.5">{guide.visaSummary.visaType}</p>
              </div>
              <div>
                <p className="text-xs text-[#4C524E]">Typical Processing</p>
                <p className="text-sm font-semibold text-[#1A1D1B] mt-0.5">{guide.visaSummary.processingTime}</p>
              </div>
              <div>
                <p className="text-xs text-[#4C524E]">Official Portal</p>
                <p className="text-sm font-semibold text-[#1C3B2E] mt-0.5">{guide.visaSummary.officialPortal}</p>
              </div>
            </div>
            <ul className="space-y-2.5">
              {guide.visaSummary.keyNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#1A1D1B]/90 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <HighlightImportantText text={note} maxHighlights={3} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <PartnerEsimCard
            contextLabel={`Before You Fly from ${guide.countryName} · India eSIM`}
          />
        </section>

        {/* Section 4: Best Months for Travelers from This Country */}
        <section id="best-time" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-[#1C3B2E]">
            <Calendar className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              Best Months to Visit Jawai from {guide.countryName}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {guide.bestWindows.map((w) => (
              <div key={w.season} className="jc-card-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-2">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">{w.season}</h3>
                <p className="text-xs font-medium text-[#1C3B2E]">{w.weather}</p>
                <p className="text-sm text-[#4C524E] leading-relaxed">{w.whyItFits}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: 10-Day Rajasthan + Jawai Itinerary */}
        <section id="itinerary" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 text-[#1C3B2E]">
            <Compass className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
              Recommended Rajasthan &amp; Jawai Wildlife Itinerary
            </h2>
          </div>
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] divide-y divide-[#EFEAE0]">
            {guide.sampleTenDayRoute.map((step) => (
              <div
                key={step.days}
                className="p-4 sm:px-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 items-baseline hover:bg-[#F7F4EE]/70 transition-colors"
              >
                <span className="sm:col-span-2 text-xs font-mono font-semibold text-[#1C3B2E]">
                  {step.days}
                </span>
                <span className="sm:col-span-4 font-serif text-base font-medium text-[#1A1D1B]">
                  {step.stops}
                </span>
                <span className="sm:col-span-6 text-sm text-[#4C524E] leading-relaxed">
                  {step.highlight}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/guide/jawai-3-day-itinerary"
              onClick={(e) => handleLink(e, '/guide/jawai-3-day-itinerary')}
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
            >
              <span>Read Detailed Jawai 3-Day Itinerary</span>
              <ArrowRight className="jc-arrow w-4 h-4" aria-hidden="true" />
            </a>
            <span className="text-[#DDD6C9]" aria-hidden="true">|</span>
            <a
              href="/map"
              onClick={(e) => handleLink(e, '/map')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Explore Live Jawai Safari Map</span>
            </a>
          </div>
          <PartnerKlookCard
            contextLabel={`Tours & Transfers for ${guide.countryName} Travelers`}
          />
        </section>

        <AdsterraBannerSlot variant="rect-300x250" />

        {/* Section 6: Country-Specific FAQs (Matches FAQPage Schema.org) */}
        <section id="faq" className="scroll-mt-24 pt-6 border-t border-[#DDD6C9] space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            Frequently Asked Questions ({guide.countryName} Travelers)
          </h2>
          <div className="space-y-3">
            {guide.faqs.map((faq) => (
              <details
                key={faq.question}
                open
                className="group jc-faq-hover rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5"
              >
                <summary className="cursor-pointer list-none font-serif text-lg font-medium text-[#1A1D1B] hover:text-[#1C3B2E] transition-colors flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                </summary>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#4C524E] leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Pillar Cluster Footer CTA */}
        <aside className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            Continue Planning Your Jawai Wildlife Holiday
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Leopard Safari Guide', path: '/guide/leopard-safari-guide' },
              { label: 'Luxury Resorts & Camps', path: '/guide/jawai-hotels-resorts-stay' },
              { label: 'Wildlife Photography Guide', path: '/guide/jawai-wildlife-guide' },
              { label: 'Live °F/°C Weather & Planner', path: '/explore' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="group jc-card-hover rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] px-4 py-3 text-xs font-medium text-[#1C3B2E] flex items-center justify-between gap-2"
              >
                <span>{item.label}</span>
                <ArrowRight className="jc-arrow w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </aside>
      </article>
    </main>
  );
}
