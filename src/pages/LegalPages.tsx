import { ArrowRight } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { getRouteSeoData } from '../data/seoRoutes';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface LegalPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: LegalPageProps) {
  const { t } = useLanguage();
  useSeo(getRouteSeoData('/about', window.location.origin));

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.footer.about },
        ]}
        onNavigate={onNavigate}
      />
      <header className="space-y-3 pb-6 border-b border-[#DDD6C9]">
        <p className="text-xs font-medium text-[#1C3B2E]">{t.legal.aboutKicker}</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B]">
          {t.legal.aboutTitle}
        </h1>
        <p className="text-base text-[#4C524E] leading-relaxed">
          {t.footer.tagline}
        </p>
      </header>

      <section className="space-y-4 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
        <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
          Our Guiding Principles
        </h2>
        <p>
          Rural destinations like Jawai Bandh, Bera, Sena, and Perwa are often misrepresented online by aggregator sites filled with recycled photographs, unverified prices, and automated reviews. JAWAI CONNECT was built as a calm, honest alternative.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Open Data Only:</strong> Map tiles, geocoding, and business records come directly from OpenStreetMap (Nominatim &amp; Overpass API).
          </li>
          <li>
            <strong>Zero Fabricated Fields:</strong> We display only the tags actually published in OpenStreetMap—never invented room rates, fake star ratings, or artificial verification badges.
          </li>
          <li>
            <strong>No Copied Hotel Photos:</strong> Business cards use clear category icons and neutral placeholders instead of scraped images.
          </li>
          <li>
            <strong>Informational Purpose:</strong> We do not process hotel reservations, safari bookings, or online payments.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-3">
        <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
          Need a Listing Corrected or Removed?
        </h2>
        <p className="text-sm text-[#4C524E] leading-relaxed">
          If you manage a property or local attraction around Jawai and notice outdated public data, visit our Contact &amp; Correction page for assistance.
        </p>
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
        >
          <span>Go to Contact &amp; Corrections</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}

export function PrivacyPage({ onNavigate }: LegalPageProps) {
  const { t } = useLanguage();
  useSeo(getRouteSeoData('/privacy', window.location.origin));

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.footer.privacy },
        ]}
        onNavigate={onNavigate}
      />
      <header className="space-y-3 pb-6 border-b border-[#DDD6C9]">
        <p className="text-xs font-medium text-[#1C3B2E]">{t.legal.privacyKicker}</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B]">
          {t.legal.privacyTitle}
        </h1>
        <p className="text-sm text-[#4C524E]">
          How JAWAI CONNECT handles location permissions, public map requests, and user inquiries.
        </p>
      </header>

      <div className="space-y-6 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            1. Location Services (&ldquo;Near Me&rdquo;)
          </h2>
          <p>
            When you click &ldquo;Find Hotels Near Me&rdquo; or &ldquo;Near Me&rdquo;, your browser asks for permission to read your geographic coordinates. Coordinates are used strictly in your browser to center the Leaflet map and query nearby public OpenStreetMap records via the Overpass API. We do not store your real-time GPS location on external servers.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            2. Third-Party Map Services (OpenStreetMap &amp; Google Maps Platform)
          </h2>
          <p>
            Loading map tiles, searching place names, and discovering nearby listings sends direct requests from your browser to public OpenStreetMap services (tile servers, Nominatim, Overpass API) and, when enriching sparse rural areas or place details, to Google Maps Platform (Maps JavaScript API &amp; Places API). By using Google Maps features on this site, you are bound by the{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1C3B2E] font-medium underline"
            >
              Google Maps/Google Earth Additional Terms of Service
            </a>{' '}
            and the{' '}
            <a
              href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1C3B2E] font-medium underline"
            >
              Google Privacy Policy
            </a>
            . OpenStreetMap requests are governed by the OpenStreetMap Foundation privacy policy.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            3. Browser Caching &amp; Contact Forms
          </h2>
          <p>
            To respect OpenStreetMap API rate limits and speed up repeat visits, JAWAI CONNECT caches recent Overpass and Nominatim responses temporarily in your browser’s local storage. Correction or contact requests are recorded for administrative follow-up; no payment or financial data is ever collected.
          </p>
        </section>

        <p className="text-sm text-[#4C524E] pt-2">
          Questions regarding privacy or data removal can be sent via our{' '}
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="text-[#1C3B2E] font-medium underline"
          >
            Contact &amp; Corrections page
          </a>
          .
        </p>
      </div>
    </main>
  );
}

export function DisclaimerPage({ onNavigate }: LegalPageProps) {
  const { t } = useLanguage();
  useSeo(getRouteSeoData('/disclaimer', window.location.origin));

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      <Breadcrumbs
        items={[
          { label: t.nav.home, path: '/' },
          { label: t.footer.disclaimer },
        ]}
        onNavigate={onNavigate}
      />
      <header className="space-y-3 pb-6 border-b border-[#DDD6C9]">
        <p className="text-xs font-medium text-[#1C3B2E]">{t.legal.disclaimerKicker}</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1B]">
          {t.legal.disclaimerTitle}
        </h1>
        <p className="text-sm text-[#4C524E]">
          Please read before planning travel or contacting establishments listed through OpenStreetMap.
        </p>
      </header>

      <div className="space-y-6 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            Informational Directory Only
          </h2>
          <p>
            JAWAI CONNECT is an independent tourism information resource. It is <strong>not</strong> a hotel booking platform, travel agency, or government authority. We do not accept online payments, guarantee room availability, endorse specific safari operators, or verify commercial pricing.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            OpenStreetMap Data Accuracy &amp; Attribution
          </h2>
          <p>
            All map tiles and dynamic business or attraction listings are sourced from{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1C3B2E] underline font-medium"
            >
              OpenStreetMap
            </a>{' '}
            contributors under the Open Database License (ODbL). Because OpenStreetMap is community-maintained, listings around Jawai may be incomplete, temporarily closed, relocated, or outdated. Always verify phone numbers, operating hours, permits, and directions directly with the relevant establishment or local authorities before traveling.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            Generic Regional Imagery
          </h2>
          <p>
            Landscape visuals shown on editorial guide and homepage hero sections represent generic regional scenery of Jawai’s granite hills and reservoir—they do not represent any specific hotel, resort, or private property.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
            Corrections &amp; Removal Requests
          </h2>
          <p>
            If you believe a listing displayed from OpenStreetMap contains an error or requires removal assistance, please submit a notice through our{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="text-[#1C3B2E] font-medium underline"
            >
              Correction &amp; Removal page
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
