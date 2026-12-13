import { ArrowRight } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { useLanguage } from '../context/LanguageContext';
import { getRouteSeoData } from '../data/seoRoutes';
import { Breadcrumbs } from '../components/Breadcrumbs';

interface LegalPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: LegalPageProps) {
  const { lang, t } = useLanguage();
  useSeo(getRouteSeoData('/about', window.location.origin, lang));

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

      {lang === 'hi' ? (
        <section className="space-y-4 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
          <h2 className="font-serif text-2xl font-medium text-[#1A1D1B]">
            हमारे मूल सिद्धांत
          </h2>
          <p>
            जवाई बांध, बेरा, सेणा और पेरवा जैसे शांत ग्रामीण पर्यटन स्थलों की ऑनलाइन जानकारी अक्सर पुरानी कॉपी की गई तस्वीरों, असत्यापित कीमतों और नकली रिव्यूज़ से भरी रहती है। JAWAI CONNECT को एक शांत, सटीक और पारदर्शी विकल्प के रूप में बनाया गया है।
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>केवल ओपन डेटा:</strong> मैप टाइल्स, लोकेशन सर्च और स्थानों का विवरण सीधे सार्वजनिक OpenStreetMap (Nominatim और Overpass API) से आता है।
            </li>
            <li>
              <strong>कोई मनगढ़ंत जानकारी नहीं:</strong> हम केवल वही विवरण दिखाते हैं जो वास्तव में OpenStreetMap पर उपलब्ध है—कभी भी नकली कमरों के रेट, फ़र्ज़ी स्टार रेटिंग या बनावटी बैज नहीं दिखाते।
            </li>
            <li>
              <strong>बिना कॉपी की गई होटल तस्वीरें:</strong> बिज़नेस कार्ड पर चोरी की गई फ़ोटो की जगह स्पष्ट श्रेणी आइकन और साफ लेआउट का उपयोग किया जाता है।
            </li>
            <li>
              <strong>केवल जानकारीपूर्ण मंच:</strong> हम होटल बुकिंग, सफ़ारी टिकट या ऑनलाइन भुगतान नहीं लेते—यात्री सीधे प्रॉपर्टी से संपर्क करते हैं।
            </li>
          </ul>
        </section>
      ) : (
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
      )}

      <section className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-3">
        <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
          {lang === 'hi'
            ? 'क्या किसी लिस्टिंग में सुधार या हटाने की आवश्यकता है?'
            : 'Need a Listing Corrected or Removed?'}
        </h2>
        <p className="text-sm text-[#4C524E] leading-relaxed">
          {lang === 'hi'
            ? 'यदि आप जवाई के आसपास कोई होटल, रिज़ॉर्ट, कैंप या पर्यटन स्थल संचालित करते हैं और कोई पुरानी जानकारी देखते हैं, तो सहायता के लिए हमारे संपर्क एवं सुधार पेज पर जाएँ।'
            : 'If you manage a property or local attraction around Jawai and notice outdated public data, visit our Contact & Correction page for assistance.'}
        </p>
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/contact');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C3B2E] hover:underline"
        >
          <span>{lang === 'hi' ? 'संपर्क और सुधार पेज पर जाएँ' : 'Go to Contact & Corrections'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
    </main>
  );
}

export function PrivacyPage({ onNavigate }: LegalPageProps) {
  const { lang, t } = useLanguage();
  useSeo(getRouteSeoData('/privacy', window.location.origin, lang));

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
          {lang === 'hi'
            ? 'JAWAI CONNECT लोकेशन अनुमति, सार्वजनिक मैप अनुरोध और यात्री पूछताछ को कैसे संभालता है।'
            : 'How JAWAI CONNECT handles location permissions, public map requests, and user inquiries.'}
        </p>
      </header>

      {lang === 'hi' ? (
        <div className="space-y-6 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              1. लोकेशन सेवाएँ (&ldquo;मेरे पास&rdquo;)
            </h2>
            <p>
              जब आप &ldquo;मेरे पास होटल खोजें&rdquo; या &ldquo;मेरे पास&rdquo; पर क्लिक करते हैं, तो आपका ब्राउज़र आपके भौगोलिक निर्देशांक पढ़ने की अनुमति माँगता है। इन निर्देशांकों का उपयोग केवल आपके ब्राउज़र में मैप को केंद्रित करने और Overpass API के ज़रिए नज़दीकी सार्वजनिक OpenStreetMap स्थान दिखाने के लिए होता है। हम आपकी लाइव GPS लोकेशन किसी बाहरी सर्वर पर सेव नहीं करते।
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              2. तृतीय-पक्ष OpenStreetMap सेवाएँ
            </h2>
            <p>
              मैप टाइल्स लोड करने, स्थान खोजने और आसपास की लिस्टिंग देखने पर आपके ब्राउज़र से सीधे सार्वजनिक OpenStreetMap टाइल सर्वर, Nominatim और Overpass API को अनुरोध भेजे जाते हैं। वे सेवाएँ OpenStreetMap Foundation की गोपनीयता नीति के अंतर्गत आती हैं।
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              3. ब्राउज़र कैशिंग और संपर्क फ़ॉर्म
            </h2>
            <p>
              वेबसाइट को तेज़ रखने और OpenStreetMap API की सीमाओं का सम्मान करने के लिए JAWAI CONNECT हाल के मैप डेटा को अस्थायी रूप से आपके ब्राउज़र के लोकल स्टोरेज में कैश करता है। हम कभी भी कोई भुगतान या बैंकिंग जानकारी एकत्र नहीं करते।
            </p>
          </section>

          <p className="text-sm text-[#4C524E] pt-2">
            गोपनीयता या डेटा हटाने से जुड़े किसी भी प्रश्न के लिए हमारे{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="text-[#1C3B2E] font-medium underline"
            >
              संपर्क और सुधार पेज
            </a>{' '}
            पर संदेश भेजें।
          </p>
        </div>
      ) : (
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
              To respect OpenStreetMap API rate limits and speed up repeat visits, JAWAI CONNECT caches recent Overpass and Nominatim responses temporarily in your browser’s local storage. Correction or contact requests submitted in Phase 1 are recorded locally for reference; no payment or financial data is ever collected.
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
      )}
    </main>
  );
}

export function DisclaimerPage({ onNavigate }: LegalPageProps) {
  const { lang, t } = useLanguage();
  useSeo(getRouteSeoData('/disclaimer', window.location.origin, lang));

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
          {lang === 'hi'
            ? 'यात्रा की योजना बनाने या OpenStreetMap पर सूचीबद्ध स्थानों से संपर्क करने से पहले कृपया इसे पढ़ें।'
            : 'Please read before planning travel or contacting establishments listed through OpenStreetMap.'}
        </p>
      </header>

      {lang === 'hi' ? (
        <div className="space-y-6 text-[15px] text-[#1A1D1B]/90 leading-[1.75]">
          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              केवल जानकारीपूर्ण डायरेक्टरी
            </h2>
            <p>
              JAWAI CONNECT एक स्वतंत्र पर्यटन सूचना मंच है। यह कोई होटल बुकिंग पोर्टल, ट्रैवल एजेंसी या सरकारी प्राधिकरण <strong>नहीं</strong> है। हम ऑनलाइन भुगतान नहीं लेते, कमरों की उपलब्धता की गारंटी नहीं देते, किसी विशेष सफ़ारी ऑपरेटर का प्रचार नहीं करते और न ही व्यावसायिक कीमतें तय करते हैं।
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              OpenStreetMap डेटा की सटीकता और श्रेय
            </h2>
            <p>
              सभी मैप टाइल्स और बिज़नेस/पर्यटन स्थल लिस्टिंग{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1C3B2E] underline font-medium"
              >
                OpenStreetMap
              </a>{' '}
              योगदानकर्ताओं द्वारा Open Database License (ODbL) के तहत उपलब्ध कराई जाती हैं। चूँकि यह कम्युनिटी-आधारित डेटा है, इसलिए कुछ जानकारी अधूरी या पुरानी हो सकती है। यात्रा से पहले हमेशा संबंधित होटल, संचालक या स्थानीय प्रशासन से फ़ोन नंबर, समय, परमिट और रास्ते की सीधी पुष्टि करें।
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              सामान्य क्षेत्रीय तस्वीरें
            </h2>
            <p>
              होमपेज और गाइड अनुभाग में दिखाई गई प्राकृतिक तस्वीरें जवाई की ग्रेनाइट पहाड़ियों और जलाशय के सामान्य क्षेत्रीय दृश्य हैं—वे किसी विशेष होटल, रिज़ॉर्ट या निजी संपत्ति का प्रतिनिधित्व नहीं करतीं।
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-serif text-xl font-medium text-[#1A1D1B]">
              सुधार और हटाने के अनुरोध
            </h2>
            <p>
              यदि आपको लगता है कि OpenStreetMap से दिखने वाली किसी लिस्टिंग में कोई त्रुटि है या उसे हटाने में सहायता चाहिए, तो कृपया हमारे{' '}
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="text-[#1C3B2E] font-medium underline"
              >
                सुधार और हटाने के पेज
              </a>{' '}
              पर सूचना दें।
            </p>
          </section>
        </div>
      ) : (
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
      )}
    </main>
  );
}
