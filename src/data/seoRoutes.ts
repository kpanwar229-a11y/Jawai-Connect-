import { TOURISM_GUIDES, GENERIC_LANDSCAPE_IMAGES, getGuideBySlug } from './guides';
import { TRAVEL_ARTICLES, getArticleBySlug } from './articles';
import { JAWAI_VILLAGES } from './villages';

export interface RouteSeoData {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  keywords: string;
  robots: string;
  lang: 'en' | 'hi';
  jsonLd: Record<string, unknown>;
}

export interface SitemapEntry {
  path: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  image?: {
    loc: string;
    title: string;
    caption: string;
  };
}

export interface HomeFaqItem {
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
}

export const SITE_NAME = 'JAWAI CONNECT';
export const DEFAULT_OG_IMAGE = GENERIC_LANDSCAPE_IMAGES.damHero;
export const DEFAULT_OG_IMAGE_ALT =
  'Sunrise view over Jawai Dam reservoir and granite hills in Pali district, Rajasthan';

export const HOME_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Where is Jawai Dam located in Rajasthan?',
    answerEn:
      'Jawai Dam is located in Pali district of southern Rajasthan, India (25.0938° N, 73.1518° E), roughly 10 km from Sumerpur town, 145 km from Udaipur, and 165 km from Jodhpur.',
    questionHi: 'जवाई बांध राजस्थान में कहाँ स्थित है?',
    answerHi:
      'जवाई बांध दक्षिणी राजस्थान के पाली जिले में स्थित है (25.0938° N, 73.1518° E)। यह सुमेरपुर से लगभग 10 किमी, उदयपुर से 145 किमी और जोधपुर से 165 किमी दूर है।',
  },
  {
    questionEn: 'How can I find hotels, resorts, camps, or safari spots near Jawai?',
    answerEn:
      'Use the Live Map on JAWAI CONNECT to search by village name, category (Hotels, Resorts, Safari, Camping, Restaurants, Tourist Places), or click "Near Me" to discover publicly listed OpenStreetMap places around your location.',
    questionHi: 'जवाई के पास होटल, रिसॉर्ट, कैंप या सफारी स्थान कैसे खोजें?',
    answerHi:
      'JAWAI CONNECT के लाइव मैप पर गांव का नाम या श्रेणी (होटल, रिसॉर्ट, सफारी, कैंपिंग, रेस्टोरेंट, पर्यटन स्थल) चुनें, या "मेरे पास" बटन दबाकर OpenStreetMap पर उपलब्ध नज़दीकी स्थान देखें।',
  },
  {
    questionEn: 'What is the best time of year to visit Jawai?',
    answerEn:
      'October to March offers the most comfortable weather with cool mornings and mild afternoons, plus winter migratory birds at Jawai Dam from November to February. Monsoon (July–September) brings lush green hills.',
    questionHi: 'जवाई घूमने का सबसे अच्छा समय कौन सा है?',
    answerHi:
      'अक्टूबर से मार्च का समय सबसे आरामदायक होता है, जब सुबह ठंडी और दिन सुहावने रहते हैं। नवंबर से फरवरी के बीच जवाई बांध पर प्रवासी पक्षी भी देखे जा सकते हैं।',
  },
  {
    questionEn: 'Which railway station and airport are closest to Jawai?',
    answerEn:
      'Jawai Bandh (JWB) and Mori Bera (MOI) are the closest local stations, while Falna Junction (FA, ~20–30 km) is the main express train hub. The nearest airports are Udaipur (UDR) and Jodhpur (JDH).',
    questionHi: 'जवाई के सबसे नज़दीक कौन सा रेलवे स्टेशन और एयरपोर्ट है?',
    answerHi:
      'जवाई बांध (JWB) और मोरी बेरा (MOI) सबसे नज़दीकी स्टेशन हैं, जबकि फालना जंक्शन (FA, ~20–30 किमी) प्रमुख एक्सप्रेस हब है। निकटतम एयरपोर्ट उदयपुर (UDR) और जोधपुर (JDH) हैं।',
  },
  {
    questionEn: 'Does JAWAI CONNECT process hotel or safari bookings?',
    answerEn:
      'No. JAWAI CONNECT is an independent informational tourism directory powered by public OpenStreetMap data. We do not accept online payments, quote room tariffs, or guarantee availability—always confirm details directly with the establishment.',
    questionHi: 'क्या JAWAI CONNECT पर होटल या सफारी की बुकिंग होती है?',
    answerHi:
      'नहीं। JAWAI CONNECT सार्वजनिक OpenStreetMap डेटा पर आधारित एक स्वतंत्र सूचनात्मक पर्यटन डायरेक्टरी है। हम ऑनलाइन भुगतान या बुकिंग नहीं लेते—कृपया जानकारी की पुष्टि सीधे संबंधित स्थान से करें।',
  },
];

export function buildAbsoluteUrl(origin: string, pathOrUrl: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
}

function buildOrganizationNode(origin: string) {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    url: `${origin}/`,
    description:
      'Independent informational tourism discovery platform and OpenStreetMap directory for Jawai Dam, Bera, and Pali district, Rajasthan.',
    areaServed: {
      '@type': 'AdministrativeArea',
      name: 'Pali District, Rajasthan, India',
    },
  };
}

function buildBreadcrumbList(origin: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(origin, item.path),
    })),
  };
}

export function getRouteSeoData(
  pathname: string,
  origin: string,
  lang: 'en' | 'hi' = 'en'
): RouteSeoData {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalized =
    !pathname || pathname === '/'
      ? '/'
      : pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;

  const orgNode = buildOrganizationNode(cleanOrigin);
  const inLanguage = lang === 'hi' ? 'hi-IN' : 'en-IN';

  // 1. Home Page
  if (normalized === '/') {
    const title =
      lang === 'hi'
        ? 'JAWAI CONNECT – जवाई बांध, राजस्थान लाइव मैप और ट्रैवल गाइड'
        : 'JAWAI CONNECT – Jawai Dam, Rajasthan Map & Travel Guide';
    const description =
      lang === 'hi'
        ? 'जवाई को जानें। जवाई बांध, बेरा और पाली के आसपास होटल, रिसॉर्ट, सफारी, कैंपिंग, रेस्टोरेंट और पर्यटन स्थल लाइव OpenStreetMap मैप पर खोजें।'
        : 'Discover Jawai, Rajasthan. Explore nearby hotels, resorts, safari zones, camping sites, restaurants, and Jawai Dam viewpoints on a live OpenStreetMap guide.';

    return {
      title,
      description,
      canonicalPath: '/',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords:
        'Jawai, Jawai Dam, Jawai Bandh, Bera Rajasthan, Jawai leopard safari guide, Jawai hotels map, Jawai resorts, Jawai camping, Pali tourism, Rajasthan travel guide',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebSite',
            '@id': `${cleanOrigin}/#website`,
            name: SITE_NAME,
            url: `${cleanOrigin}/`,
            description,
            inLanguage: ['en-IN', 'hi-IN'],
            publisher: { '@id': `${cleanOrigin}/#organization` },
            potentialAction: {
              '@type': 'SearchAction',
              target: `${cleanOrigin}/map?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@type': 'TouristDestination',
            '@id': `${cleanOrigin}/#destination`,
            name: 'Jawai, Rajasthan',
            alternateName: ['Jawai Bandh', 'Jawai Dam Region', 'Bera Jawai'],
            description:
              'Granite hill landscape and Jawai Dam reservoir in Pali district, Rajasthan, known for pastoral heritage, winter migratory birds, and human-wildlife coexistence.',
            url: `${cleanOrigin}/`,
            image: buildAbsoluteUrl(cleanOrigin, DEFAULT_OG_IMAGE),
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 25.0938,
              longitude: 73.1518,
            },
            containedInPlace: {
              '@type': 'AdministrativeArea',
              name: 'Pali District, Rajasthan, India',
            },
            containsPlace: JAWAI_VILLAGES.map((v) => ({
              '@type': 'Place',
              name: `${v.name}, Rajasthan`,
              description: v.summary,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: v.lat,
                longitude: v.lng,
              },
            })),
          },
          {
            '@type': 'FAQPage',
            mainEntity: HOME_FAQS.map((faq) => ({
              '@type': 'Question',
              name: lang === 'hi' ? faq.questionHi : faq.questionEn,
              acceptedAnswer: {
                '@type': 'Answer',
                text: lang === 'hi' ? faq.answerHi : faq.answerEn,
              },
            })),
          },
        ],
      },
    };
  }

  // 2. Live Map Page
  if (normalized === '/map') {
    const title =
      lang === 'hi'
        ? 'लाइव मैप – जवाई बांध होटल, रिसॉर्ट, सफारी | JAWAI CONNECT'
        : 'Live Jawai Map – Hotels, Resorts & Safari | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'जवाई बांध, बेरा, सुमेरपुर और आसपास के गांवों का लाइव OpenStreetMap मैप। होटल, रिसॉर्ट, सफारी, कैंपिंग और रेस्टोरेंट की वास्तविक जानकारी खोजें।'
        : 'Search Jawai Dam, Bera, Sumerpur, and nearby Rajasthan villages on a live OpenStreetMap map. Discover hotels, resorts, camps, restaurants, and viewpoints.';

    return {
      title,
      description,
      canonicalPath: '/map',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: 'Interactive OpenStreetMap guide for Jawai Dam and Pali district',
      keywords:
        'Jawai live map, Jawai Dam map, hotels near Jawai Dam, Bera resorts map, Jawai safari map, OpenStreetMap Jawai Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'JAWAI CONNECT Live Map',
            url: `${cleanOrigin}/map`,
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            inLanguage,
            description,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
            },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Live Map', path: '/map' },
          ]),
        ],
      },
    };
  }

  // 3. Guide Pages (/guide or /guide/:slug)
  if (normalized === '/guide' || normalized.startsWith('/guide/')) {
    const rawSlug = normalized.startsWith('/guide/') ? normalized.slice('/guide/'.length) : 'about-jawai';
    const guide = getGuideBySlug(rawSlug) ?? TOURISM_GUIDES[0];
    const isValidSlug = normalized === '/guide' || Boolean(getGuideBySlug(rawSlug));
    const canonicalPath = `/guide/${guide.slug}`;
    const imagePath = guide.heroImage || DEFAULT_OG_IMAGE;

    return {
      title: guide.seoTitle,
      description: guide.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: imagePath,
      ogImageAlt: guide.heroCaption || `${guide.title} — Jawai, Rajasthan`,
      keywords: `${guide.title}, Jawai travel guide, Jawai Dam, Pali Rajasthan, ${guide.eyebrow}, Bera Jawai`,
      robots: isValidSlug
        ? 'index, follow, max-image-preview:large, max-snippet:-1'
        : 'noindex, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.seoDescription,
            inLanguage,
            articleSection: guide.eyebrow,
            image: buildAbsoluteUrl(cleanOrigin, imagePath),
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
            about: {
              '@type': 'TouristDestination',
              name: guide.mapFocus.label,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: guide.mapFocus.lat,
                longitude: guide.mapFocus.lng,
              },
            },
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Tourism Guide', path: '/guide/about-jawai' },
            { name: guide.title, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 4. Articles Index & Single Article (/articles, /articles/:slug)
  if (normalized === '/articles') {
    const title =
      lang === 'hi'
        ? 'जवाई यात्रा लेख और फील्ड नोट्स | JAWAI CONNECT'
        : 'Jawai Travel Articles & Field Notes | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'जवाई की ग्रेनाइट पहाड़ियों, शीतकालीन पक्षियों, उदयपुर-जोधपुर रोड ट्रिप और OpenStreetMap डेटा पर मौलिक यात्रा लेख पढ़ें।'
        : 'Read original travel essays on Jawai’s granite hills, winter birdwatching at Jawai Dam, Udaipur-to-Jodhpur road routes, and open tourism map data.';

    return {
      title,
      description,
      canonicalPath: '/articles',
      ogType: 'website',
      ogImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
      ogImageAlt: 'Granite boulder hills and countryside trails in Jawai, Rajasthan',
      keywords:
        'Jawai travel articles, Jawai birdwatching, Udaipur to Jodhpur via Jawai, Jawai granite hills, Rajasthan rural travel blog',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Travel Articles & Field Notes',
            description,
            url: `${cleanOrigin}/articles`,
            inLanguage,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: TRAVEL_ARTICLES.map((art, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: art.title,
                url: `${cleanOrigin}/articles/${art.slug}`,
              })),
            },
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Travel Articles', path: '/articles' },
          ]),
        ],
      },
    };
  }

  if (normalized.startsWith('/articles/')) {
    const slug = normalized.slice('/articles/'.length);
    const article = getArticleBySlug(slug);
    if (article) {
      const canonicalPath = `/articles/${article.slug}`;
      const imagePath = article.image || DEFAULT_OG_IMAGE;
      return {
        title: article.seoTitle,
        description: article.seoDescription,
        canonicalPath,
        ogType: 'article',
        ogImage: imagePath,
        ogImageAlt: article.imageCaption || `${article.title} — Jawai, Rajasthan`,
        keywords: `${article.topic}, Jawai travel article, Jawai Rajasthan, Pali district, ${article.title}`,
        robots: 'index, follow, max-image-preview:large, max-snippet:-1',
        lang,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Article',
              headline: article.title,
              description: article.seoDescription,
              articleSection: article.topic,
              inLanguage,
              image: buildAbsoluteUrl(cleanOrigin, imagePath),
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
              },
              author: { '@id': `${cleanOrigin}/#organization` },
              publisher: { '@id': `${cleanOrigin}/#organization` },
            },
            buildBreadcrumbList(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Travel Articles', path: '/articles' },
              { name: article.title, path: canonicalPath },
            ]),
          ],
        },
      };
    }
  }

  // 5. Contact & Listing Corrections
  if (normalized === '/contact') {
    const title =
      lang === 'hi'
        ? 'संपर्क और लिस्टिंग सुधार अनुरोध | JAWAI CONNECT'
        : 'Contact & Listing Corrections | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT पर किसी स्थान की जानकारी सुधारने या हटाने का अनुरोध भेजें, या OpenStreetMap पर सीधे डेटा अपडेट करना सीखें।'
        : 'Submit a listing correction, update, or removal request to JAWAI CONNECT, or learn how to update public OpenStreetMap records directly.';

    return {
      title,
      description,
      canonicalPath: '/contact',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT contact, listing correction, OpenStreetMap update Jawai, removal request',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'ContactPage',
            name: 'Contact, Corrections & Removal Requests',
            description,
            url: `${cleanOrigin}/contact`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Contact & Corrections', path: '/contact' },
          ]),
        ],
      },
    };
  }

  // 6. About Page
  if (normalized === '/about') {
    const title =
      lang === 'hi'
        ? 'JAWAI CONNECT के बारे में – जवाई पर्यटन डायरेक्टरी'
        : 'About JAWAI CONNECT – Open Jawai Tourism Guide';
    const description =
      lang === 'hi'
        ? 'जानें कि JAWAI CONNECT जवाई बांध और पाली, राजस्थान के लिए पारदर्शी OpenStreetMap पर्यटन खोज और मौलिक ट्रैवल गाइड कैसे प्रदान करता है।'
        : 'Learn how JAWAI CONNECT delivers transparent OpenStreetMap-powered tourism discovery and original travel guides for Jawai Dam and Pali, Rajasthan.';

    return {
      title,
      description,
      canonicalPath: '/about',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'About JAWAI CONNECT, open tourism directory Rajasthan, OpenStreetMap Jawai',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'AboutPage',
            name: 'About JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/about`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
        ],
      },
    };
  }

  // 7. Privacy Page
  if (normalized === '/privacy') {
    const title =
      lang === 'hi' ? 'गोपनीयता नीति | JAWAI CONNECT' : 'Privacy Policy | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT की गोपनीयता नीति: ब्राउज़र लोकेशन अनुमति, OpenStreetMap अनुरोध, लोकल कैशिंग और संपर्क फ़ॉर्म की जानकारी।'
        : 'Privacy policy for JAWAI CONNECT explaining browser geolocation handling, OpenStreetMap API queries, local caching, and contact form requests.';

    return {
      title,
      description,
      canonicalPath: '/privacy',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT privacy policy, geolocation privacy, OpenStreetMap privacy',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Privacy Policy',
            description,
            url: `${cleanOrigin}/privacy`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Privacy Policy', path: '/privacy' },
          ]),
        ],
      },
    };
  }

  // 8. Disclaimer Page
  if (normalized === '/disclaimer') {
    const title =
      lang === 'hi'
        ? 'अस्वीकरण और OpenStreetMap श्रेय | JAWAI CONNECT'
        : 'Disclaimer & OSM Attribution | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT अस्वीकरण: केवल सूचनात्मक डायरेक्टरी, OpenStreetMap ODbL डेटा सूचना, और कोई बुकिंग या मूल्य गारंटी नहीं।'
        : 'Important disclaimer for JAWAI CONNECT: informational tourism directory only, OpenStreetMap ODbL attribution, and no booking or rate guarantees.';

    return {
      title,
      description,
      canonicalPath: '/disclaimer',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT disclaimer, OpenStreetMap ODbL attribution, non-booking directory',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Disclaimer & OpenStreetMap Attribution',
            description,
            url: `${cleanOrigin}/disclaimer`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Disclaimer', path: '/disclaimer' },
          ]),
        ],
      },
    };
  }

  // Fallback for unrecognized paths: canonical to '/', noindex to prevent soft-404 indexing
  return {
    ...getRouteSeoData('/', cleanOrigin, lang),
    robots: 'noindex, follow',
  };
}

export function getSitemapEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    {
      path: '/',
      changefreq: 'weekly',
      priority: '1.0',
      image: {
        loc: DEFAULT_OG_IMAGE,
        title: 'JAWAI CONNECT – Jawai Dam, Rajasthan',
        caption: DEFAULT_OG_IMAGE_ALT,
      },
    },
    {
      path: '/map',
      changefreq: 'daily',
      priority: '0.9',
    },
  ];

  for (const guide of TOURISM_GUIDES) {
    entries.push({
      path: `/guide/${guide.slug}`,
      changefreq: 'monthly',
      priority: '0.85',
      image: guide.heroImage
        ? {
            loc: guide.heroImage,
            title: guide.title,
            caption: guide.heroCaption || guide.summary,
          }
        : undefined,
    });
  }

  entries.push({
    path: '/articles',
    changefreq: 'weekly',
    priority: '0.8',
  });

  for (const article of TRAVEL_ARTICLES) {
    entries.push({
      path: `/articles/${article.slug}`,
      changefreq: 'monthly',
      priority: '0.75',
      image: article.image
        ? {
            loc: article.image,
            title: article.title,
            caption: article.imageCaption || article.excerpt,
          }
        : undefined,
    });
  }

  entries.push(
    { path: '/about', changefreq: 'monthly', priority: '0.6' },
    { path: '/contact', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy', changefreq: 'monthly', priority: '0.4' },
    { path: '/disclaimer', changefreq: 'monthly', priority: '0.4' }
  );

  return entries;
}
