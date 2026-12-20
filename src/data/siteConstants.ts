export interface RouteSeoData {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  ogLocale?: string;
  hreflangAlternates?: { hreflang: string; path: string }[];
  keywords: string;
  robots: string;
  lang: 'en';
  jsonLd: Record<string, unknown>;
}

export interface SitemapEntry {
  path: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  image?: string;
  imageTitle?: string;
  hreflangAlternates?: { hreflang: string; path: string }[];
}

export interface HomeFaqItem {
  questionEn: string;
  answerEn: string;
}

export const SITE_NAME = 'JAWAI CONNECT';
export const DEFAULT_PRODUCTION_ORIGIN = 'https://jawaiconnect.vercel.app';
export const DEFAULT_LOGO_IMAGE = '/logo.png';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';
export const DEFAULT_OG_IMAGE_ALT =
  'JAWAI CONNECT logo over sunrise view of Jawai Dam and granite hills in Pali, Rajasthan';

export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/jawaiconnect?fqnt=MXU3eGRyYW04NGRkOA==',
  facebook: 'https://www.facebook.com/share/14un8sqgvbQ/',
  youtube: 'https://youtube.com/@jawaiconnect',
} as const;

export const PARTNER_LINKS = {
  airaloIndiaEsim: 'https://airalo.tpm.lv/TNTsO3lA',
  klookTours: 'https://klook.tpm.lv/uYLZiAXv',
  airhelpFlightCompensation: 'https://airhelp.tpm.lv/IMIms0BX',
} as const;

export const JAWAI_CORE_KEYWORDS = [
  'Jawai Travel Guide',
  'Visit Jawai Rajasthan',
  'Jawai India Travel',
  'Jawai Rajasthan Tourism',
  'Jawai Wildlife Tourism',
  'Jawai Travel Experience',
  'Things to Do in Jawai',
  'Places to Visit in Jawai',
  'Jawai Holiday Guide',
  'Jawai Travel Tips',
  'Jawai Trip Planner',
  'Jawai Tourism Guide',
  'Jawai India Holiday',
  'Jawai Offbeat Travel',
  'Jawai Rajasthan Tour',
];

export const JAWAI_HASHTAGS: { tag: string; path: string }[] = [
  { tag: '#Jawai', path: '/guide/about-jawai' },
  { tag: '#JawaiDam', path: '/guide/jawai-dam-travel-guide' },
  { tag: '#JawaiDamWaterLevel', path: '/dam-status' },
  { tag: '#JawaiBandh', path: '/map?village=jawai-bandh' },
  { tag: '#JawaiLeopardSafari', path: '/guide/leopard-safari-guide' },
  { tag: '#BeraJawai', path: '/map?village=bera' },
  { tag: '#HowToReachJawai', path: '/guide/how-to-reach' },
  { tag: '#Jawai3DayItinerary', path: '/guide/jawai-3-day-itinerary' },
  { tag: '#JawaiInternationalTour', path: '/guide/international-travelers-jawai' },
  { tag: '#JawaiVsRanthambore', path: '/articles/jawai-vs-ranthambore-leopard-safari-rajasthan' },
  { tag: '#UdaipurToJodhpur', path: '/articles/udaipur-to-jodhpur-stopover-jawai-2-day-itinerary' },
  { tag: '#LuxuryTentedCampsRajasthan', path: '/articles/luxury-tented-camps-jawai-sujan-alternatives-boutique-stays' },
  { tag: '#OffbeatRajasthan', path: '/guide/international-travelers-jawai' },
  { tag: '#WhereToStayInJawai', path: '/trip-pass' },
  { tag: '#RabariHeritage', path: '/rabari-heritage' },
  { tag: '#JawaiHotels', path: '/guide/jawai-hotels-resorts-stay' },
  { tag: '#LuxuryResortsInJawai', path: '/guide/jawai-hotels-resorts-stay' },
  { tag: '#JawaiResorts', path: '/map?category=resorts' },
  { tag: '#JawaiSafariCamp', path: '/guide/jawai-safari-camps' },
  { tag: '#JawaiCamping', path: '/map?category=camping' },
  { tag: '#JawaiWildlifePhotography', path: '/guide/jawai-wildlife-guide' },
  { tag: '#JawaiRajasthan', path: '/guide/best-time-to-visit' },
  { tag: '#JawaiTourism', path: '/articles' },
  { tag: '#JawaiGallery', path: '/gallery' },
  { tag: '#JawaiTripPlanner', path: '/explore' },
  { tag: '#Rajasthan10DayItinerary', path: '/guide/rajasthan-10-day-itinerary-jawai' },
  { tag: '#UdaipurJawaiJodhpur', path: '/guide/udaipur-to-jawai-jodhpur-circuit' },
  { tag: '#RanthamboreAndJawai', path: '/guide/jaipur-ranthambore-jawai-wildlife-circuit' },
  { tag: '#RanakpurKumbhalgarh', path: '/guide/ranakpur-kumbhalgarh-jawai-heritage-route' },
  { tag: '#JaisalmerJodhpurJawai', path: '/guide/jodhpur-jaisalmer-jawai-desert-safari' },
  { tag: '#BestIndiaSafari', path: '/guide/jawai-vs-ranthambore-bandhavgarh-kabini' },
  { tag: '#India2WeekItinerary', path: '/guide/india-2-week-itinerary-golden-triangle-jawai' },
  { tag: '#SoloFemaleRajasthan', path: '/guide/solo-female-travel-rajasthan-jawai-safety' },
  { tag: '#LuxurySafariIndia', path: '/guide/luxury-safari-camps-india-jawai-alternatives' },
  { tag: '#ListYourHotelJawai', path: '/list-property' },
  { tag: '#PaliRajasthan', path: '/guide/nearby-villages' },
  { tag: '#JawaiConnect', path: '/' },
];

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildAbsoluteUrl(origin: string, pathOrUrl: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
}

export const INTERNATIONAL_HREFLANGS = ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU', 'x-default'] as const;

export const INTERNATIONAL_TARGET_COUNTRIES = [
  { '@type': 'Country', name: 'United States' },
  { '@type': 'Country', name: 'United Kingdom' },
  { '@type': 'Country', name: 'Canada' },
  { '@type': 'Country', name: 'Australia' },
  { '@type': 'Country', name: 'New Zealand' },
  { '@type': 'Country', name: 'Germany' },
  { '@type': 'Country', name: 'France' },
  { '@type': 'Country', name: 'Netherlands' },
];

export const INTERNATIONAL_AUDIENCE_NODE = {
  '@type': 'Audience',
  audienceType: 'International Wildlife & Luxury Travelers (USA, UK, Canada, Australia & Europe)',
  geographicArea: INTERNATIONAL_TARGET_COUNTRIES,
};

export function buildOrganizationNode(origin: string) {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    alternateName: ['Jawai Connect', 'Jawai Rajasthan International Travel Guide'],
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: buildAbsoluteUrl(origin, DEFAULT_LOGO_IMAGE),
      width: 512,
      height: 512,
    },
    image: buildAbsoluteUrl(origin, DEFAULT_OG_IMAGE),
    description:
      'Independent international English travel guide and live safari map for overseas travelers from the USA, UK, Canada, Australia, and Europe visiting Jawai, Rajasthan.',
    knowsLanguage: ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'],
    knowsAbout: [
      'Jawai Leopard Safari',
      'Jawai Dam Rajasthan',
      'Bera Leopard Hills',
      'Rajasthan Wildlife Tourism',
      'Luxury Tented Safari Camps India',
      'Rabari Shepherd Coexistence',
      'Udaipur to Jodhpur Road Trip',
    ],
    publishingPrinciples: `${origin}/about`,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'traveler support and listing corrections',
      url: `${origin}/contact`,
      availableLanguage: ['English'],
    },
    areaServed: INTERNATIONAL_TARGET_COUNTRIES,
    audience: INTERNATIONAL_AUDIENCE_NODE,
    sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook, SOCIAL_LINKS.youtube],
  };
}

export function buildBreadcrumbList(origin: string, items: { name: string; path: string }[]) {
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

export function countWords(blocks: { heading?: string; paragraphs: string[]; bullets?: string[] }[]): number {
  const text = blocks
    .map((b) => [b.heading || '', ...b.paragraphs, ...(b.bullets || [])].join(' '))
    .join(' ');
  return text.trim().split(/\s+/).filter(Boolean).length;
}
