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
import { useGeoRegion } from '../context/GeoRegionContext';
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
  'Luxury Leopard Camp',
  'Resort / Lodge',
  'Hotel / Guest House',
  'Homestay / Farm Stay',
  'Safari / Jeep Operator',
  'Restaurant / Cafe',
];

const JAWAI_AREAS = [
  { id: 'Bera', label: 'Bera' },
  { id: 'Jawai Bandh', label: 'Jawai Bandh' },
  { id: 'Sena', label: 'Sena' },
  { id: 'Perwa', label: 'Perwa' },
  { id: 'Bisalpur', label: 'Bisalpur' },
  { id: 'Sumerpur', label: 'Sumerpur' },
  { id: 'Falna', label: 'Falna' },
  { id: 'Bijapur', label: 'Bijapur' },
  { id: 'Nearby Pali / Sirohi', label: 'Nearby Pali / Sirohi Area' },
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
  const { t } = useLanguage();
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();

  useSeo(getRouteSeoData('/list-property', window.location.origin));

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

  const whatsappShareText = `Own a hotel, resort, homestay, or safari camp near Jawai, Bera, Sumerpur, or Falna? List it free on JAWAI CONNECT and receive direct tourist inquiries: ${partnerPageUrl}`;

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
        lang: 'en',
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
      setErrorMsg('Network error while sending your listing request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!canSeeIndiaPartnerOnboarding) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-8">
        <Breadcrumbs
          items={[
            { label: t.nav.home, path: '/' },
            { label: 'Explore Stays' },
          ]}
          onNavigate={onNavigate}
        />

        <section className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-10 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#E8EFEA] text-[#1C3B2E] flex items-center justify-center mx-auto">
            <Globe className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2 max-w-2xl mx-auto">
            <p className="text-xs font-medium text-[#1C3B2E]">
              International Travelers · Verified Jawai Directory
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] [text-wrap:balance]">
              Property &amp; Camp Listing Is Open to India / Jawai Hosts Only
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C524E] leading-relaxed">
              Partner onboarding for hotels, resorts, and safari camps is currently available only
              for local hosts accessing from India. As soon as a property or safari operator is
              verified, it appears automatically here for travelers in every country worldwide.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="/map"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/map');
              }}
              className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Explore Live Jawai Map</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/guide/jawai-hotels-resorts-stay"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/guide/jawai-hotels-resorts-stay');
              }}
              className="h-11 px-5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Hotels, Resorts &amp; Camps Guide</span>
            </a>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: 'List Your Property' },
        ]}
        onNavigate={onNavigate}
      />

      {/* 1. HERO: VALUE PROPOSITION + SAMPLE PARTNER PREVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Editorial Proposition */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#1C3B2E]">
            <span>For Jawai Hotels, Resorts, Camps &amp; Safari Operators</span>
            <span aria-hidden="true">·</span>
            <span>Direct Owner Inquiries</span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.12] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            Get Direct Jawai Tourist Inquiries From Global Travelers
          </h1>

          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            If you run a hotel, leopard camp, resort, homestay, or safari service around Bera, Jawai Bandh, Sena, Perwa, Sumerpur, or Falna, list your property on JAWAI CONNECT. Travelers planning their trip via our Live Map, Trip Planner, and Travel Guides reach your desk directly.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToFormWithPlan('free')}
              className="h-12 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>List Your Property Free</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              <span>Share via WhatsApp</span>
            </a>
          </div>

          {/* Honest, Verifiable Platform Facts */}
          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DDD6C9] max-w-xl">
            <div>
              <dt className="text-xs text-[#4C524E]">Basic Listing</dt>
              <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1C3B2E] tabular-nums mt-0.5">
                Free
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
              <span className="font-medium text-[#1C3B2E]">Example Partner Preview</span>
              <span className="text-[#4C524E]">Verified Layout</span>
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
                  Your Resort or Camp Could Appear Here
                </p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#4C524E]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C3B2E]">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified Owner
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Bera · Jawai Bandh Belt</span>
                </div>

                <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  Your Property Name (Sample)
                </h2>

                <p className="text-xs text-[#4C524E] leading-relaxed">
                  Granite-hill wilderness stay minutes from Jawai Dam. Direct reception phone, WhatsApp inquiry link, and official website preview—zero third-party middlemen.
                </p>
              </div>

              <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => scrollToFormWithPlan('featured')}
                  className="px-3 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] font-medium inline-flex items-center gap-1.5 hover:bg-[#274E3E] transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Your Direct Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToFormWithPlan('featured')}
                  className="px-3 py-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] font-medium inline-flex items-center gap-1.5 hover:border-[#1C3B2E] transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
                  <span>Website &amp; Insta</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY LIST ON JAWAI CONNECT */}
      <section aria-labelledby="partner-benefits-heading" className="border-y border-[#DDD6C9] py-12">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-[#1C3B2E]">Built for Local Hospitality Owners</p>
          <h2
            id="partner-benefits-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            Why Jawai Stays &amp; Safari Operators Connect Here
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01.',
              title: 'Save 15–25% OTA Commissions',
              body: 'Booking portals take a heavy cut from every room night. On JAWAI CONNECT, guests discover your stay and contact your phone, WhatsApp, or website directly.',
            },
            {
              num: '02.',
              title: 'Global High-Value Traveler Reach',
              body: 'Connect directly with international travelers from the USA, UK, Canada, Australia, and Europe planning private Rajasthan wildlife holidays and luxury tented camp stays.',
            },
            {
              num: '03.',
              title: 'High-Intent Trip Planners',
              body: 'Visitors spend time using our Interactive 1–4 Day Trip Planner, Live Weather, Live Map, and 24-Photo Gallery right before finalizing where to stay.',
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
                {item.title}
              </h3>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FREE DIRECTORY LISTING vs VERIFIED FEATURED PARTNER */}
      <section aria-labelledby="listing-options-heading" className="space-y-7">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#1C3B2E]">Clear Listing Options</p>
          <h2
            id="listing-options-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            Start With a Free Listing or Request Featured Visibility
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Free Directory Listing */}
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#4C524E]">Standard Open Directory</p>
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
                  'Direct guest inquiries — free basic listing',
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
              Choose Free Listing
            </button>
          </div>

          {/* Verified Featured Partner */}
          <div className="rounded-xl border border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[#D6A461]">
                  Recommended for Higher Direct Inquiries
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#FDFCF9] mt-1">
                  Verified Featured Partner
                </h3>
                <p className="text-sm text-[#E5E0D5] mt-1.5 leading-relaxed">
                  For Jawai resorts, leopard camps, and boutique stays seeking priority visibility and direct guest leads.
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-[#F7F4EE]">
                {[
                  'Everything in Free Listing plus a Verified Owner distinction',
                  'Priority placement across Home, Village Guides, and Trip Planner pages',
                  'Direct Call, WhatsApp, and Official Website action buttons',
                  'Fast priority updates whenever your seasonal details or contact numbers change',
                ].map((point) => (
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
              Inquire for Featured Partner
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
              <span>Partner &amp; Listing Desk</span>
            </div>

            <h2
              id="property-form-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] leading-tight"
            >
              Submit Your Property or Claim a Map Listing
            </h2>

            <p className="text-sm text-[#4C524E] leading-relaxed">
              Fill out this 1-minute form. Your property details are routed privately to our JAWAI CONNECT coordinator so we can verify your listing and reach out on your mobile or WhatsApp.
            </p>

            {/* Plan / Mode Selector */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-[#1A1D1B]">Select request type:</p>
              <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Listing type">
                {(
                  [
                    {
                      id: 'free',
                      label: 'Free Directory Listing (New Property)',
                    },
                    {
                      id: 'claim',
                      label: 'Claim & Verify Existing Map Listing',
                    },
                    {
                      id: 'featured',
                      label: 'Featured Partner Placement Inquiry',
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
                    <span>{option.label}</span>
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
                <span>Private &amp; Direct Verification</span>
              </div>
              <p className="leading-relaxed">
                Your owner contact details are transmitted privately through our server strictly to verify your listing and coordinate with you.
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
                      Property Listing Request Received
                    </h3>
                    <p className="text-sm text-[#4C524E] leading-relaxed">
                      Thank you! Your property details have been delivered to our partner desk. We will review your listing and reach out on your mobile or WhatsApp shortly.
                    </p>
                    <p className="text-xs font-mono text-[#1C3B2E] pt-1 tabular-nums">
                      Reference ID: {referenceId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReferenceId(null)}
                    className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
                  >
                    Submit Another Property
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/map')}
                    className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] transition-colors cursor-pointer"
                  >
                    View Live Map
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
                      Property / Business Name *
                    </label>
                    <input
                      id="partner-property-name"
                      type="text"
                      required
                      maxLength={120}
                      value={propertyName}
                      onChange={(e) => setPropertyName(e.target.value)}
                      placeholder="e.g., Jawai Heritage Camp / Bera Safari Lodge"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-category"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Property Category *
                    </label>
                    <select
                      id="partner-category"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {PROPERTY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-area"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Village / Area *
                    </label>
                    <select
                      id="partner-area"
                      value={locationArea}
                      onChange={(e) => setLocationArea(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {JAWAI_AREAS.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-owner-name"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Owner / Manager Name *
                    </label>
                    <input
                      id="partner-owner-name"
                      type="text"
                      required
                      maxLength={80}
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-mobile"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Mobile / WhatsApp Number *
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
                        OpenStreetMap Listing URL (Claiming)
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
                      About Your Property / What You Want Listed *
                    </label>
                    <textarea
                      id="partner-details"
                      required
                      rows={4}
                      maxLength={1400}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="e.g., 8 luxury tents near Bera granite hills, 5 km from Jawai Dam, morning/evening safari coordination, family dining..."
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
                        <span>Send Directly via Email App ({OFFICIAL_INQUIRY_EMAIL})</span>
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
                      <span>Submitting Listing...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {listingPlan === 'claim'
                          ? 'Submit Listing Claim'
                          : listingPlan === 'featured'
                            ? 'Send Featured Partner Inquiry'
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
            <span>Local Jawai Hospitality Network</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            Know a Hotel, Homestay, or Safari Operator Around Jawai?
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            Forward this partner page directly on WhatsApp so local stays and jeep operators across Bera, Jawai Bandh, Sumerpur, and Falna can list for free.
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
            <span>Send on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopyPartnerLink}
            className="h-11 px-4 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>Copy Partner Link</span>
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}
