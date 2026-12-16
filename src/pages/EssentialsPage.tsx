import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  CheckSquare,
  ExternalLink,
  Fuel,
  Phone,
  RotateCcw,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdsterraBannerSlot } from '../components/AdsterraBannerSlot';
import { OfflinePocketCardGenerator } from '../components/OfflinePocketCardGenerator';
import { SeoFaqSection } from '../components/SeoFaqSection';
import { useLanguage } from '../context/LanguageContext';
import { useSeo } from '../hooks/useSeo';
import { ESSENTIALS_FAQS, getRouteSeoData } from '../data/seoRoutes';
import {
  CAMERA_SETTINGS_TABLE,
  EMERGENCY_CONTACTS,
  NEAREST_UTILITY_HUBS,
  PACKING_CHECKLISTS,
  PHOTO_ETHICS_EN,
  PHOTO_ETHICS_HI,
  type PackingSeason,
} from '../data/essentialsData';
import wildlifeCameraImg from '../assets/images/jawai_wildlife_camera_1797050669852.jpg';

interface EssentialsPageProps {
  onNavigate: (path: string) => void;
}

const PACKING_STORAGE_KEY = 'jawai_connect_packing_checks_v1';

export function EssentialsPage({ onNavigate }: EssentialsPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';
  const [season, setSeason] = useState<PackingSeason>('winter');
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(PACKING_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useSeo(getRouteSeoData('/essentials', window.location.origin, lang));

  useEffect(() => {
    try {
      window.localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedMap]);

  const currentItems = PACKING_CHECKLISTS[season];
  const checkedCount = currentItems.filter((item) => checkedMap[item.id]).length;

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetCurrentSeason = () => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      for (const item of currentItems) {
        delete next[item.id];
      }
      return next;
    });
  };

  const seasonTabs: { id: PackingSeason; en: string; hi: string }[] = [
    { id: 'winter', en: 'Winter (Nov–Feb)', hi: 'सर्दी (नवंबर–फरवरी)' },
    { id: 'summer', en: 'Summer (Mar–Jun)', hi: 'गर्मी (मार्च–जून)' },
    { id: 'monsoon', en: 'Monsoon (Jul–Sep)', hi: 'मानसून (जुलाई–सितंबर)' },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'यात्रा आवश्यक व फ़ोटोग्राफ़ी गाइड' : 'Travel Essentials & Photography' },
        ]}
        onNavigate={onNavigate}
      />

      {/* Header + Hero Visual */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#DDD6C9] pb-12">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'जवाई फ़ील्ड हैंडबुक · सुरक्षा और कैमरा गाइड' : 'Jawai Field Handbook · Practical Safety & Optics'}
          </p>
          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.1] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई यात्रा आवश्यक जानकारी, पैकिंग लिस्ट और वाइल्डलाइफ़ फ़ोटोग्राफ़ी गाइड'
              : 'Jawai Travel Essentials, Packing Checklist & Leopard Photography Guide'}
          </h1>
          <p className="text-base text-[#4C524E] leading-relaxed">
            {isHi
              ? 'बेरा और जवाई बांध के शांत ग्रामीण क्षेत्रों में जाने से पहले नज़दीकी पेट्रोल पंप, एटीएम, अस्पताल (सुमेरपुर / फालना), आपातकालीन नंबर, मौसम के अनुसार पैकिंग चेकलिस्ट और सफारी कैमरा सेटिंग्स एक ही जगह देखें।'
              : 'Everything practical before driving into Bera and Jawai Bandh—nearest fuel stations, ATMs, medical hubs in Sumerpur & Falna, emergency helplines, an interactive seasonal packing list, and golden-hour camera settings.'}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden h-full flex flex-col">
            <div className="relative aspect-[16/9] lg:flex-1 bg-[#EFEAE0] overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src={wildlifeCameraImg}
                  alt={
                    isHi
                      ? 'जवाई की ग्रेनाइट पहाड़ियों और बांध के सामने खुली जीप पर रखा टेलीफोटो कैमरा'
                      : 'Telephoto wildlife camera resting on a safari jeep rail overlooking Jawai granite hills at sunrise'
                  }
                  loading="eager"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#E8EFEA] text-[#1C3B2E]">
                  <Camera className="w-8 h-8 mb-2 opacity-75" aria-hidden="true" />
                  <span className="font-serif text-base">Jawai Field Photography Guide</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/80 via-[#1A1D1B]/30 to-transparent px-4 py-3 text-xs text-[#FDFCF9]">
                {isHi
                  ? 'सूर्योदय सफारी — ग्रेनाइट पहाड़ियों पर 200–500mm टेलीफोटो सेटअप'
                  : 'Golden-hour safari setup — 200–500mm telephoto on padded jeep rail'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 0. 1-Tap No-Network Offline Jawai Pocket Card */}
      <OfflinePocketCardGenerator />

      {/* 1. Emergency Helplines Grid */}
      <section aria-labelledby="emergency-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'तुरंत सहायता नंबर (ऑफ़लाइन सेव रखें)' : 'Quick Emergency Helplines'}</span>
            </div>
            <h2
              id="emergency-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              {isHi ? 'आपातकालीन संपर्क और हेल्पलाइन' : 'Emergency & Roadside Helplines'}
            </h2>
          </div>
          <p className="text-xs text-[#4C524E]">
            {isHi ? 'कॉल करने के लिए किसी भी नंबर पर टैप करें' : 'Tap any number on mobile to dial directly'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMERGENCY_CONTACTS.map((item) => (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 hover:border-[#1C3B2E] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-[#1A1D1B] leading-snug">
                  {isHi ? item.labelHi : item.labelEn}
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-lg font-semibold text-[#1C3B2E] tabular-nums shrink-0">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  {item.number}
                </span>
              </div>
              <p className="text-xs text-[#4C524E] leading-relaxed">
                {isHi ? item.noteHi : item.noteEn}
              </p>
            </a>
          ))}
        </div>
      </section>

      <AdsterraBannerSlot variant="responsive-leaderboard" />

      {/* 2. Nearest ATM, Petrol Pump & Hospital Hubs */}
      <section aria-labelledby="hubs-heading" className="border-t border-[#DDD6C9] pt-12 space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Fuel className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'पेट्रोल पंप · एटीएम · अस्पताल' : 'Fuel · ATMs · Medical Hubs'}</span>
          </div>
          <h2
            id="hubs-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            {isHi
              ? 'जवाई और बेरा के सबसे नज़दीकी सुविधा केंद्र'
              : 'Nearest Fuel, ATM & Hospital Hubs Around Jawai'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {NEAREST_UTILITY_HUBS.map((hub) => {
            const mapsHref = `https://www.google.com/maps/search/?api=1&query=${hub.lat},${hub.lng}`;
            return (
              <div
                key={hub.townEn}
                className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                      {isHi ? hub.townHi : hub.townEn}
                    </h3>
                    <span className="font-mono text-xs text-[#1C3B2E] tabular-nums">
                      {isHi ? hub.distanceHi : hub.distanceEn}
                    </span>
                  </div>
                  <p className="text-sm text-[#4C524E] leading-relaxed">
                    {isHi ? hub.servicesHi : hub.servicesEn}
                  </p>
                  <p className="text-xs text-[#1C3B2E] bg-[#F7F4EE] border border-[#DDD6C9] rounded-lg px-3.5 py-2.5 leading-relaxed">
                    <strong>{isHi ? 'उपयोगी सुझाव: ' : 'Local Tip: '}</strong>
                    {isHi ? hub.tipHi : hub.tipEn}
                  </p>
                </div>

                <div className="pt-2">
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E] hover:underline"
                  >
                    <span>{isHi ? 'गूगल मैप पर यह केंद्र खोलें' : 'Open Area on Google Maps'}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Season-Wise Packing Checklist */}
      <section aria-labelledby="packing-heading" className="border-t border-[#DDD6C9] pt-12 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#1C3B2E]">
              {isHi ? 'इंटरैक्टिव चेकलिस्ट (आपके ब्राउज़र में सेव रहती है)' : 'Interactive Packing Checklist (Saved Locally)'}
            </p>
            <h2
              id="packing-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              {isHi ? 'मौसम के अनुसार जवाई सफारी पैकिंग लिस्ट' : 'What to Pack for Jawai by Season'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70">
              {seasonTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeason(tab.id)}
                  className={`h-9 px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    season === tab.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'text-[#4C524E] hover:text-[#1A1D1B]'
                  }`}
                >
                  {isHi ? tab.hi : tab.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEAE0]">
            <p className="text-sm font-medium text-[#1A1D1B] tabular-nums">
              {isHi
                ? `पैक किए गए आइटम: ${checkedCount} / ${currentItems.length}`
                : `Packed: ${checkedCount} / ${currentItems.length} items`}
            </p>
            {checkedCount > 0 && (
              <button
                type="button"
                onClick={resetCurrentSeason}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C524E] hover:text-[#1C3B2E] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHi ? 'चेकलिस्ट रीसेट करें' : 'Reset Season'}</span>
              </button>
            )}
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {currentItems.map((item) => {
              const checked = Boolean(checkedMap[item.id]);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-pressed={checked}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                      checked
                        ? 'border-[#1C3B2E]/40 bg-[#E8EFEA]/60 text-[#1C3B2E]'
                        : 'border-[#DDD6C9] bg-[#F7F4EE]/60 text-[#1A1D1B] hover:border-[#1C3B2E]/60'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 text-[#4C524E] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className={`text-sm leading-snug ${checked ? 'line-through opacity-80' : ''}`}>
                      {isHi ? item.textHi : item.textEn}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 4. Wildlife Photography Camera & Lens Guide */}
      <section aria-labelledby="photo-guide-heading" className="border-t border-[#DDD6C9] pt-12 space-y-6">
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'लेपर्ड व बर्ड फ़ोटोग्राफ़ी संदर्भ' : 'Leopard & Bird Optics Reference'}</span>
          </div>
          <h2
            id="photo-guide-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            {isHi
              ? 'जवाई वाइल्डलाइफ़ फ़ोटोग्राफ़ी लेंस और कैमरा सेटिंग्स'
              : 'Recommended Lenses & Field Camera Settings for Jawai'}
          </h2>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DDD6C9] bg-[#EFEAE0]/60 text-xs font-semibold text-[#1A1D1B]">
                <th className="py-3.5 px-4">{isHi ? 'दृश्य / विषय' : 'Subject / Scene'}</th>
                <th className="py-3.5 px-4">{isHi ? 'लेंस' : 'Focal Length'}</th>
                <th className="py-3.5 px-4">{isHi ? 'अपर्चर' : 'Aperture'}</th>
                <th className="py-3.5 px-4">{isHi ? 'शटर स्पीड' : 'Shutter'}</th>
                <th className="py-3.5 px-4">ISO</th>
                <th className="py-3.5 px-4">{isHi ? 'फ़ील्ड टिप' : 'Field Tip'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE0] text-xs">
              {CAMERA_SETTINGS_TABLE.map((row) => (
                <tr key={row.scenarioEn} className="align-top">
                  <td className="py-4 px-4 font-semibold text-[#1A1D1B]">
                    {isHi ? row.scenarioHi : row.scenarioEn}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#1C3B2E] tabular-nums whitespace-nowrap">
                    {row.lens}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#4C524E] tabular-nums whitespace-nowrap">
                    {row.aperture}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#4C524E] tabular-nums whitespace-nowrap">
                    {row.shutter}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#4C524E] tabular-nums whitespace-nowrap">
                    {row.iso}
                  </td>
                  <td className="py-4 px-4 text-[#4C524E] leading-relaxed">
                    {isHi ? row.noteHi : row.noteEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Ethical Field Conduct */}
        <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 p-6 sm:p-8 space-y-4">
          <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
            {isHi ? 'जिम्मेदार वाइल्डलाइफ़ फ़ोटोग्राफ़ी के नियम' : 'Responsible Wildlife Photography Ethics'}
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm text-[#4C524E]">
            {(isHi ? PHOTO_ETHICS_HI : PHOTO_ETHICS_EN).map((rule) => (
              <li key={rule} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed">{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Bottom CTA to Traveler Reviews & Day Trips */}
      <section className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1 max-w-2xl">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            {isHi
              ? 'जवाई घूमकर लौट आए हैं? अपना सफारी अनुभव और फ़ोटो साझा करें'
              : 'Already Visited Jawai? Share Your Safari Tip & Photos'}
          </h2>
          <p className="text-sm text-[#4C524E]">
            {isHi
              ? 'आपका वास्तविक अनुभव आने वाले नए यात्रियों के लिए सबसे भरोसेमंद गाइड बनता है।'
              : 'Help fellow travelers with real on-ground advice on our moderated Traveler Reviews & Photo Wall.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/reviews')}
            className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            <span>{isHi ? 'यात्री अनुभव और फ़ोटो वॉल' : 'Traveler Reviews & Photos'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/day-trips')}
            className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] whitespace-nowrap transition-colors cursor-pointer"
          >
            {isHi ? 'आसपास के मंदिर व डे-ट्रिप्स' : 'Nearby Day-Trips'}
          </button>
        </div>
      </section>

      <SeoFaqSection
        faqs={ESSENTIALS_FAQS}
        titleEn="ATMs, Camera Lenses & Safari Packing FAQs"
        titleHi="एटीएम, कैमरा लेंस और सफारी पैकिंग प्रश्न"
      />
    </main>
  );
}
