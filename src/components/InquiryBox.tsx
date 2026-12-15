import { useState } from 'react';
import { CheckCircle2, Loader2, Mail, Send, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  OFFICIAL_INQUIRY_EMAIL,
  submitInquiryWithFallback,
} from '../services/inquiryDelivery';

interface InquiryBoxProps {
  id?: string;
  compact?: boolean;
}

interface InquirySuccessState {
  referenceId: string;
  name: string;
}

export function InquiryBox({ id = 'jawai-inquiry', compact = false }: InquiryBoxProps) {
  const { lang } = useLanguage();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [query, setQuery] = useState('');
  // Hidden spam honeypot field — real users never interact with it
  const [company, setCompany] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [success, setSuccess] = useState<InquirySuccessState | null>(null);

  const isHi = lang === 'hi';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFallbackMailto(null);

    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobile.trim();
    const digitsOnly = trimmedMobile.replace(/\D/g, '');
    const trimmedQuery = query.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (trimmedCity.length < 2) {
      setError('Please enter your city or country.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setError('Please enter a valid mobile or WhatsApp number (with country code if outside India).');
      return;
    }
    if (trimmedQuery.length < 8) {
      setError('Please describe your query in at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitInquiryWithFallback({
        type: 'visitor',
        name: trimmedName,
        city: trimmedCity,
        email: trimmedEmail || undefined,
        mobile: trimmedMobile,
        query: trimmedQuery,
        lang,
        company,
      });

      if (!result.ok) {
        setError(
          result.error ||
            'Could not send your inquiry right now. Please try again in a moment.'
        );
        if (result.mailtoHref) {
          setFallbackMailto(result.mailtoHref);
        }
        return;
      }

      setSuccess({
        referenceId: result.referenceId || 'JC-INQ',
        name: trimmedName,
      });
      setName('');
      setCity('');
      setEmail('');
      setMobile('');
      setQuery('');
      setCompany('');
      setFallbackMailto(null);
    } catch {
      setError(
        isHi
          ? 'नेटवर्क समस्या के कारण संदेश नहीं भेजा जा सका। कृपया दोबारा प्रयास करें।'
          : 'Network error while sending your inquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden ${
        compact ? 'p-6 sm:p-8' : 'p-6 sm:p-10'
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-medium text-[#1C3B2E]">
            {isHi ? 'जवाई यात्रा पूछताछ' : 'Jawai Travel Inquiry'}
          </p>
          <h2
            id={`${id}-heading`}
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] leading-tight"
          >
            {isHi ? 'जवाई आने की योजना बना रहे हैं? अपना सवाल पूछें' : 'Planning a Jawai Visit? Ask Us Anything'}
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            {isHi
              ? 'जवाई बांध, बेरा लेपर्ड सफारी, सबसे अच्छा मौसम, पहुंचने का रास्ता या आसपास के क्षेत्रों के बारे में कोई भी जानकारी चाहिए? नीचे फॉर्म भरें — आपका संदेश सीधे हमारी टीम तक सुरक्षित रूप से पहुंच जाएगा।'
              : 'Have a question about Jawai Dam, Bera leopard routes, best travel seasons, nearby villages, or getting here from Udaipur or Jodhpur? Send your query below and our team will receive it directly.'}
          </p>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE] p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C3B2E]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isHi ? 'निजी और सुरक्षित संदेश' : 'Private & Direct Submission'}</span>
            </div>
            <p className="text-xs text-[#4C524E] leading-relaxed">
              {isHi
                ? 'आपका नाम, शहर, मोबाइल नंबर और प्रश्न केवल आपकी पूछताछ के उत्तर के लिए उपयोग किया जाता है। किसी तीसरे पक्ष के साथ साझा नहीं किया जाता।'
                : 'Your name, city, mobile number, and message are routed privately through our server solely to respond to your inquiry.'}
            </p>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7">
          {success ? (
            <div className="rounded-xl border border-[#1C3B2E]/25 bg-[#E8EFEA]/60 p-6 sm:p-7 space-y-4">
              <CheckCircle2 className="w-8 h-8 text-[#1C3B2E]" aria-hidden="true" />
              <div className="space-y-1.5">
                <h3 className="font-serif text-2xl font-medium text-[#1A1D1B]">
                  {isHi ? 'आपकी पूछताछ सफलतापूर्वक भेज दी गई है' : 'Inquiry Sent Successfully'}
                </h3>
                <p className="text-sm text-[#4C524E] leading-relaxed">
                  {isHi ? (
                    <>
                      धन्यवाद, <strong>{success.name}</strong>। आपका संदेश हमारी टीम को मिल गया है।
                      संदर्भ संख्या:{' '}
                      <span className="font-mono text-xs text-[#1A1D1B]">{success.referenceId}</span>
                    </>
                  ) : (
                    <>
                      Thank you, <strong>{success.name}</strong>. Your Jawai travel inquiry has been
                      sent to our team. Reference ID:{' '}
                      <span className="font-mono text-xs text-[#1A1D1B]">{success.referenceId}</span>
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSuccess(null)}
                className="h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
              >
                {isHi ? 'एक और सवाल पूछें' : 'Send Another Inquiry'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Off-screen honeypot field for basic bot mitigation */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor={`${id}-company`}>Company</label>
                <input
                  id={`${id}-company`}
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${id}-name`}
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    {isHi ? 'नाम (Name) *' : 'Name *'}
                  </label>
                  <input
                    id={`${id}-name`}
                    name="name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isHi ? 'अपना पूरा नाम लिखें' : 'Enter your full name'}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${id}-city`}
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    City / Country *
                  </label>
                  <input
                    id={`${id}-city`}
                    name="city"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., London, New York, Toronto, Sydney"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${id}-email`}
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    Email Address (optional)
                  </label>
                  <input
                    id={`${id}-email`}
                    name="email"
                    type="email"
                    maxLength={120}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${id}-mobile`}
                    className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                  >
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    id={`${id}-mobile`}
                    name="mobile"
                    type="tel"
                    required
                    maxLength={24}
                    autoComplete="tel"
                    inputMode="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="e.g., +1 / +44 / +61 / +91 ..."
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${id}-query`}
                  className="block text-xs font-semibold text-[#1A1D1B] mb-1.5"
                >
                  {isHi ? 'आपका प्रश्न / पूछताछ (Query) *' : 'Your Query *'}
                </label>
                <textarea
                  id={`${id}-query`}
                  name="query"
                  rows={4}
                  required
                  maxLength={1200}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isHi
                      ? 'जवाई यात्रा, सफारी समय, घूमने की जगहें या ठहरने के क्षेत्र के बारे में अपना सवाल लिखें...'
                      : 'Ask about visiting Jawai Dam, safari seasons, nearby villages, routes, or travel tips...'
                  }
                  className="w-full p-3.5 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E] focus:bg-[#FDFCF9]"
                />
              </div>

              {error && (
                <div
                  className="rounded-lg border border-[#7A3E2D]/30 bg-[#7A3E2D]/5 p-3.5 space-y-2.5"
                  role="alert"
                >
                  <p className="text-xs font-medium text-[#7A3E2D] leading-relaxed">{error}</p>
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
                className="w-full sm:w-auto h-11 px-6 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>{isHi ? 'भेजा जा रहा है...' : 'Sending Inquiry...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isHi ? 'पूछताछ भेजें (Submit)' : 'Submit Inquiry'}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
