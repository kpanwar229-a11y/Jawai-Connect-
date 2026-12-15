import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type { OsmPlace } from '../types/osm';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { useLanguage } from '../context/LanguageContext';
import { useSeo } from '../hooks/useSeo';
import { getRouteSeoData } from '../data/seoRoutes';
import {
  OFFICIAL_INQUIRY_EMAIL,
  submitInquiryWithFallback,
} from '../services/inquiryDelivery';

interface ListPropertyPageProps {
  claimedPlace?: OsmPlace | null;
  onClearClaim?: () => void;
  onNavigate: (path: string) => void;
}

type ListingPlan = 'free' | 'featured' | 'claim';

const PROPERTY_CATEGORIES = [
  { id: 'Luxury Leopard Camp', en: 'Luxury Leopard Camp', hi: 'लक्ज़री लेपर्ड कैंप' },
  { id: 'Resort / Lodge', en: 'Resort / Lodge', hi: 'रिसॉर्ट / लॉज' },
  { id: 'Hotel / Guest House', en: 'Hotel / Guest House', hi: 'होटल / गेस्ट हाउस' },
  { id: 'Homestay / Farm Stay', en: 'Homestay / Farm Stay', hi: 'होमस्टे / फार्म स्टे' },
  { id: 'Safari / Jeep Operator', en: 'Safari / Jeep Operator', hi: 'सफारी / जीप ऑपरेटर' },
  { id: 'Restaurant / Cafe', en: 'Restaurant / Cafe', hi: 'रेस्टोरेंट / कैफ़े' },
];

const JAWAI_AREAS = [
  { id: 'Bera', en: 'Bera', hi: 'बेरा' },
  { id: 'Jawai Bandh', en: 'Jawai Bandh', hi: 'जवाई बांध' },
  { id: 'Sena', en: 'Sena', hi: 'सेना' },
  { id: 'Perwa', en: 'Perwa', hi: 'परवा' },
  { id: 'Bisalpur', en: 'Bisalpur', hi: 'बिसलपुर' },
  { id: 'Sumerpur', en: 'Sumerpur', hi: 'सुमेरपुर' },
  { id: 'Falna', en: 'Falna', hi: 'फालना' },
  { id: 'Bijapur', en: 'Bijapur', hi: 'बीजापुर' },
  { id: 'Nearby Pali / Sirohi', en: 'Nearby Pali / Sirohi Area', hi: 'आसपास का पाली / सिरोही क्षेत्र' },
];

function inferCategoryFromOsm(place: OsmPlace): string {
  if (place.primaryCategory === 'camping') return 'Luxury Leopard Camp';
  if (place.primaryCategory === 'resorts') return 'Resort / Lodge';
  if (place.primaryCategory === 'safari') return 'Safari / Jeep Operator';
  if (place.primaryCategory === 'restaurants') return 'Restaurant / Cafe';
  return 'Hotel / Guest House';
}

function inferAreaFromOsm(place: OsmPlace): string {
  const haystack = `${place.address || ''} ${place.name}`.toLowerCase();
  for (const area of JAWAI_AREAS) {
    if (haystack.includes(area.id.toLowerCase())) {
      return area.id;
    }
  }
  return 'Bera';
}

export function ListPropertyPage({
  claimedPlace = null,
  onClearClaim,
  onNavigate,
}: ListPropertyPageProps) {
  const { lang, t } = useLanguage();
  const isHi = lang === 'hi';

  useSeo(getRouteSeoData('/list-property', window.location.origin, lang));

  const [listingPlan, setListingPlan] = useState<ListingPlan>(claimedPlace ? 'claim' : 'free');
  const [propertyName, setPropertyName] = useState(claimedPlace?.name || '');
  const [propertyType, setPropertyType] = useState(
    claimedPlace ? inferCategoryFromOsm(claimedPlace) : 'Resort / Lodge'
  );
  const [locationArea, setLocationArea] = useState(
    claimedPlace ? inferAreaFromOsm(claimedPlace) : 'Bera'
  );
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [websiteOrSocial, setWebsiteOrSocial] = useState(claimedPlace?.website || '');
  const [osmUrl, setOsmUrl] = useState(claimedPlace?.osmUrl || '');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewImgError, setPreviewImgError] = useState(false);

  // Sync prefill when navigating from Live Map "Claim this property" or query string
  useEffect(() => {
    if (claimedPlace) {
      setListingPlan('claim');
      setPropertyName(claimedPlace.name);
      setPropertyType(inferCategoryFromOsm(claimedPlace));
      setLocationArea(inferAreaFromOsm(claimedPlace));
      setWebsiteOrSocial(claimedPlace.website || '');
      setOsmUrl(claimedPlace.osmUrl || '');
      setReferenceId(null);
      setErrorMsg(null);
      window.setTimeout(() => {
        document.getElementById('property-listing-form')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const claimParam = params.get('claim')?.trim();
    if (claimParam) {
      setListingPlan('claim');
      setPropertyName(claimParam.slice(0, 120));
    }
  }, [claimedPlace]);

  const partnerPageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/list-property`
      : 'https://jawaiconnect.vercel.app/list-property';

  const whatsappShareText = isHi
    ? `जवाई, बेरा, सुमेरपुर या फालना में आपका होटल, रिसॉर्ट, होमस्टे या सफारी कैंप है? JAWAI CONNECT पर बिल्कुल फ्री लिस्ट करें और 0% कमीशन में सीधे यात्रियों से संपर्क पाएं: ${partnerPageUrl}`
    : `Own a hotel, resort, homestay, or safari camp near Jawai, Bera, Sumerpur, or Falna? List it free on JAWAI CONNECT and receive direct tourist inquiries with 0% commission: ${partnerPageUrl}`;

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`;

  const handleCopyPartnerLink = async () => {
    try {
      await navigator.clipboard.writeText(partnerPageUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const scrollToFormWithPlan = (plan: ListingPlan) => {
    setListingPlan(plan);
    setReferenceId(null);
    document.getElementById('property-listing-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFallbackMailto(null);

    const trimmedProp = propertyName.trim();
    const trimmedOwner = ownerName.trim();
    const trimmedOwnerEmail = ownerEmail.trim();
    const trimmedMobile = mobile.trim();
    const trimmedDetails = details.trim();
    const digitsOnly = trimmedMobile.replace(/\D/g, '');

    if (trimmedProp.length < 2) {
      setErrorMsg('Please enter your hotel, resort, camp, or business name.');
      return;
    }
    if (trimmedOwner.length < 2) {
      setErrorMsg('Please enter owner or manager name.');
      return;
    }
    if (trimmedOwnerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedOwnerEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setErrorMsg('Please enter a valid 10-digit mobile or WhatsApp number.');
      return;
    }
    if (trimmedDetails.length < 8) {
      setErrorMsg('Please write a short note about your property (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitInquiryWithFallback({
        type: 'property_listing',
        listingPlan,
        propertyName: trimmedProp,
        propertyType,
        locationArea,
        city: locationArea,
        name: trimmedOwner,
        email: trimmedOwnerEmail || undefined,
        mobile: trimmedMobile,
        websiteOrSocial: websiteOrSocial.trim(),
        osmUrl: osmUrl.trim(),
        query: trimmedDetails,
        lang,
        company: honeypot,
      });

      if (!result.ok) {
        setErrorMsg(
          result.error ||
            'Could not send your listing request right now. Please try again in a moment.'
        );
        if (result.mailtoHref) {
          setFallbackMailto(result.mailtoHref);
        }
        return;
      }

      setReferenceId(result.referenceId || 'JP-OK');
      setPropertyName('');
      setOwnerName('');
      setOwnerEmail('');
      setMobile('');
      setWebsiteOrSocial('');
      setOsmUrl('');
      setDetails('');
      setFallbackMailto(null);
      if (onClearClaim) onClearClaim();
    } catch {
      setErrorMsg(
        isHi
          ? 'नेटवर्क समस्या के कारण अनुरोध नहीं जा सका। कृपया पुनः प्रयास करें।'
          : 'Network error while sending your listing request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: isHi ? 'प्रॉपर्टी लिस्ट करें' : 'List Your Property' },
        ]}
        onNavigate={onNavigate}
      />

      {/* 1. HERO: VALUE PROPOSITION + SAMPLE PARTNER PREVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Editorial Proposition */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#1C3B2E]">
            <span>{isHi ? 'होटल, रिसॉर्ट, कैंप व सफारी संचालकों के लिए' : 'For Jawai Hotels, Resorts, Camps & Safari Operators'}</span>
            <span aria-hidden="true">·</span>
            <span>{isHi ? '0% कमीशन' : '0% Booking Commission'}</span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.12] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            {isHi
              ? 'जवाई आने वाले यात्रियों से सीधे जुड़ें — बिना किसी कमीशन के'
              : 'Get Direct Jawai Tourist Inquiries With Zero Commission'}
          </h1>

          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            {isHi
              ? 'यदि आपका बेरा, जवाई बांध, सेना, परवा, बिसलपुर, सुमेरपुर या फालना में होटल, लेपर्ड कैंप, होमस्टे, रिसॉर्ट या सफारी सेवा है, तो JAWAI CONNECT पर अपनी प्रॉपर्टी लिस्ट करें। यात्री लाइव मैप, ट्रिप प्लानर और गाइड के ज़रिए सीधे आपके नंबर या वेबसाइट पर संपर्क करेंगे।'
              : 'If you run a hotel, leopard camp, resort, homestay, or safari service around Bera, Jawai Bandh, Sena, Perwa, Sumerpur, or Falna, list your property on JAWAI CONNECT. Travelers planning their trip via our Live Map, Trip Planner, and Travel Guides reach your desk directly—no 15–25% OTA commission.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToFormWithPlan('free')}
              className="h-12 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{isHi ? 'अपनी प्रॉपर्टी फ्री लिस्ट करें' : 'List Your Property Free'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              <span>{isHi ? 'WhatsApp पर शेयर करें' : 'Share via WhatsApp'}</span>
            </a>
          </div>

          {/* Honest, Verifiable Platform Facts (Zero Fabricated Numbers) */}
          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DDD6C9] max-w-xl">
            <div>
              <dt className="text-xs text-[#4C524E]">{isHi ? 'कमीशन शुल्क' : 'Commission'}</dt>
              <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1C3B2E] tabular-nums mt-0.5">
                0%
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C524E]">Audience</dt>
              <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] mt-0.5">
                Global EN
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#4C524E]">Guest Contact</dt>
              <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] mt-0.5">
                Direct
              </dd>
            </div>
          </dl>
        </div>

        {/* Right: Sample "Featured Partner Stay" Preview Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col h-full">
            <div className="px-4 py-2.5 border-b border-[#DDD6C9] bg-[#EFEAE0]/70 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#1C3B2E]">
                {isHi ? 'सैंपल प्रीव्यू — आपकी प्रॉपर्टी ऐसी दिखेगी' : 'Example Partner Preview'}
              </span>
              <span className="text-[#4C524E]">
                {isHi ? 'वेरिफाइड लेआउट' : 'Verified Layout'}
              </span>
            </div>

            <div className="relative aspect-[16/10] bg-[#1C3B2E]/10 overflow-hidden">
              {!previewImgError ? (
                <img
                  src="/gallery-images/wilderness-tents-dusk.jpg"
                  alt="Sample sunset view of a boutique granite-hill camp in Jawai, Rajasthan"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  onError={() => setPreviewImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#E8EFEA] text-[#1C3B2E] p-6 text-center">
                  <Building2 className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
                  <span className="font-serif text-base">Jawai Heritage Camp Preview</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1A1D1B]/80 via-[#1A1D1B]/30 to-transparent px-4 py-3">
                <p className="text-[11px] text-[#D6A461] font-medium">
                  {isHi ? 'आपका होटल / रिसॉर्ट यहाँ दिख सकता है' : 'Your Resort or Camp Could Appear Here'}
                </p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#4C524E]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C3B2E]">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    {isHi ? 'वेरिफाइड पार्टनर' : 'Verified Owner'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{isHi ? 'बेरा / जवाई बांध क्षेत्र' : 'Bera · Jawai Bandh Belt'}</span>
                </div>

                <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  {isHi ? 'आपकी प्रॉपर्टी का नाम (उदाहरण)' : 'Your Property Name (Sample)'}
                </h2>

                <p className="text-xs text-[#4C524E] leading-relaxed">
                  {isHi
                    ? 'ग्रेनाइट पहाड़ियों के पास स्थित बुटीक स्टे — जवाई बांध से कुछ मिनट की दूरी पर। सीधे फ़ोन, व्हाट्सएप और आधिकारिक वेबसाइट लिंक के साथ।'
                    : 'Granite-hill wilderness stay minutes from Jawai Dam. Direct reception phone, WhatsApp inquiry link, and official website preview—zero third-party middlemen.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => scrollToFormWithPlan('featured')}
                  className="px-3 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] font-medium inline-flex items-center gap-1.5 hover:bg-[#274E3E] transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isHi ? 'अपना नंबर जुड़वाएं' : 'Add Your Direct Call'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToFormWithPlan('featured')}
                  className="px-3 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] font-medium inline-flex items-center gap-1.5 hover:border-[#1C3B2E] transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                  <span>{isHi ? 'वेबसाइट / Instagram' : 'Website & Insta'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY LIST ON JAWAI CONNECT (Editorial Numbered Strip) */}
      <section aria-labelledby="partner-benefits-heading" className="border-y border-[#DDD6C9] py-12">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'होटल और कैंप संचालकों को सीधा लाभ' : 'Built for Local Hospitality Owners'}
          </p>
          <h2
            id="partner-benefits-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            {isHi
              ? 'JAWAI CONNECT पर लिस्टिंग क्यों ज़रूरी है?'
              : 'Why Jawai Stays & Safari Operators Connect Here'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01.',
              titleEn: 'Save 15–25% OTA Commissions',
              titleHi: '15–25% OTA कमीशन बचाएं',
              bodyEn:
                'Booking portals take a heavy cut from every room night. On JAWAI CONNECT, guests discover your stay and contact your phone, WhatsApp, or website directly.',
              bodyHi:
                'बुकिंग ऐप्स हर कमरे पर भारी कमीशन लेते हैं। JAWAI CONNECT पर यात्री आपकी प्रॉपर्टी देखकर सीधे आपके फ़ोन, व्हाट्सएप या वेबसाइट पर संपर्क करते हैं।',
            },
            {
              num: '02.',
              titleEn: 'Global High-Value Traveler Reach',
              titleHi: 'Global High-Value Traveler Reach',
              bodyEn:
                'Connect directly with international travelers from the USA, UK, Canada, Australia, and Europe planning private Rajasthan wildlife holidays and luxury tented camp stays.',
              bodyHi:
                'Connect directly with international travelers from the USA, UK, Canada, Australia, and Europe planning private Rajasthan wildlife holidays and luxury tented camp stays.',
            },
            {
              num: '03.',
              titleEn: 'High-Intent Trip Planners',
              titleHi: 'गंभीर यात्रा प्लान करने वाले दर्शक',
              bodyEn:
                'Visitors spend time using our Interactive 1–4 Day Trip Planner, Live Weather, Live Map, and 24-Photo Gallery right before finalizing where to stay.',
              bodyHi:
                'वेबसाइट पर आने वाले यात्री लाइव मैप, 1–4 दिन के ट्रिप प्लानर, लाइव मौसम और फोटो गैलरी देखकर अपनी जवाई यात्रा तय करते हैं।',
            },
          ].map((item) => (
            <div
              key={item.num}
              className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-2.5"
            >
              <p className="font-mono text-xs font-semibold text-[#1C3B2E] tabular-nums">
                {item.num}
              </p>
              <h3 className="font-serif text-xl font-medium text-[#1A1D1B]">
                {isHi ? item.titleHi : item.titleEn}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {isHi ? item.bodyHi : item.bodyEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FREE DIRECTORY LISTING vs VERIFIED FEATURED PARTNER */}
      <section aria-labelledby="listing-options-heading" className="space-y-7">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'पारदर्शी विकल्प' : 'Clear Listing Options'}
          </p>
          <h2
            id="listing-options-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            {isHi
              ? 'फ्री लिस्टिंग से शुरुआत करें या वेरिफाइड पार्टनर बनें'
              : 'Start With a Free Listing or Request Featured Visibility'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Free Directory Listing */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#4C524E]">
                  {isHi ? 'बिल्कुल निःशुल्क' : 'Standard Open Directory'}
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#1A1D1B] mt-1">
                  Free Directory Listing ($0)
                </h3>
                <p className="text-sm text-[#4C524E] mt-1.5 leading-relaxed">
                  For every luxury camp, boutique resort, heritage lodge, hotel, and safari operator around Jawai.
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-[#1A1D1B]">
                {[
                  'Guidance & update assistance for accurate placement on OpenStreetMap & Live Map',
                  'Correct public phone number, village address, and official website display',
                  'Discoverable by international travelers from the USA, UK, Canada, Australia & Europe',
                  '0% booking commission — no hidden charges',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => scrollToFormWithPlan('free')}
              className="w-full h-11 rounded-lg border border-[#1C3B2E] text-[#1C3B2E] bg-[#FDFCF9] hover:bg-[#E8EFEA] text-sm font-medium transition-colors cursor-pointer"
            >
              {isHi ? 'फ्री लिस्टिंग के लिए आवेदन करें' : 'Choose Free Listing'}
            </button>
          </div>

          {/* Verified Featured Partner */}
          <div className="rounded-xl border border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#D6A461]">
                  {isHi ? 'अधिक सीधी पूछताछ के लिए अनुशंसित' : 'Recommended for Higher Direct Inquiries'}
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#FDFCF9] mt-1">
                  {isHi ? 'वेरिफाइड फीचर्ड पार्टनर' : 'Verified Featured Partner'}
                </h3>
                <p className="text-sm text-[#E5E0D5] mt-1.5 leading-relaxed">
                  {isHi
                    ? 'उन प्रॉपर्टीज़ के लिए जो जवाई आने वाले यात्रियों को सबसे पहले दिखना चाहती हैं।'
                    : 'For Jawai resorts, leopard camps, and boutique stays seeking priority visibility and direct guest leads.'}
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-[#F7F4EE]">
                {(isHi
                  ? [
                      'फ्री लिस्टिंग के सभी फायदे + "Verified Owner" पहचान',
                      'होम पेज, संबंधित गांव गाइड और ट्रिप प्लानर सेक्शन में प्रमुख स्थान',
                      'सीधा Call और WhatsApp पूछताछ बटन (0% कमीशन)',
                      'मौसमी ऑफर, सफारी जानकारी या फ़ोटो अपडेट के लिए प्राथमिकता सहायता',
                    ]
                  : [
                      'Everything in Free Listing plus a Verified Owner distinction',
                      'Priority placement across Home, Village Guides, and Trip Planner pages',
                      'Direct Call, WhatsApp, and Official Website action buttons (0% commission)',
                      'Fast priority updates whenever your seasonal details or contact numbers change',
                    ]
                ).map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#D6A461] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => scrollToFormWithPlan('featured')}
              className="w-full h-11 rounded-lg bg-[#FDFCF9] text-[#1C3B2E] hover:bg-[#EFEAE0] text-sm font-semibold transition-colors cursor-pointer"
            >
              {isHi ? 'फीचर्ड पार्टनर के लिए संपर्क करें' : 'Inquire for Featured Partner'}
            </button>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE PROPERTY LISTING & CLAIM FORM */}
      <section
        id="property-listing-form"
        aria-labelledby="property-form-heading"
        className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Context */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? 'पार्टनर और लिस्टिंग डेस्क' : 'Partner & Listing Desk'}</span>
            </div>

            <h2
              id="property-form-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] leading-tight"
            >
              {isHi
                ? 'अपनी प्रॉपर्टी जोड़ें या मौजूदा लिस्टिंग क्लेम करें'
                : 'Submit Your Property or Claim a Map Listing'}
            </h2>

            <p className="text-sm text-[#4C524E] leading-relaxed">
              {isHi
                ? 'नीचे दिया गया 1-मिनट का फॉर्म भरें। आपकी जानकारी सीधे हमारे एडमिन डेस्क तक निजी रूप से पहुंचेगी और हम आपसे व्हाट्सएप या कॉल पर संपर्क करेंगे।'
                : 'Fill out this 1-minute form. Your property details are routed privately to our JAWAI CONNECT coordinator so we can verify your listing and reach back on your mobile or WhatsApp.'}
            </p>

            {/* Plan / Mode Selector */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[#1A1D1B]">
                {isHi ? 'अनुरोध का प्रकार चुनें:' : 'Select request type:'}
              </p>
              <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Listing type">
                {(
                  [
                    {
                      id: 'free',
                      en: 'Free Directory Listing (New Property)',
                      hi: 'फ्री डायरेक्टरी लिस्टिंग (नई प्रॉपर्टी)',
                    },
                    {
                      id: 'claim',
                      en: 'Claim & Verify Existing Map Listing',
                      hi: 'मौजूदा मैप लिस्टिंग क्लेम व अपडेट करें',
                    },
                    {
                      id: 'featured',
                      en: 'Featured Partner Placement Inquiry',
                      hi: 'फीचर्ड पार्टनर बनने के लिए पूछताछ',
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={listingPlan === option.id}
                    onClick={() => setListingPlan(option.id)}
                    className={`text-left px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      listingPlan === option.id
                        ? 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E]'
                        : 'border-[#DDD6C9] bg-[#F7F4EE]/70 text-[#4C524E] hover:border-[#1C3B2E]/60 hover:text-[#1A1D1B]'
                    }`}
                  >
                    <span>{isHi ? option.hi : option.en}</span>
                    {listingPlan === option.id && (
                      <Check className="w-4 h-4 shrink-0 text-[#1C3B2E]" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-4 space-y-1.5 text-xs text-[#4C524E]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1A1D1B]">
                <ShieldCheck className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>{isHi ? 'निजी और सीधा संपर्क' : 'Private & Direct Verification'}</span>
              </div>
              <p className="leading-relaxed">
                {isHi
                  ? 'आपका विवरण केवल लिस्टिंग सत्यापन और आपसे संपर्क करने के लिए उपयोग किया जाता है।'
                  : 'Your owner contact details are transmitted privately through our server strictly to verify your listing and coordinate with you.'}
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            {referenceId ? (
              <div
                className="rounded-xl border border-[#1C3B2E]/30 bg-[#E8EFEA]/70 p-6 sm:p-8 space-y-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                      {isHi ? 'आपका लिस्टिंग अनुरोध प्राप्त हो गया!' : 'Property Listing Request Received'}
                    </h3>
                    <p className="text-sm text-[#4C524E] leading-relaxed">
                      {isHi
                        ? 'धन्यवाद! आपकी प्रॉपर्टी की जानकारी हमारे पार्टनर डेस्क को सफलतापूर्वक मिल गई है। हम जल्द ही आपके मोबाइल या व्हाट्सएप नंबर पर संपर्क करेंगे।'
                        : 'Thank you! Your property details have been delivered to our partner desk. We will review your listing and reach out on your mobile or WhatsApp shortly.'}
                    </p>
                    <p className="text-xs font-mono text-[#1C3B2E] pt-1 tabular-nums">
                      {isHi ? 'संदर्भ संख्या:' : 'Reference ID:'} {referenceId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReferenceId(null)}
                    className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
                  >
                    {isHi ? 'एक और प्रॉपर्टी जोड़ें' : 'Submit Another Property'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/map')}
                    className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] transition-colors cursor-pointer"
                  >
                    {isHi ? 'लाइव मैप देखें' : 'View Live Map'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="partner-company-hp">Company</label>
                  <input
                    id="partner-company-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="partner-property-name"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'होटल / रिसॉर्ट / कैंप का नाम *' : 'Property / Business Name *'}
                    </label>
                    <input
                      id="partner-property-name"
                      type="text"
                      required
                      maxLength={120}
                      value={propertyName}
                      onChange={(e) => setPropertyName(e.target.value)}
                      placeholder={
                        isHi
                          ? 'जैसे: जवाई हेरिटेज कैंप / बेरा सफारी लॉज'
                          : 'e.g., Jawai Heritage Camp / Bera Safari Lodge'
                      }
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-category"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'श्रेणी *' : 'Property Category *'}
                    </label>
                    <select
                      id="partner-category"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {PROPERTY_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {isHi ? cat.hi : cat.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-area"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'गांव / क्षेत्र *' : 'Village / Area *'}
                    </label>
                    <select
                      id="partner-area"
                      value={locationArea}
                      onChange={(e) => setLocationArea(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {JAWAI_AREAS.map((area) => (
                        <option key={area.id} value={area.id}>
                          {isHi ? area.hi : area.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-owner-name"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'मालिक / मैनेजर का नाम *' : 'Owner / Manager Name *'}
                    </label>
                    <input
                      id="partner-owner-name"
                      type="text"
                      required
                      maxLength={80}
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder={isHi ? 'आपका पूरा नाम' : 'Your full name'}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-mobile"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Mobile / WhatsApp Number *'}
                    </label>
                    <input
                      id="partner-mobile"
                      type="tel"
                      required
                      maxLength={24}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="partner-email"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Owner / Booking Email (optional)
                    </label>
                    <input
                      id="partner-email"
                      type="email"
                      maxLength={120}
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder="bookings@yourresort.com"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="partner-website"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Website, Google Maps, or Instagram Link (optional)
                    </label>
                    <input
                      id="partner-website"
                      type="text"
                      maxLength={200}
                      value={websiteOrSocial}
                      onChange={(e) => setWebsiteOrSocial(e.target.value)}
                      placeholder="https://yourresort.com or @yourinstagram"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  {osmUrl && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="partner-osm"
                        className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                      >
                        {isHi ? 'OpenStreetMap लिंक (क्लेम के लिए)' : 'OpenStreetMap Listing URL (Claiming)'}
                      </label>
                      <input
                        id="partner-osm"
                        type="text"
                        maxLength={240}
                        value={osmUrl}
                        onChange={(e) => setOsmUrl(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] font-mono text-xs text-[#4C524E] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                      />
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="partner-details"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      {isHi
                        ? 'प्रॉपर्टी की विशेषताएं या अपडेट विवरण *'
                        : 'About Your Property / What You Want Listed *'}
                    </label>
                    <textarea
                      id="partner-details"
                      required
                      rows={4}
                      maxLength={1400}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder={
                        isHi
                          ? 'जैसे: 8 लक्ज़री टेंट, जवाई बांध से 5 किमी, सुबह-शाम सफारी व्यवस्था, शुद्ध शाकाहारी मारवाड़ी भोजन...'
                          : 'e.g., 8 luxury tents near Bera granite hills, 5 km from Jawai Dam, morning/evening safari coordination, family dining...'
                      }
                      className="w-full p-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] resize-y"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div
                    className="rounded-lg border border-[#7A3E2D]/30 bg-[#7A3E2D]/5 p-3.5 space-y-2.5"
                    role="alert"
                  >
                    <p className="text-xs font-medium text-[#7A3E2D] leading-relaxed">
                      {errorMsg}
                    </p>
                    {fallbackMailto && (
                      <a
                        href={fallbackMailto}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-[#1C3B2E] bg-[#FDFCF9] text-xs font-semibold text-[#1C3B2E] hover:bg-[#E8EFEA] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isHi
                            ? `ईमेल ऐप से सीधे भेजें (${OFFICIAL_INQUIRY_EMAIL})`
                            : `Send Directly via Email App (${OFFICIAL_INQUIRY_EMAIL})`}
                        </span>
                      </a>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-w-[230px] h-12 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{isHi ? 'भेजा जा रहा है...' : 'Submitting Listing...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {listingPlan === 'claim'
                          ? isHi
                            ? 'लिस्टिंग क्लेम अनुरोध भेजें'
                            : 'Submit Listing Claim'
                          : listingPlan === 'featured'
                            ? isHi
                              ? 'फीचर्ड पार्टनर अनुरोध भेजें'
                              : 'Send Featured Partner Inquiry'
                            : isHi
                              ? 'फ्री लिस्टिंग सबमिट करें'
                              : 'Submit Free Property Listing'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5. LOCAL OUTREACH / SHARE BAR */}
      <section className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#1C3B2E]">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'स्थानीय जवाई नेटवर्क' : 'Local Jawai Hospitality Network'}</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            {isHi
              ? 'क्या आप किसी अन्य जवाई होटल या सफारी ऑपरेटर को जानते हैं?'
              : 'Know a Hotel, Homestay, or Safari Operator Around Jawai?'}
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            {isHi
              ? 'इस पेज का लिंक सीधे WhatsApp पर शेयर करें ताकि बेरा, जवाई बांध, सुमेरपुर और फालना के स्थानीय व्यवसाय भी फ्री में जुड़ सकें।'
              : 'Forward this partner page directly on WhatsApp so local stays and jeep operators across Bera, Jawai Bandh, Sumerpur, and Falna can list for free.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={whatsappShareHref}
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>{isHi ? 'WhatsApp पर भेजें' : 'Send on WhatsApp'}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyPartnerLink}
            className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>{isHi ? 'लिंक कॉपी हुआ' : 'Link Copied'}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>{isHi ? 'लिंक कॉपी करें' : 'Copy Partner Link'}</span>
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}
