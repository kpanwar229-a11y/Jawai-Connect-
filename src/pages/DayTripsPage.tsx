import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Route,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { SponsoredPartnerCard } from '../components/SponsoredPartnerCard';
import { SeoFaqSection } from '../components/SeoFaqSection';
import { useLanguage } from '../context/LanguageContext';
import { useSeo } from '../hooks/useSeo';
import { DAY_TRIPS_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  NEARBY_DAY_TRIPS,
  ONE_DAY_CIRCUITS,
  type DayTripCategory,
  type DayTripSpot,
} from '../data/dayTripsData';
import type { SearchArea } from '../types/osm';
import ranakpurImg from '../assets/images/ranakpur_jain_temple_1797050669563.jpg';
import kumbhalgarhImg from '../assets/images/kumbhalgarh_fort_wall_1797050669638.jpg';

interface DayTripsPageProps {
  onNavigate: (path: string) => void;
  onOpenMapFocus: (area: SearchArea) => void;
}

const IMAGE_MAP: Record<DayTripSpot['imageKey'], string> = {
  ranakpur: ranakpurImg,
  kumbhalgarh: kumbhalgarhImg,
  devgiri: '/gallery-images/hilltop-shrine-sunrise.jpg',
  kambeshwar: '/gallery-images/monsoon-emerald-hills.jpg',
  parshuram: '/gallery-images/ancient-granite-caves.jpg',
  narlai: '/gallery-images/village-stone-lanes.jpg',
};

export function DayTripsPage({ onNavigate, onOpenMapFocus }: DayTripsPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const [activeFilter, setActiveFilter] = useState<DayTripCategory>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useSeo(getRouteSeoData('/day-trips', window.location.origin, lang));

  const filteredSpots =
    activeFilter === 'all'
      ? NEARBY_DAY_TRIPS
      : NEARBY_DAY_TRIPS.filter((s) => s.category === activeFilter);

  const filterButtons: { id: DayTripCategory; en: string; hi: string }[] = [
    { id: 'all', en: 'All Destinations', hi: 'सभी स्थान' },
    { id: 'temples', en: 'Temples & Shrines', hi: 'मंदिर व तीर्थ' },
    { id: 'heritage', en: 'Forts & Heritage', hi: 'किले व विरासत' },
    { id: 'scenic', en: 'Villages & Drives', hi: 'गांव व दर्शनीय मार्ग' },
  ];

  const categoryLabel = (cat: DayTripSpot['category']) => {
    if (cat === 'temples') return isHi ? 'मंदिर व तीर्थ' : 'Temple & Shrine';
    if (cat === 'heritage') return isHi ? 'किला व विरासत' : 'UNESCO Heritage';
    return isHi ? 'ग्रामीण विरासत' : 'Heritage Village';
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'आसपास के दर्शनीय स्थल व मंदिर' : 'Nearby Day-Trips & Temples' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#DDD6C9] pb-10">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'पाली · मेवाड़ · मारवाड़ सर्किट' : 'Pali · Mewar · Marwar Circuit'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई के आसपास 1-दिन की यात्राएं और प्रसिद्ध मंदिर सर्किट'
              : 'Nearby Day-Trips & Sacred Temple Circuits From Jawai'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            {isHi
              ? 'बेरा लेपर्ड सफारी और जवाई बांध के साथ रणकपुर जैन मंदिर, कुंभलगढ़ किला, देवगिरी माता, कांबेश्वर महादेव, परशुराम महादेव और नारलाई गांव की दूरी, दर्शन समय और 1-दिन के तैयार रूट देखें।'
              : 'Pair your Jawai leopard safaris with Rajasthan’s finest marble temples, hill forts, and Aravalli mountain shrines—complete with road distances from Jawai Dam, visiting hours, and ready 1-day loops.'}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3">
          <dl className="grid grid-cols-2 gap-6 text-left lg:text-right w-full lg:w-auto">
            <div>
              <dt className="text-xs text-[#4C524E]">
                {isHi ? 'प्रमुख दर्शनीय स्थल' : 'Curated Stops'}
              </dt>
              <dd className="font-serif text-2xl font-medium text-[#1A1D1B] tabular-nums mt-0.5">
                {NEARBY_DAY_TRIPS.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C524E]">
                {isHi ? 'दूरी का दायरा' : 'Drive Radius'}
              </dt>
              <dd className="font-serif text-2xl font-medium text-[#1C3B2E] tabular-nums mt-0.5">
                11–92 km
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Interactive Filter Tabs */}
      <section aria-label={isHi ? 'स्थान फ़िल्टर करें' : 'Filter destinations'} className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70">
            {filterButtons.map((btn) => {
              const active = activeFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setActiveFilter(btn.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? btn.hi : btn.en}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-[#4C524E] tabular-nums">
            {isHi
              ? `${filteredSpots.length} स्थान दिखाए जा रहे हैं · दूरी जवाई बांध केंद्र से`
              : `Showing ${filteredSpots.length} destinations · Distances from Jawai Dam`}
          </p>
        </div>

        {/* Destinations Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredSpots.map((spot) => {
            const imgSrc = IMAGE_MAP[spot.imageKey];
            const imgFailed = failedImages[spot.id];
            const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=25.0938,73.1518&destination=${spot.lat},${spot.lng}`;

            return (
              <article
                key={spot.id}
                className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[#EFEAE0] overflow-hidden">
                  {!imgFailed ? (
                    <img
                      src={imgSrc}
                      alt={isHi ? spot.imageAltHi : spot.imageAltEn}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [spot.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#1C3B2E] bg-[#E8EFEA]">
                      <Compass className="w-8 h-8 mb-2 opacity-75" aria-hidden="true" />
                      <p className="font-serif text-lg font-medium">
                        {isHi ? spot.nameHi : spot.nameEn}
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/80 via-[#1A1D1B]/25 to-transparent px-5 py-3.5 flex items-center justify-between text-xs text-[#FDFCF9]">
                    <span className="font-medium">{categoryLabel(spot.category)}</span>
                    <span className="font-mono tabular-nums">
                      ~{spot.distanceKm} km · {isHi ? spot.driveTimeHi : spot.driveTimeEn}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-[#1A1D1B] leading-snug">
                        {isHi ? spot.nameHi : spot.nameEn}
                      </h2>
                      <p className="text-xs text-[#1C3B2E] font-medium mt-1">
                        {isHi ? spot.subtitleHi : spot.subtitleEn}
                      </p>
                    </div>

                    <p className="text-sm text-[#4C524E] leading-relaxed">
                      {isHi ? spot.summaryHi : spot.summaryEn}
                    </p>

                    <dl className="pt-3 border-t border-[#EFEAE0] space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="inline font-semibold text-[#1A1D1B]">
                            {isHi ? 'समय: ' : 'Hours: '}
                          </dt>
                          <dd className="inline text-[#4C524E]">
                            {isHi ? spot.timingsHi : spot.timingsEn}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <dt className="inline font-semibold text-[#1A1D1B]">
                            {isHi ? 'श्रेष्ठ समय: ' : 'Best Time: '}
                          </dt>
                          <dd className="inline text-[#4C524E]">
                            {isHi ? spot.bestTimeHi : spot.bestTimeEn}
                          </dd>
                        </div>
                      </div>
                    </dl>

                    <ul className="pt-2 space-y-1.5 text-xs text-[#4C524E] list-disc pl-4">
                      {(isHi ? spot.highlightsHi : spot.highlightsEn).map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#EFEAE0] flex flex-wrap items-center gap-2.5">
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-10 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isHi ? 'गूगल मैप रूट' : 'Get Directions'}</span>
                      <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenMapFocus({
                          label: isHi ? spot.nameHi : spot.nameEn,
                          lat: spot.lat,
                          lng: spot.lng,
                          zoom: 12,
                          radiusMeters: 25000,
                        })
                      }
                      className="h-10 px-4 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-xs font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                      <span>{isHi ? 'लाइव मैप पर देखें' : 'View on Live Map'}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* Ready 1-Day Circuit Plans */}
      <section aria-labelledby="circuits-heading" className="border-t border-[#DDD6C9] pt-12 space-y-7">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'तैयार 1-दिवसीय यात्रा क्रम' : 'Suggested 1-Day Road Circuits'}
          </p>
          <h2
            id="circuits-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            {isHi
              ? 'जवाई से आसानी से जुड़ने वाले 3 संपूर्ण डे-ट्रिप रूट'
              : '3 Practical One-Day Loops Starting From Jawai'}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {ONE_DAY_CIRCUITS.map((circuit) => (
            <div
              key={circuit.num}
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#4C524E]">
                  <span className="font-mono font-semibold text-[#1C3B2E] tabular-nums">
                    {circuit.num}
                  </span>
                  <span className="font-mono tabular-nums">{circuit.totalKm}</span>
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  {isHi ? circuit.titleHi : circuit.titleEn}
                </h3>
                <p className="text-xs text-[#1C3B2E] font-medium">
                  {isHi ? circuit.durationHi : circuit.durationEn}
                </p>

                <ol className="space-y-2 pt-2 border-t border-[#EFEAE0]">
                  {(isHi ? circuit.stopsHi : circuit.stopsEn).map((stop, idx) => (
                    <li key={stop} className="flex items-start gap-2 text-xs text-[#1A1D1B]">
                      <span className="font-mono text-[#4C524E] tabular-nums">{idx + 1}.</span>
                      <span>{stop}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <p className="text-xs text-[#4C524E] leading-relaxed pt-3 border-t border-[#EFEAE0]">
                {isHi ? circuit.noteHi : circuit.noteEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      <SponsoredPartnerCard />

      {/* Bottom Cross-Navigation Banner */}
      <section className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Route className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'आगे की तैयारी' : 'Continue Planning'}</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            {isHi
              ? 'पैकिंग लिस्ट, नज़दीकी पेट्रोल पंप और फ़ोटोग्राफ़ी टिप्स भी देखें'
              : 'Check Fuel Stops, ATMs, Packing List & Photography Settings'}
          </h2>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/essentials')}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            <span>{isHi ? 'यात्रा आवश्यक व फ़ोटोग्राफ़ी गाइड' : 'Travel Essentials Guide'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/reviews')}
            className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] whitespace-nowrap transition-colors cursor-pointer"
          >
            {isHi ? 'यात्रियों के अनुभव पढ़ें' : 'Read Traveler Reviews'}
          </button>
        </div>
      </section>

      <SeoFaqSection
        faqs={DAY_TRIPS_FAQS}
        titleEn="Ranakpur, Kumbhalgarh & Nearby Temple Day-Trip FAQs"
        titleHi="रणकपुर, कुंभलगढ़ और मंदिर डे-ट्रिप प्रश्न"
      />
    </main>
  );
}
