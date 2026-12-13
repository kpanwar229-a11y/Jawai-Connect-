import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Mail } from 'lucide-react';
import type { OsmPlace } from '../types/osm';
import {
  submitCorrectionRequest,
  type CorrectionRequestRecord,
} from '../services/firebase/architecture';
import {
  buildInquiryMailtoHref,
  submitInquiryWithFallback,
} from '../services/inquiryDelivery';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { getRouteSeoData, SOCIAL_LINKS } from '../data/seoRoutes';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { InquiryBox } from '../components/InquiryBox';

interface ContactCorrectionPageProps {
  prefilledPlace: OsmPlace | null;
  onClearPrefill: () => void;
  onNavigate: (path: string) => void;
}

export function ContactCorrectionPage({
  prefilledPlace,
  onClearPrefill,
  onNavigate,
}: ContactCorrectionPageProps) {
  const { lang, t } = useLanguage();
  const [requestType, setRequestType] =
    useState<CorrectionRequestRecord['requestType']>('correction');
  const [placeName, setPlaceName] = useState('');
  const [osmReference, setOsmReference] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [details, setDetails] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<CorrectionRequestRecord | null>(null);
  const [emailDelivered, setEmailDelivered] = useState(false);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  useSeo(getRouteSeoData('/contact', window.location.origin, lang));

  useEffect(() => {
    if (prefilledPlace) {
      setRequestType('correction');
      setPlaceName(prefilledPlace.name);
      setOsmReference(prefilledPlace.isDemo ? '' : prefilledPlace.osmUrl);
      setSubmittedRecord(null);
    }
  }, [prefilledPlace]);

  const requestTypeLabel = (type: CorrectionRequestRecord['requestType']) => {
    switch (type) {
      case 'correction':
        return t.contact.typeCorrection;
      case 'removal':
        return t.contact.typeRemoval;
      case 'new_osm_note':
        return t.contact.typeNewPlace;
      default:
        return t.contact.typeGeneral;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactName.trim()) {
      setFormError(lang === 'hi' ? 'कृपया अपना नाम लिखें।' : 'Please enter your name.');
      return;
    }
    if (!emailRegex.test(contactEmail.trim())) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सही ईमेल पता लिखें।'
          : 'Please enter a valid email address so we can follow up.'
      );
      return;
    }
    if (!details.trim() || details.trim().length < 10) {
      setFormError(
        lang === 'hi'
          ? 'कृपया सुधार या अनुरोध का विवरण कम से कम 10 अक्षरों में लिखें।'
          : 'Please describe the requested correction, removal, or message (at least 10 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const cleanPlaceName =
        placeName.trim() || (lang === 'hi' ? 'सामान्य पूछताछ' : 'General Inquiry');
      const record = await submitCorrectionRequest({
        requestType,
        placeName: cleanPlaceName,
        osmReference: osmReference.trim() || undefined,
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        details: details.trim(),
      });

      const inquiryPayload = {
        type: 'correction' as const,
        name: contactName.trim(),
        email: contactEmail.trim(),
        propertyName: cleanPlaceName,
        requestType: requestTypeLabel(requestType),
        osmUrl: osmReference.trim() || undefined,
        query: details.trim(),
        lang,
      };
      const delivery = await submitInquiryWithFallback(inquiryPayload);
      setEmailDelivered(delivery.ok);
      setFallbackMailto(
        delivery.mailtoHref || buildInquiryMailtoHref(inquiryPayload, record.id)
      );
      setSubmittedRecord(record);
      onClearPrefill();
    } catch {
      setFormError(
        lang === 'hi'
          ? 'आपका अनुरोध दर्ज करने में समस्या आई। कृपया पुनः प्रयास करें।'
          : 'Something went wrong while recording your request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.nav.contact },
        ]}
        onNavigate={onNavigate}
        className="mb-5"
      />
      <div className="mb-12">
        <InquiryBox id="contact-inquiry" compact />
      </div>

      <div className="max-w-2xl space-y-3 mb-8 pt-6 border-t border-[#DDD6C9]">
        <p className="text-xs font-medium text-[#1C3B2E]">{t.contact.kicker}</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B]">
          {t.contact.heading}
        </h1>
        <p className="text-base text-[#4C524E] leading-relaxed">
          {t.contact.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-8">
          {submittedRecord ? (
            <div className="space-y-4 py-4">
              <CheckCircle2 className="w-8 h-8 text-[#1C3B2E]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                {t.contact.recordedTitle}
              </h2>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                {lang === 'hi' ? (
                  <>
                    धन्यवाद, {submittedRecord.contactName}।{' '}
                    <strong>{submittedRecord.placeName}</strong> के लिए आपका{' '}
                    <strong>{requestTypeLabel(submittedRecord.requestType)}</strong> अनुरोध संदर्भ
                    आईडी{' '}
                    <span className="font-mono text-xs text-[#1A1D1B]">{submittedRecord.id}</span>{' '}
                    के साथ दर्ज कर लिया गया है।
                  </>
                ) : (
                  <>
                    Thank you, {submittedRecord.contactName}. Your{' '}
                    <strong>{submittedRecord.requestType.replace('_', ' ')}</strong> request for{' '}
                    <strong>{submittedRecord.placeName}</strong> has been logged with reference ID{' '}
                    <span className="font-mono text-xs text-[#1A1D1B]">{submittedRecord.id}</span>.
                  </>
                )}
              </p>
              <p className="text-xs text-[#4C524E] leading-relaxed bg-[#F7F4EE] border border-[#DDD6C9] rounded-lg p-3.5">
                {lang === 'hi'
                  ? 'चूँकि लाइव मैप के सभी स्थान सीधे OpenStreetMap से आते हैं, इसलिए OpenStreetMap.org पर मूल रिकॉर्ड अपडेट करना JAWAI CONNECT और अन्य सभी ओपन-मैप सेवाओं में बदलाव दिखने का सबसे तेज़ तरीका है।'
                  : 'Because live map markers are fetched directly from OpenStreetMap, updating the source record on OpenStreetMap.org is the fastest way to reflect changes across JAWAI CONNECT and all OpenStreetMap-based maps.'}
              </p>
              {!emailDelivered && fallbackMailto && (
                <div className="rounded-lg border border-[#D6A461]/60 bg-[#F7F4EE] p-3.5 space-y-2">
                  <p className="text-xs text-[#4C524E] leading-relaxed">
                    {lang === 'hi'
                      ? 'यदि आप सीधे ईमेल से भी तुरंत सूचना भेजना चाहते हैं, तो नीचे बटन पर क्लिक करें:'
                      : 'Automatic mail delivery was busy. You can also send this correction straight to our team via your email app:'}
                  </p>
                  <a
                    href={fallbackMailto}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3B2E] hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'ईमेल ऐप से भेजें' : 'Send via Email App'}</span>
                  </a>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setEmailDelivered(false);
                  setFallbackMailto(null);
                  setPlaceName('');
                  setOsmReference('');
                  setDetails('');
                }}
                className="px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
              >
                {t.contact.submitAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="requestType"
                  className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                >
                  {t.contact.requestType}
                </label>
                <select
                  id="requestType"
                  value={requestType}
                  onChange={(e) =>
                    setRequestType(e.target.value as CorrectionRequestRecord['requestType'])
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                >
                  <option value="correction">{t.contact.typeCorrection}</option>
                  <option value="removal">{t.contact.typeRemoval}</option>
                  <option value="new_osm_note">{t.contact.typeNewPlace}</option>
                  <option value="general">{t.contact.typeGeneral}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="placeName"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {t.contact.placeName}
                  </label>
                  <input
                    id="placeName"
                    type="text"
                    value={placeName}
                    onChange={(e) => setPlaceName(e.target.value)}
                    placeholder={lang === 'hi' ? 'जैसे: बेरा गेस्ट हाउस' : 'e.g., Bera Guest House'}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="osmReference"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {t.contact.osmUrl}
                  </label>
                  <input
                    id="osmReference"
                    type="url"
                    value={osmReference}
                    onChange={(e) => setOsmReference(e.target.value)}
                    placeholder="https://www.openstreetmap.org/node/..."
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contactName"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {t.contact.yourName}
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder={t.contact.yourName}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contactEmail"
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {t.contact.email}
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="details"
                  className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                >
                  {t.contact.details}
                </label>
                <textarea
                  id="details"
                  rows={4}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={t.contact.details}
                  className="w-full p-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#7A3E2D]" role="alert">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? t.contact.submitting : t.contact.submit}
              </button>
            </form>
          )}
        </div>

        {/* Side Guidance Column */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/70 p-6 space-y-3">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              {t.contact.howOsmWorksTitle}
            </h2>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              {lang === 'hi'
                ? 'JAWAI CONNECT पर हर बिज़नेस पिन सीधे सार्वजनिक OpenStreetMap रिकॉर्ड से Overpass API द्वारा लाया जाता है। हम नकली होटल डेटाबेस नहीं बनाते और न ही पेड रैंकिंग बेचते हैं।'
                : 'Every business pin on JAWAI CONNECT is fetched dynamically from public OpenStreetMap records via the Overpass API. We do not manually host scraped hotel databases or accept paid ranking placements.'}
            </p>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              {lang === 'hi'
                ? 'प्रॉपर्टी मालिक और स्थानीय निवासी सीधे OpenStreetMap पर भी पुरानी जानकारी संपादित या अपडेट कर सकते हैं:'
                : 'Property owners and residents can also edit or flag outdated information directly on OpenStreetMap:'}
            </p>
            <a
              href="https://www.openstreetmap.org/#map=12/25.0938/73.1518"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
            >
              <span>
                {lang === 'hi'
                  ? 'OpenStreetMap.org पर जवाई खोलें'
                  : 'Open Jawai on OpenStreetMap.org'}
              </span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-2.5">
            <h2 className="font-serif text-lg font-medium text-[#1A1D1B]">
              {t.contact.noBookingTitle}
            </h2>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              {lang === 'hi'
                ? 'कृपया ध्यान दें कि JAWAI CONNECT कमरों की उपलब्धता नहीं जाँचता, सफ़ारी शुल्क तय नहीं करता और न ही ऑनलाइन बुकिंग लेता है। हमेशा होटल और स्थानीय संचालकों से सीधे उनके आधिकारिक फ़ोन या वेबसाइट पर संपर्क करें।'
                : 'Please note that JAWAI CONNECT cannot check room availability, quote safari rates, or take reservations. Always contact stays and local operators directly using their publicly listed official phone or website.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-3">
            <h2 className="font-serif text-lg font-medium text-[#1A1D1B]">
              {lang === 'hi' ? 'सोशल मीडिया पर जुड़ें' : 'Follow JAWAI CONNECT'}
            </h2>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              {lang === 'hi'
                ? 'जवाई बांध के ताज़ा अपडेट, लेपर्ड सफ़ारी गाइड और ग्रामीण झलकियों के लिए हमारे आधिकारिक Instagram और Facebook पेज से जुड़ें।'
                : 'Follow our official Instagram and Facebook pages for Jawai Dam updates, Bera wildlife stories, and seasonal travel notes.'}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] px-3.5 py-2 text-xs font-medium text-[#1C3B2E] hover:border-[#1C3B2E] transition-colors"
              >
                <span>Instagram (@jawaiconnect)</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] px-3.5 py-2 text-xs font-medium text-[#1C3B2E] hover:border-[#1C3B2E] transition-colors"
              >
                <span>Facebook</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
