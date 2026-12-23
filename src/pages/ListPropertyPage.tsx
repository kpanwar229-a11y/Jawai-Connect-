import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Car,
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
  onNavigate: (path: string) => void;
}

const PARTNER_CATEGORIES = [
  'Luxury Leopard Camp',
  'Resort / Lodge',
  'Hotel / Guest House',
  'Homestay / Farm Stay',
  'Safari Driver / 4x4 Gypsy Operator',
  'Wildlife Guide / Naturalist',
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

export function ListPropertyPage({ onNavigate }: ListPropertyPageProps) {
  const { t } = useLanguage();
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();

  useSeo(getRouteSeoData('/list-property', window.location.origin));

  const [propertyName, setPropertyName] = useState('');
  const [propertyType, setPropertyType] = useState('Resort / Lodge');
  const [locationArea, setLocationArea] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [websiteOrSocial, setWebsiteOrSocial] = useState('');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [previewImgError, setPreviewImgError] = useState(false);

  const partnerPageUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/list-property`
      : 'https://jawaiconnect.vercel.app/list-property';

  const whatsappShareText = `Own a hotel, resort, safari camp, or operate a 4x4 Gypsy around Jawai, Bera, Sumerpur, or Falna? Submit a Featured Partner Placement Inquiry on JAWAI CONNECT: ${partnerPageUrl}`;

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

  const scrollToForm = (presetCategory?: string) => {
    if (presetCategory) {
      setPropertyType(presetCategory);
    }
    setReferenceId(null);
    document.getElementById('featured-partner-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFallbackMailto(null);

    const trimmedProp = propertyName.trim();
    const trimmedArea = locationArea.trim();
    const trimmedOwner = ownerName.trim();
    const trimmedOwnerEmail = ownerEmail.trim();
    const trimmedMobile = mobile.trim();
    const trimmedDetails = details.trim();
    const digitsOnly = trimmedMobile.replace(/\D/g, '');

    if (trimmedProp.length < 2) {
      setErrorMsg('Please enter your hotel, camp, resort, or safari service name.');
      return;
    }
    if (trimmedArea.length < 2) {
      setErrorMsg('Please enter your village or area name.');
      return;
    }
    if (trimmedOwner.length < 2) {
      setErrorMsg('Please enter owner, manager, or driver name.');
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
      setErrorMsg('Please write a short note about your stay or safari service (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitInquiryWithFallback({
        type: 'property_listing',
        listingPlan: 'featured',
        propertyName: trimmedProp,
        propertyType,
        locationArea: trimmedArea,
        city: trimmedArea,
        name: trimmedOwner,
        email: trimmedOwnerEmail || undefined,
        mobile: trimmedMobile,
        websiteOrSocial: websiteOrSocial.trim(),
        query: trimmedDetails,
        lang: 'en',
        company: honeypot,
      });

      if (!result.ok) {
        setErrorMsg(
          result.error ||
            'Could not send your featured partner inquiry right now. Please try again in a moment.'
        );
        if (result.mailtoHref) {
          setFallbackMailto(result.mailtoHref);
        }
        return;
      }

      setReferenceId(result.referenceId || 'JP-OK');
      setPropertyName('');
      setLocationArea('');
      setOwnerName('');
      setOwnerEmail('');
      setMobile('');
      setWebsiteOrSocial('');
      setDetails('');
      setFallbackMailto(null);
    } catch {
      setErrorMsg('Network error while sending your featured partner inquiry. Please try again.');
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
              Featured Partner Inquiries Are Open to India / Jawai Hosts &amp; Drivers Only
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C524E] leading-relaxed">
              Featured partner placement inquiries for hotels, resorts, leopard camps, and safari
              drivers are currently available only for local partners accessing from India. As soon
              as a hotel or safari driver is verified, it appears automatically here for travelers
              in every country worldwide.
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
          { label: 'Featured Partner Inquiry' },
        ]}
        onNavigate={onNavigate}
      />

      {/* 1. HERO: FEATURED PARTNER VALUE PROPOSITION + SAMPLE PREVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#1C3B2E]">
            <span>For Jawai Hotels, Resorts, Camps &amp; Safari Drivers</span>
            <span aria-hidden="true">·</span>
            <span>Featured Partner Placement</span>
          </div>

          <h1 className="font-serif text-[clamp(2rem,3.8vw,3.25rem)] font-medium leading-[1.12] tracking-tight text-[#1A1D1B] [text-wrap:balance]">
            Featured Partner Placement for Jawai Hotels &amp; Safari Drivers
          </h1>

          <p className="text-base text-[#4C524E] leading-relaxed max-w-2xl">
            Only hotel owners, resort/camp hosts, and local 4x4 safari drivers around Bera, Jawai
            Bandh, Sena, Perwa, Sumerpur, Falna, or Bijapur can submit a Featured Partner Placement
            Inquiry. Verified partners appear automatically for travelers worldwide.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => scrollToForm('Resort / Lodge')}
              className="h-12 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Hotel / Camp Inquiry</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToForm('Safari Driver / 4x4 Gypsy Operator')}
              className="h-12 px-5 rounded-lg border border-[#1C3B2E] bg-[#FDFCF9] text-[#1C3B2E] text-sm font-medium hover:bg-[#E8EFEA] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Car className="w-4 h-4" aria-hidden="true" />
              <span>Safari Driver Inquiry</span>
            </button>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] text-sm font-medium hover:border-[#1C3B2E] hover:text-[#1C3B2E] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
              <span>Share</span>
            </a>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[#DDD6C9] max-w-xl">
            <div>
              <dt className="text-xs text-[#4C524E]">Placement</dt>
              <dd className="font-serif text-xl sm:text-2xl font-medium text-[#1C3B2E] mt-0.5">
                Featured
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

        {/* Right: Sample "Featured Partner" Preview Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden flex flex-col h-full">
            <div className="px-4 py-2.5 border-b border-[#DDD6C9] bg-[#EFEAE0]/70 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#1C3B2E]">Featured Partner Preview</span>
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
                  Your Hotel, Camp, or Safari Service Could Appear Here
                </p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#4C524E]">
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C3B2E]">
                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Featured Partner
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Bera · Jawai Bandh Belt</span>
                </div>

                <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
                  Your Property or Safari Name (Sample)
                </h2>

                <p className="text-xs text-[#4C524E] leading-relaxed">
                  Priority placement across JAWAI CONNECT with direct reception phone, WhatsApp
                  inquiry link, and official website preview—zero third-party middlemen.
                </p>
              </div>

              <div className="pt-3 border-t border-[#EFEAE0] flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => scrollToForm()}
                  className="px-3 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] font-medium inline-flex items-center gap-1.5 hover:bg-[#274E3E] transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Direct Call &amp; WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToForm()}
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

      {/* 2. FEATURED PARTNER BENEFITS */}
      <section aria-labelledby="partner-benefits-heading" className="border-y border-[#DDD6C9] py-12">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-[#1C3B2E]">Featured Partner Program</p>
          <h2
            id="partner-benefits-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1"
          >
            Why Jawai Hotels &amp; Safari Drivers Choose Featured Placement
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01.',
              title: 'Direct Calls & WhatsApp Leads',
              body: 'Travelers contact your reception desk or 4x4 safari phone directly—no third-party booking portal cuts or middlemen.',
            },
            {
              num: '02.',
              title: 'Global High-Value Reach',
              body: 'Once verified, your Featured Partner card is visible automatically to travelers across India, the USA, UK, Canada, Australia, and Europe.',
            },
            {
              num: '03.',
              title: 'Priority Visibility Across Jawai',
              body: 'Featured stays and safari drivers receive priority spotlight across Home, Village Guides, Trip Planner, and Driver Directory sections.',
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

      {/* 3. VERIFIED FEATURED PARTNER PLACEMENT CARD */}
      <section aria-labelledby="listing-options-heading" className="space-y-7">
        <div className="rounded-xl border border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9] p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#D6A461]">
              Exclusively for Hotel Owners &amp; Local Safari Drivers
            </p>
            <h2
              id="listing-options-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#FDFCF9]"
            >
              Verified Featured Partner Placement
            </h2>
            <p className="text-sm text-[#E5E0D5] leading-relaxed max-w-2xl">
              Submit your inquiry below for priority Featured Partner placement. We review every
              hotel, camp, resort, homestay, and 4x4 Gypsy safari driver submission personally and
              connect directly on WhatsApp or phone.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <ul className="space-y-2.5 text-sm text-[#F7F4EE]">
              {[
                'Verified Featured Partner badge & priority placement',
                'Direct Call, WhatsApp, and Official Website buttons',
                'Visible globally to travelers from every country',
                'Fast updates when your timings or phone details change',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#D6A461] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => scrollToForm()}
              className="w-full sm:w-auto h-11 px-6 rounded-lg bg-[#FDFCF9] text-[#1C3B2E] hover:bg-[#EFEAE0] text-sm font-semibold transition-colors cursor-pointer"
            >
              Send Featured Partner Inquiry
            </button>
          </div>
        </div>
      </section>

      {/* 4. FEATURED PARTNER PLACEMENT INQUIRY FORM */}
      <section
        id="featured-partner-form"
        aria-labelledby="property-form-heading"
        className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Context */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Featured Partner Desk</span>
            </div>

            <h2
              id="property-form-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] leading-tight"
            >
              Featured Partner Placement Inquiry
            </h2>

            <p className="text-sm text-[#4C524E] leading-relaxed">
              Submit this form if you are a hotel owner, resort/camp host, or local 4x4 safari
              driver. Your details are sent privately to our JAWAI CONNECT desk so we can follow up
              on your mobile or WhatsApp with placement details.
            </p>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] p-4 space-y-1.5 text-xs text-[#4C524E]">
              <div className="flex items-center gap-1.5 font-semibold text-[#1A1D1B]">
                <ShieldCheck className="w-4 h-4 text-[#1C3B2E]" aria-hidden="true" />
                <span>Private &amp; Direct Verification</span>
              </div>
              <p className="leading-relaxed">
                Your contact details are transmitted privately through our server strictly to verify
                your property or safari service and coordinate featured placement.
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
                      Featured Partner Inquiry Received
                    </h3>
                    <p className="text-sm text-[#4C524E] leading-relaxed">
                      Thank you! Your Featured Partner Placement Inquiry has been delivered to our
                      partner desk. We will review your details and reach out on your mobile or
                      WhatsApp shortly.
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
                    Submit Another Inquiry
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
                      Hotel, Camp, Resort, or Safari Service Name *
                    </label>
                    <input
                      id="partner-property-name"
                      type="text"
                      required
                      maxLength={120}
                      value={propertyName}
                      onChange={(e) => setPropertyName(e.target.value)}
                      placeholder="e.g., Jawai Heritage Camp / Bera 4x4 Leopard Safari"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-category"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Partner Category *
                    </label>
                    <select
                      id="partner-category"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9] cursor-pointer"
                    >
                      {PARTNER_CATEGORIES.map((cat) => (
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
                    <input
                      id="partner-area"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={locationArea}
                      onChange={(e) => setLocationArea(e.target.value)}
                      placeholder="Type your village or area (e.g., Bera, Sena, Falna)"
                      list="partner-village-suggestions"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                    />
                    <datalist id="partner-village-suggestions">
                      {JAWAI_AREAS.map((area) => (
                        <option key={area.id} value={area.label} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="partner-owner-name"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      Owner / Manager / Driver Name *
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
                      Email Address (optional)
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

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="partner-details"
                      className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                    >
                      About Your Property or Safari Service *
                    </label>
                    <textarea
                      id="partner-details"
                      required
                      rows={4}
                      maxLength={1400}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="e.g., 8 luxury tents near Bera granite hills, 5 km from Jawai Dam, morning/evening 4x4 Gypsy safaris, airport transfers..."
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
                  className="w-full sm:w-auto min-w-[260px] h-12 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Sending Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Send Featured Partner Inquiry</span>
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
            <span>Local Jawai Partner Network</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B]">
            Know a Hotel Owner or Safari Driver Around Jawai?
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            Forward this page on WhatsApp so local stays and 4x4 safari operators across Bera,
            Jawai Bandh, Sumerpur, and Falna can inquire for Featured Partner placement.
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
