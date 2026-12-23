import { TOURISM_GUIDES, GENERIC_LANDSCAPE_IMAGES, getGuideBySlug } from './guides.ts';
import { getPublishedArticles, getArticleBySlug } from './articles.ts';
import { JAWAI_VILLAGES } from './villages.ts';
import {
  VILLAGE_LANDING_PROFILES,
  getVillageCoordinates,
  getVillageLandingBySlug,
} from './villageLandingPages.ts';
import { JAWAI_GALLERY_PHOTOS } from './gallery.ts';
import { COUNTRY_GUIDES, getCountryGuideBySlug } from './countryGuides.ts';
import { GUIDE_FAQS_BY_SLUG } from './guideFaqs.ts';

import {
  DEFAULT_LOGO_IMAGE,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_PRODUCTION_ORIGIN,
  INTERNATIONAL_AUDIENCE_NODE,
  INTERNATIONAL_HREFLANGS,
  INTERNATIONAL_TARGET_COUNTRIES,
  JAWAI_CORE_KEYWORDS,
  JAWAI_HASHTAGS,
  SITE_NAME,
  SOCIAL_LINKS,
  buildAbsoluteUrl,
  buildBreadcrumbList,
  buildOrganizationNode,
  countWords,
  escapeHtml,
  escapeXml,
  type HomeFaqItem,
  type RouteSeoData,
  type SitemapEntry,
} from './siteConstants.ts';
import { HOME_FAQS, getHomeSeoData } from './homeSeo.ts';

export {
  DEFAULT_LOGO_IMAGE,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_PRODUCTION_ORIGIN,
  HOME_FAQS,
  JAWAI_CORE_KEYWORDS,
  JAWAI_HASHTAGS,
  SITE_NAME,
  SOCIAL_LINKS,
  buildAbsoluteUrl,
  escapeHtml,
  escapeXml,
  type HomeFaqItem,
  type RouteSeoData,
  type SitemapEntry,
};

export const DAM_STATUS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'What is the full water level capacity of Jawai Dam in feet and MCFT?',
    answerEn:
      'Jawai Dam’s full reservoir level (FRL) is 61.25 feet, which corresponds to a total storage capacity of approximately 7,327.5 million cubic feet (MCFT).',
  },
  {
    questionEn: 'How many gates does Jawai Dam have and when do they open?',
    answerEn:
      'Jawai Dam has 13 steel spillway gates. Irrigation Department engineers open them during heavy July–September monsoon seasons when inflow from the Aravalli hills and Sai Dam feeder tunnel pushes the level close to 60–61.25 feet.',
  },
  {
    questionEn: 'What are today’s Jawai leopard safari timings and best golden hour?',
    answerEn:
      'Morning safaris start around 30 minutes before sunrise and run for ~3 hours, while evening drives start ~2.5 hours before sunset. The live Safari Clock above updates automatically for Jawai Dam’s exact GPS coordinates (25.0938° N, 73.1518° E).',
  },
  {
    questionEn: 'Which river is Jawai Dam built on, and what is the entry fee?',
    answerEn:
      'Jawai Dam is built across the Jawai River (a tributary of the Luni River) near Sumerpur in Pali district, Rajasthan. Public scenic viewpoints along the embankment are free to visit during daylight hours.',
  },
  {
    questionEn: 'What is the distance to Jawai Dam from Udaipur, Jodhpur, and Ajmer?',
    answerEn:
      'Jawai Dam is ~10 km from Sumerpur, ~25 km from Falna Railway Station, ~145 km (3–3.5 hrs) from Udaipur, ~165 km (3–3.5 hrs) from Jodhpur, and ~240 km (4–4.5 hrs) from Ajmer via Pali on NH 62.',
  },
];

export const TRIP_PASS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Which area is best to stay in Jawai: Bera, Perwa, Sena, Bisalpur, or Sumerpur?',
    answerEn:
      'Choose Bera for marquee luxury leopard camps right beside granite hills, Perwa for quieter photography drives, Sena for heritage village stays near Ranakpur, Bisalpur for dam birdwatching, and Jawai Bandh / Sumerpur for budget hotels and train access.',
  },
  {
    questionEn: 'Are there budget hotels and homestays near Jawai Dam?',
    answerEn:
      'Yes. Sumerpur (10 km from Jawai Dam on NH 62), Jawai Bandh village, and local homestays around Bera and Sena offer budget-friendly rooms with easy access to ATMs, fuel pumps, and 4x4 safari drivers.',
  },
  {
    questionEn: 'Is the Jawai Safari Trip Pass PNG free to download and share?',
    answerEn:
      'Yes—you can customize your name, dates, stay zone, and highlights and download a crisp 1080×1920 Instagram Story or 1080×1350 Pinterest PNG card completely free, right in your browser.',
  },
];

export const RABARI_HERITAGE_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Why don’t leopards attack the Rabari (Raika) people in Jawai?',
    answerEn:
      'For centuries, Jawai’s Rabari herders have revered leopards as guardians of local hill shrines like Devgiri Mata and never retaliate when stray livestock is lost. This non-hostile tolerance created one of the world’s rarest peaceful human-leopard coexistence landscapes.',
  },
  {
    questionEn: 'What local language is spoken in Jawai, Bera, and Pali district?',
    answerEn:
      'Residents around Jawai speak Marwari (specifically the Godwari dialect), while hospitality hosts and safari guides speak fluent English. Greeting locals with "Khamma Ghani" or "Ram Ram Sa" is warmly welcomed.',
  },
  {
    questionEn: 'What village etiquette should tourists follow when visiting Rabari settlements?',
    answerEn:
      'Drive slowly past sheep and camel herds to avoid dust, ask permission before taking portraits of Rabari elders or women, dress modestly near hillside temples, and avoid playing loud music.',
  },
];

export const SIGHTINGS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Why does JAWAI CONNECT only show hill zones instead of exact leopard GPS locations?',
    answerEn:
      'Publishing exact den or rock coordinates attracts too many safari vehicles to one hill and stresses mothers with cubs. Sharing only broad hill zones (Bera, Perwa, Sena, Kambeshwar, Devgiri, Jawai Dam) helps travelers plan responsibly while keeping Jawai’s wildlife safe.',
  },
  {
    questionEn: 'Are Jawai leopard sightings better in the morning or evening safari?',
    answerEn:
      'Both sessions are productive: winter mornings (6:00–9:00 AM) often catch leopards basking on sunlit granite boulders, while evenings (3:30–6:30 PM) bring movement across hill ledges and dramatic golden-hour silhouettes.',
  },
  {
    questionEn: 'Who can post a sighting on the Jawai Wildlife Sightings Board?',
    answerEn:
      'Any traveler, wildlife photographer, local Gypsy driver, or camp host can sign in with Google and submit a recent zone-wise observation. Entries are reviewed briefly by our admin to prevent spam before appearing publicly.',
  },
];

export const DRIVERS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Does JAWAI CONNECT charge any commission or booking fee for local Gypsy drivers?',
    answerEn:
      'You call or message the local driver or village naturalist directly on WhatsApp and agree on timings, pickup location, and fair local rates with no middlemen.',
  },
  {
    questionEn: 'Can I book a private 4x4 Gypsy safari if I am staying in Sumerpur or a budget hotel?',
    answerEn:
      'Yes. Travelers staying at budget hotels in Sumerpur, Jawai Bandh, or local homestays regularly hire local 4x4 Gypsy drivers from Bera, Sena, or Jawai Bandh directly for morning and evening 3-hour safari drives.',
  },
  {
    questionEn: 'How can a local Jawai Gypsy driver or naturalist apply for Featured Partner placement?',
    answerEn:
      'Local 4x4 Gypsy drivers and guides can submit a Featured Partner Placement Inquiry with their base village, vehicle model, languages spoken, and mobile number. Once reviewed and verified by our admin, their direct Call & WhatsApp card appears publicly worldwide.',
  },
];

export const EXPLORE_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How much does a 3-day Jawai leopard safari trip cost in USD, GBP, or AUD?',
    answerEn:
      'A 3-day Jawai trip typically averages $170–$265 USD (£135–£210 / ₹14,000–₹22,000) for budget stays plus private 4x4 drives, $385–$700 USD for boutique granite-hill lodges, or $1,150+ USD for all-inclusive luxury tented camps.',
  },
  {
    questionEn: 'What is the ideal 3-day Jawai itinerary from Udaipur or Jodhpur?',
    answerEn:
      'Day 1: Arrive via Ranakpur Jain Temple or NH 62 and take a sunset granite-hill 4x4 safari. Day 2: Morning leopard tracking in Bera/Perwa plus afternoon Jawai Dam crocodile & flamingo spotting. Day 3: Sunrise hill viewpoint and Rabari village walk before departure.',
  },
  {
    questionEn: 'Which months offer the best leopard sightings and weather in Jawai?',
    answerEn:
      'October to March gives cool 8–28°C days, peak winter flamingos (Nov–Feb), and active morning leopard basking on granite boulders. Summer (Apr–Jun) brings higher waterhole sightings, while Jawai remains open during Monsoon (Jul–Sep).',
  },
];

export const MAP_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How does the "Near Me" search work on the JAWAI CONNECT Live Map?',
    answerEn:
      'Tap "Near Me" to center the OpenStreetMap explorer on your current GPS location (or pick a village like Bera, Perwa, Sena, or Sumerpur) and filter publicly listed hotels, resorts, safari camps, restaurants, and railway stations within 10–50 km.',
  },
  {
    questionEn: 'How far are Sumerpur and Falna Railway Station from Jawai Dam?',
    answerEn:
      'Sumerpur town (ATMs, fuel pumps, and budget stays) is ~10 km from Jawai Dam, Jawai Bandh station (JWB) is ~4 km, and Falna Junction (FA) express rail hub is ~25 km away.',
  },
  {
    questionEn: 'How can hotel owners or safari drivers inquire about Featured Partner placement?',
    answerEn:
      'Use our Featured Partner Placement Inquiry form (/list-property) to submit your hotel, camp, resort, or 4x4 safari details and connect directly with our partner desk.',
  },
];

export const DAY_TRIPS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How far is Ranakpur Jain Temple from Jawai Dam and Bera?',
    answerEn:
      'Ranakpur Chaumukha Jain Temple is roughly 45 km (1 hour by road) east of Jawai Dam through scenic Aravalli foothills—making it an ideal half-day excursion or en-route stop between Udaipur and Jawai.',
  },
  {
    questionEn: 'Can you visit Kumbhalgarh Fort and Ranakpur in one day trip from Jawai?',
    answerEn:
      'Yes—leave Jawai around 8:00 AM, visit Ranakpur Jain Temple (45 km) in the morning, continue up the Aravalli ghat road to UNESCO-listed Kumbhalgarh Fort (80 km from Jawai), and return in time for an evening safari or sunset tea.',
  },
  {
    questionEn: 'Which hill temples are closest to Bera and Jawai Bandh?',
    answerEn:
      'Devgiri Mata cave shrine (right inside the granite boulder hills), Kambeshwar Mahadev hill temple, and Abhinav Mahaveer Dham near Sumerpur are all within 15–30 minutes of Jawai Bandh.',
  },
];

export const ESSENTIALS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Where are the nearest ATMs, fuel stations, and hospitals to Jawai Dam?',
    answerEn:
      'Full ATM networks (SBI, HDFC, ICICI), petrol/diesel pumps, pharmacies, and clinics are located in Sumerpur (~10 km from Jawai Dam on NH 62) and Falna (~25 km). Carry modest cash INR for small village tea stalls and driver tips.',
  },
  {
    questionEn: 'What camera lens works best for Jawai leopard photography?',
    answerEn:
      'A 100–400mm or 150–600mm telephoto zoom is ideal for leopards perched on distant granite ridges, paired with a 24–70mm wide lens for Jawai Dam sunrises and Rabari pastoral scenes. Keep ISO flexible for pre-dawn golden light.',
  },
  {
    questionEn: 'What clothes should I pack for a winter Jawai safari?',
    answerEn:
      'Winter open-top 4x4 Gypsy mornings (Dec–Feb) drop to 6–10°C with wind chill—pack a warm windproof jacket, fleece mid-layer, beanie, scarf, sunglasses, and neutral-toned comfortable walking shoes.',
  },
];

function buildFaqPageNode(faqs: HomeFaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.questionEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answerEn,
      },
    })),
  };
}

export function getRouteSeoData(
  pathname: string,
  origin: string,
  _lang: 'en' = 'en',
  now: Date = new Date()
): RouteSeoData {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalized =
    !pathname || pathname === '/'
      ? '/'
      : pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;

  const orgNode = buildOrganizationNode(cleanOrigin);
  const inLanguage = 'en';
  const publishedArticles = getPublishedArticles(now);

  // 1. Home Page (Primary Keyword: Jawai Dam & Leopard Safari Guide)
  if (normalized === '/') {
    return getHomeSeoData(cleanOrigin);
  }

  // 2. Live Map Page
  if (normalized === '/map') {
    const title = 'Jawai Live Map (2026): Hotels, Leopard Zones & Near Me';
    const description =
      'Interactive Jawai Dam & Bera map: spot hotels, luxury camps, leopard hills, crocodiles & nearest railway stations with 1-tap Near Me search.';

    return {
      title,
      description,
      canonicalPath: '/map',
      ogType: 'website',
      ogImage: '/gallery-images/flamingos-dawn-inlet.jpg',
      ogImageAlt: 'Flamingos and morning reflections along Jawai Dam reservoir map zone in Pali, Rajasthan',
      keywords:
        'Jawai live map, travel map, rajasthan map, live location, location map live, open map, camping map, village map, places nearby, popular places near me, map near me, your location, map in travel, railway station near me, near me railway station, train map, railway map, live map weather, 10 km, hotels near Jawai Dam, Bera resorts map, OpenStreetMap Jawai Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'JAWAI CONNECT Live Travel Map & Rajasthan Village Map',
            url: `${cleanOrigin}/map`,
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            description,
            featureList: [
              'Live location map near me with 10 km, 25 km, and 50 km radius filters',
              'Interactive Rajasthan map, Bera village map, and Jawai camping map',
              'Open map discovery for places nearby, popular places near me, and nearest railway stations',
              'Integrated travel planner, travel itinerary builder, and live map weather',
            ],
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          buildFaqPageNode(MAP_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Live Map', path: '/map' },
          ]),
        ],
      },
    };
  }

  // 2B. Jawai Photo Gallery Page
  if (normalized === '/gallery') {
    const title = '24 Stunning Jawai Photos (2026): Leopards, Dam & Hills';
    const description =
      'Preview 24 original views of Jawai Dam sunrises, Bera granite leopard hills, winter flamingos, Rabari heritage & starry skies before you travel.';

    return {
      title,
      description,
      canonicalPath: '/gallery',
      ogType: 'website',
      ogImage: '/gallery-images/leopard-sunrise-ridge.jpg',
      ogImageAlt: 'Wild Indian leopard perched on a sunlit granite boulder ridge in Jawai, Rajasthan',
      keywords:
        'Jawai photos, Jawai gallery, Jawai Dam images, Bera leopard photos, Jawai wildlife photography, Rajasthan leopard hills pictures',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'ImageGallery',
            name: 'Jawai Photo Gallery – JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/gallery`,
            inLanguage,
            publisher: { '@id': `${cleanOrigin}/#organization` },
            associatedMedia: JAWAI_GALLERY_PHOTOS.slice(0, 12).map((photo) => ({
              '@type': 'ImageObject',
              name: photo.titleEn,
              caption: photo.captionEn,
              contentUrl: buildAbsoluteUrl(cleanOrigin, photo.src),
            })),
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Jawai Gallery', path: '/gallery' },
          ]),
        ],
      },
    };
  }

  // 2C. Interactive Jawai Trip Planner, Budget Estimator, Season Calendar, Train Finder, Weather, Wildlife, Quiz & Routes
  if (normalized === '/explore') {
    const title = 'Jawai Trip Cost & Itinerary (2026): Free Budget Tool';
    const description =
      'Free international Jawai planner: customize a 1–4 day safari itinerary, estimate costs in USD, GBP, CAD, AUD & EUR, live °F/°C weather & season calendar.';

    return {
      title,
      description,
      canonicalPath: '/explore',
      ogType: 'website',
      ogImage: '/gallery-images/granite-hills-panorama.jpg',
      ogImageAlt: 'Panoramic granite boulder hills and safari trail across Jawai, Rajasthan',
      keywords:
        'Jawai trip planner, Jawai 3 day itinerary, Jawai travel cost, Jawai Rajasthan travel budget, best time to visit Jawai, Udaipur to Jawai, Jodhpur to Jawai, Rajasthan travel route, India wildlife holiday planner',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'JAWAI CONNECT International Trip Planner, Multi-Currency Budget & Live Weather',
            url: `${cleanOrigin}/explore`,
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            description,
            featureList: [
              'Custom 1–4 day travel planner and downloadable travel itinerary',
              'Multi-currency Jawai safari & luxury camp budget calculator (USD, GBP, CAD, AUD, EUR)',
              'Live °F & °C weather, golden hour sunrise/sunset & 7-day Rajasthan forecast',
              'Udaipur & Jodhpur airport transfer planner and 12-month leopard & bird season calendar',
            ],
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          {
            '@type': 'HowTo',
            name: 'How to Plan a 3-Day Jawai Leopard Safari & Budget',
            description:
              'Step-by-step free toolkit to plan stays, 4x4 safaris, and airport transfers between Udaipur, Jawai Bandh, and Jodhpur.',
            totalTime: 'PT5M',
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Pick Your Travel Season & Stay Zone',
                text: 'Check the 12-month safari calendar and choose between Bera, Perwa, Sena, or budget-friendly Sumerpur.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Calculate Total Trip Budget in INR, USD, GBP, or AUD',
                text: 'Select stay tier, number of nights, 4x4 Gypsy safaris, and airport/rail transfers to get an instant cost range.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Download Your 3-Day Route & Weather Plan',
                text: 'Match Udaipur (UDR), Jodhpur (JDH), or Falna (FA) arrival times with sunrise and sunset golden hours.',
              },
            ],
          },
          buildFaqPageNode(EXPLORE_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Plan & Explore Jawai', path: '/explore' },
          ]),
        ],
      },
    };
  }

  // 2D. Featured Partner Placement Inquiry Page
  if (normalized === '/list-property') {
    const title = 'Featured Partner Placement | Jawai Hotels & Safari Drivers';
    const description =
      'Hotel owners, leopard camps, resorts, and local 4x4 safari drivers in Jawai can submit a Featured Partner Placement Inquiry to reach global travelers directly.';

    return {
      title,
      description,
      canonicalPath: '/list-property',
      ogType: 'website',
      ogImage: '/gallery-images/wilderness-tents-dusk.jpg',
      ogImageAlt: 'Boutique wilderness tented camp illuminated at dusk in Jawai, Rajasthan',
      keywords:
        'Jawai featured partner, Jawai hotel partner inquiry, Bera leopard camp featured placement, Jawai safari driver partner, Rajasthan wildlife directory partner',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Featured Partner Placement Inquiry | JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/list-property`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Featured Partner Inquiry', path: '/list-property' },
          ]),
        ],
      },
    };
  }

  // 2E. Nearby Day-Trips & Temple Circuit Page
  if (normalized === '/day-trips') {
    const title = 'Best Day Trips from Jawai (2026): Ranakpur & Kumbhalgarh';
    const description =
      'Top 1-day loops from Jawai Dam: Ranakpur Jain Temple (45 km), UNESCO Kumbhalgarh Fort (80 km), Devgiri Mata, Kambeshwar Mahadev & Narlai village.';

    return {
      title,
      description,
      canonicalPath: '/day-trips',
      ogType: 'website',
      ogImage: '/gallery-images/ranakpur-aravalli-road.jpg',
      ogImageAlt: 'Scenic Aravalli foothill road connecting Jawai Dam to Ranakpur and Kumbhalgarh',
      keywords:
        'Ranakpur Jain Temple from Jawai, Kumbhalgarh Fort from Jawai, Devgiri temple Bera, Kambeshwar Mahadev Pali, Parshuram Mahadev temple, Narlai village Jawai, places to visit near Jawai',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Nearby Day-Trips & Temple Circuits From Jawai',
            description,
            url: `${cleanOrigin}/day-trips`,
            inLanguage,
          },
          buildFaqPageNode(DAY_TRIPS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Nearby Day-Trips & Temples', path: '/day-trips' },
          ]),
        ],
      },
    };
  }

  // 2F. Travel Essentials & Wildlife Photography Guide
  if (normalized === '/essentials') {
    const title = 'Jawai Packing List, ATMs & Camera Guide (2026 Tips)';
    const description =
      'Nearest ATMs, fuel pumps & hospitals around Jawai Dam (Sumerpur/Falna), seasonal safari packing checklist & exact telephoto settings for leopards.';

    return {
      title,
      description,
      canonicalPath: '/essentials',
      ogType: 'website',
      ogImage: '/gallery-images/milky-way-granite.jpg',
      ogImageAlt: 'Starry night sky above granite boulders in Jawai, Rajasthan',
      keywords:
        'Jawai packing list, Jawai travel checklist, Jawai leopard photography tips, nearest ATM petrol pump Jawai Dam, Sumerpur hospital Falna ATM, wildlife telephoto lens Jawai safari',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Jawai Travel Essentials & Wildlife Photography Guide',
            description,
            url: `${cleanOrigin}/essentials`,
            inLanguage,
          },
          buildFaqPageNode(ESSENTIALS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Travel Essentials & Photo Guide', path: '/essentials' },
          ]),
        ],
      },
    };
  }

  // 2G. Traveler Reviews & Real Photo Wall
  if (normalized === '/reviews') {
    const title = 'Jawai Safari Reviews (2026): Verified Stories & Photos';
    const description =
      'Read verified traveler reviews, honest Jawai leopard safari tips & real visitor photos from Bera and Jawai Dam—zero fake ratings, 100% real stories.';

    return {
      title,
      description,
      canonicalPath: '/reviews',
      ogType: 'website',
      ogImage: '/gallery-images/bonfire-courtyard-dusk.jpg',
      ogImageAlt: 'Evening stone courtyard bonfire at a heritage Jawai safari lodge',
      keywords:
        'Jawai traveler reviews, Bera leopard safari experience, Jawai real visitor photos, Jawai safari tips, Jawai Dam reviews Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Traveler Reviews & Photo Wall',
            description,
            url: `${cleanOrigin}/reviews`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Traveler Reviews & Photos', path: '/reviews' },
          ]),
        ],
      },
    };
  }

  // 2g-1. Zone-Wise Wildlife Sightings Board (/sightings)
  if (normalized === '/sightings') {
    const title = 'Jawai Leopard Sighting Zones (2026): Bera, Perwa & Map';
    const description =
      'Track verified Jawai leopard, marsh crocodile & migratory bird sightings across Bera, Perwa, Sena, Devgiri & Jawai Dam—ethical zone-only reporting.';

    return {
      title,
      description,
      canonicalPath: '/sightings',
      ogType: 'website',
      ogImage: '/gallery-images/leopard-golden-boulder.jpg',
      ogImageAlt: 'Wild leopard resting on sunlit granite boulders in Bera, Jawai',
      keywords:
        'Jawai leopard sightings today, Bera leopard sighting report, Jawai safari wildlife log, Perwa Sena leopard zone, Jawai crocodile bird sightings',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Zone-Wise Wildlife Sightings Board',
            description,
            url: `${cleanOrigin}/sightings`,
            inLanguage,
          },
          buildFaqPageNode(SIGHTINGS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Wildlife Sightings Board', path: '/sightings' },
          ]),
        ],
      },
    };
  }

  // 2g-2. Verified Local Gypsy Drivers & Village Guides (/drivers)
  if (normalized === '/drivers') {
    const title = 'Jawai Gypsy Safari Drivers (2026): Direct Phone & Guide';
    const description =
      'Call or WhatsApp verified local 4x4 Gypsy drivers & village guides in Bera, Perwa, Sena, Sumerpur & Falna directly.';

    return {
      title,
      description,
      canonicalPath: '/drivers',
      ogType: 'website',
      ogImage: '/gallery-images/safari-track-boulders.jpg',
      ogImageAlt: '4x4 open-top safari track winding between granite hills in Jawai',
      keywords:
        'Jawai private jeep safari, Bera 4x4 Gypsy safari direct booking, local safari guide Jawai, private safari driver Bera Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Verified Local Jawai Gypsy Drivers & Village Guides Directory',
            description,
            url: `${cleanOrigin}/drivers`,
            inLanguage,
          },
          buildFaqPageNode(DRIVERS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Local Gypsy Drivers & Guides', path: '/drivers' },
          ]),
        ],
      },
    };
  }

  // 2h. Jawai Dam Water Level Tracker & Live Safari Clock (/dam-status)
  if (normalized === '/dam-status') {
    const title = 'Jawai Dam Water Level Today (61.25 ft), 13 Gates & Map';
    const description =
      'See live Jawai Dam water level today (61.25 ft / 7,327.5 MCFT), 13 spillway gates, free entry timings, Udaipur/Jodhpur distances & today’s safari clock.';

    return {
      title,
      description,
      canonicalPath: '/dam-status',
      ogType: 'website',
      ogImage: '/gallery-images/jawai-dam-golden-hero.jpg',
      ogImageAlt: 'Golden sunrise over Jawai Dam reservoir and granite hills in Pali, Rajasthan',
      keywords:
        'Jawai Dam, Jawai Dam Rajasthan, Jawai Dam water level today, Jawai River, Jawai Dam distance, Jawai Bandh gauge feet, Jawai Dam 13 gates, Jawai Dam entry fee, Jawai Dam timings, Jawai safari timing today',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'TouristAttraction',
            name: 'Jawai Dam, Pali, Rajasthan',
            alternateName: ['Jawai Bandh', 'Jawai Reservoir', 'Jawai River Dam'],
            description:
              'Western Rajasthan’s largest reservoir built across the Jawai River (completed 1957, 61.25 ft / 7,327.5 MCFT full capacity, 13 spillway gates), famed for sunrise views, mugger crocodiles, and winter flamingos.',
            url: `${cleanOrigin}/dam-status`,
            image: buildAbsoluteUrl(cleanOrigin, GENERIC_LANDSCAPE_IMAGES.damHero),
            isAccessibleForFree: true,
            publicAccess: true,
            openingHours: 'Mo-Su 06:00-18:30',
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 25.0938,
              longitude: 73.1518,
            },
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Sumerpur / Jawai Bandh',
              addressRegion: 'Rajasthan',
              postalCode: '306126',
              addressCountry: 'IN',
            },
          },
          {
            '@type': 'WebApplication',
            name: 'Jawai Dam Water Level Gauge & Safari Clock',
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            description,
            url: `${cleanOrigin}/dam-status`,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          buildFaqPageNode(DAM_STATUS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Dam Water Level & Safari Clock', path: '/dam-status' },
          ]),
        ],
      },
    };
  }

  // 2i. Shareable Jawai Safari Trip Pass Maker & 5-Zone Stay Comparator (/trip-pass)
  if (normalized === '/trip-pass') {
    const title = 'Where to Stay in Jawai (2026): 5-Zone Guide & Trip Pass';
    const description =
      'Compare Jawai’s 5 stay zones (Bera, Perwa, Sena, Bisalpur & Sumerpur) by leopard proximity & budget, plus generate a free Jawai Safari Trip Pass PNG.';

    return {
      title,
      description,
      canonicalPath: '/trip-pass',
      ogType: 'website',
      ogImage: '/gallery-images/wilderness-tents-dusk.jpg',
      ogImageAlt: 'Luxury tented safari camps glowing at dusk in Bera, Jawai',
      keywords:
        'Jawai safari trip pass, best places to stay in Jawai, Bera vs Perwa vs Sena Jawai, Jawai luxury camps vs boutique resorts, Jawai accommodation guide',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'Jawai Safari Trip Pass Maker & Stay Zone Comparator',
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            description,
            url: `${cleanOrigin}/trip-pass`,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          buildFaqPageNode(TRIP_PASS_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Trip Pass & Zone Comparator', path: '/trip-pass' },
          ]),
        ],
      },
    };
  }

  // 2j. Rabari Coexistence Heritage & Marwari Voice Phrasebook (/rabari-heritage)
  if (normalized === '/rabari-heritage') {
    const title = 'Rabari Tribe & Jawai Leopards: Coexistence + Marwari Audio';
    const description =
      'Discover why wild leopards never attack Jawai’s Rabari herders—plus a tap-to-listen Marwari & Godwari voice phrasebook for respectful village visits.';

    return {
      title,
      description,
      canonicalPath: '/rabari-heritage',
      ogType: 'article',
      ogImage: '/gallery-images/rabari-shepherd-heritage.jpg',
      ogImageAlt: 'Rabari shepherd heritage in granite boulder countryside of Jawai, Rajasthan',
      keywords:
        'Rabari village experience, Rabari tribe Jawai, Raika herders leopard coexistence, Bera Rabari culture, Jawai rural tourism, Jawai wildlife conservation',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: 'Rabari (Raika) Heritage & Leopard Coexistence in Jawai',
            description,
            inLanguage,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${cleanOrigin}/rabari-heritage`,
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          buildFaqPageNode(RABARI_HERITAGE_FAQS),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Rabari Heritage & Marwari Voice', path: '/rabari-heritage' },
          ]),
        ],
      },
    };
  }

  // 2K. Dedicated Country-Intent Landing Pages (/from-usa, /from-uk, /from-canada, /from-australia)
  const COUNTRY_CLUSTER_HREFLANGS: { hreflang: string; path: string }[] = [
    { hreflang: 'en-US', path: '/from-usa' },
    { hreflang: 'en-GB', path: '/from-uk' },
    { hreflang: 'en-CA', path: '/from-canada' },
    { hreflang: 'en-AU', path: '/from-australia' },
    { hreflang: 'en', path: '/guide/international-travelers-jawai' },
    { hreflang: 'x-default', path: '/guide/international-travelers-jawai' },
  ];

  const matchedCountry = getCountryGuideBySlug(normalized.replace(/^\/+/, ''));
  if (matchedCountry) {
    const canonicalPath = `/${matchedCountry.slug}`;
    return {
      title: matchedCountry.seoTitle,
      description: matchedCountry.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: matchedCountry.heroImage || DEFAULT_OG_IMAGE,
      ogImageAlt: matchedCountry.heroCaption,
      ogLocale: matchedCountry.ogLocale,
      hreflangAlternates: COUNTRY_CLUSTER_HREFLANGS,
      keywords: matchedCountry.seoKeywords.join(', '),
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: matchedCountry.h1,
            description: matchedCountry.seoDescription,
            keywords: matchedCountry.seoKeywords.join(', '),
            inLanguage: matchedCountry.hreflang,
            audience: {
              '@type': 'Audience',
              audienceType: `Travelers from ${matchedCountry.countryName}`,
              geographicArea: {
                '@type': 'Country',
                name: matchedCountry.countryName,
              },
            },
            datePublished: '2026-12-15',
            dateModified: matchedCountry.updatedAt,
            image: buildAbsoluteUrl(cleanOrigin, matchedCountry.heroImage),
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          {
            '@type': 'TouristTrip',
            name: `${matchedCountry.countryName} to Jawai Leopard Safari & Rajasthan Wildlife Itinerary`,
            description: matchedCountry.heroSummary,
            touristType: `International Travelers from ${matchedCountry.countryName}`,
            itinerary: {
              '@type': 'ItemList',
              itemListElement: matchedCountry.sampleTenDayRoute.map((step, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: `${step.days}: ${step.stops}`,
                description: step.highlight,
              })),
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: matchedCountry.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'International Guide', path: '/guide/international-travelers-jawai' },
            { name: matchedCountry.shortLabel, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 2F. Programmatic Village Landing Pages (/stays/:slug)
  if (normalized.startsWith('/stays/')) {
    const rawSlug = normalized.slice('/stays/'.length);
    const village = getVillageLandingBySlug(rawSlug) ?? VILLAGE_LANDING_PROFILES[0];
    const coords = getVillageCoordinates(village.slug);
    const isValidSlug = Boolean(getVillageLandingBySlug(rawSlug));
    const canonicalPath = `/stays/${village.slug}`;
    return {
      title: village.seoTitle,
      description: village.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: village.heroImage || DEFAULT_OG_IMAGE,
      ogImageAlt: village.heroAlt,
      keywords: [...village.keywords, ...JAWAI_CORE_KEYWORDS.slice(0, 6)].join(', '),
      robots: isValidSlug
        ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        : 'noindex, follow',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'TouristDestination',
            name: `${village.name}, Jawai, Rajasthan`,
            description: village.introSummary,
            image: buildAbsoluteUrl(cleanOrigin, village.heroImage),
            url: buildAbsoluteUrl(cleanOrigin, canonicalPath),
            touristType: ['Wildlife Travelers', 'Luxury Safari Guests', 'Photographers'],
            ...(coords
              ? {
                  geo: {
                    '@type': 'GeoCoordinates',
                    latitude: coords.lat,
                    longitude: coords.lng,
                  },
                }
              : {}),
            containedInPlace: {
              '@type': 'AdministrativeArea',
              name: 'Pali District, Rajasthan, India',
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: village.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Live Map', path: '/map' },
            { name: village.name, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 3. Guide Pages (/guide or /guide/:slug)
  if (normalized === '/guide' || normalized.startsWith('/guide/')) {
    const rawSlug = normalized.startsWith('/guide/')
      ? normalized.slice('/guide/'.length)
      : 'about-jawai';
    const guide = getGuideBySlug(rawSlug) ?? TOURISM_GUIDES[0];
    const isValidSlug = normalized === '/guide' || Boolean(getGuideBySlug(rawSlug));
    const canonicalPath = `/guide/${guide.slug}`;
    const imagePath = guide.heroImage || DEFAULT_OG_IMAGE;
    const guideFaqs = GUIDE_FAQS_BY_SLUG[guide.slug];

    const guideKeywords = guide.seoKeywords?.length
      ? guide.seoKeywords.join(', ')
      : `${guide.title}, Jawai, Jawai Dam, Jawai Bandh, Jawai Rajasthan, Jawai travel guide, Bera Jawai, Pali Rajasthan, ${guide.eyebrow}`;

    return {
      title: guide.seoTitle,
      description: guide.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: imagePath,
      ogImageAlt: guide.heroCaption || DEFAULT_OG_IMAGE_ALT,
      hreflangAlternates:
        guide.slug === 'international-travelers-jawai' ? COUNTRY_CLUSTER_HREFLANGS : undefined,
      keywords: guideKeywords,
      robots: isValidSlug
        ? 'index, follow, max-image-preview:large, max-snippet:-1'
        : 'noindex, follow',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.seoDescription,
            keywords: guideKeywords,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            articleSection: guide.eyebrow,
            datePublished: '2026-10-15',
            dateModified: guide.updatedAt || '2026-12-15',
            wordCount: countWords(guide.sections),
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
          ...(guideFaqs
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: guideFaqs.map((faq) => ({
                    '@type': 'Question',
                    name: faq.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: faq.answer,
                    },
                  })),
                },
              ]
            : []),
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
    const title = 'Jawai Travel Articles (2026): Safari, Dam & Route Guides';
    const description =
      'Browse 20+ original field guides on Jawai Dam water levels, leopard safari costs, luxury tented camps, birdwatching & Rajasthan road trip itineraries.';

    return {
      title,
      description,
      canonicalPath: '/articles',
      ogType: 'website',
      ogImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
      ogImageAlt: 'Granite boulder hills and countryside trails in Jawai, Rajasthan',
      keywords:
        'Jawai travel articles, Jawai blog, Jawai itinerary, Jawai birdwatching, Udaipur to Jodhpur via Jawai, Rajasthan travel guide',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Travel Articles & Weekly Journal',
            description,
            url: `${cleanOrigin}/articles`,
            inLanguage,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: publishedArticles.map((art, index) => ({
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
    const article = getArticleBySlug(slug, now);
    if (article) {
      const canonicalPath = `/articles/${article.slug}`;
      const imagePath = article.image || DEFAULT_OG_IMAGE;
      const keywordsStr = [
        ...(article.keywords || []),
        article.topic,
        'Jawai Rajasthan',
        'Pali district',
      ].join(', ');
      return {
        title: article.seoTitle,
        description: article.seoDescription,
        canonicalPath,
        ogType: 'article',
        ogImage: imagePath,
        ogImageAlt: article.imageCaption || DEFAULT_OG_IMAGE_ALT,
        keywords: `${keywordsStr}, #Jawai, #JawaiDam, #JawaiRajasthan`,
        robots: 'index, follow, max-image-preview:large, max-snippet:-1',
        lang: 'en',
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Article',
              headline: article.title,
              description: article.seoDescription,
              articleSection: article.topic,
              keywords: keywordsStr,
              datePublished: article.publishedAt,
              dateModified: article.updatedAt || article.publishedAt,
              wordCount: countWords(article.body),
              inLanguage,
              audience: INTERNATIONAL_AUDIENCE_NODE,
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

  // 6. About Page
  if (normalized === '/about') {
    const title = 'About JAWAI CONNECT – Open Jawai Tourism Guide';
    const description =
      'Learn how JAWAI CONNECT delivers transparent OpenStreetMap-powered tourism discovery and original travel guides for Jawai Dam and Pali, Rajasthan.';

    return {
      title,
      description,
      canonicalPath: '/about',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'About JAWAI CONNECT, open tourism directory Rajasthan, OpenStreetMap Jawai',
      robots: 'index, follow',
      lang: 'en',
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
    const title = 'Privacy Policy | JAWAI CONNECT';
    const description =
      'Privacy policy for JAWAI CONNECT explaining browser geolocation handling, OpenStreetMap API queries, local caching, and contact form requests.';

    return {
      title,
      description,
      canonicalPath: '/privacy',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT privacy policy, geolocation privacy, OpenStreetMap privacy',
      robots: 'index, follow',
      lang: 'en',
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
    const title = 'Disclaimer & OSM Attribution | JAWAI CONNECT';
    const description =
      'Important disclaimer for JAWAI CONNECT: informational tourism directory only, OpenStreetMap ODbL attribution, and no booking or rate guarantees.';

    return {
      title,
      description,
      canonicalPath: '/disclaimer',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT disclaimer, OpenStreetMap ODbL attribution, non-booking directory',
      robots: 'index, follow',
      lang: 'en',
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
    ...getRouteSeoData('/', cleanOrigin, 'en', now),
    robots: 'noindex, follow',
  };
}

export function getSitemapEntries(now: Date = new Date()): SitemapEntry[] {
  const safeToday = now.toISOString().split('T')[0];
  const publishedArticles = getPublishedArticles(now);
  const latestArticleDate = publishedArticles[0]?.publishedAt || safeToday;

  const countryClusterAlternates: { hreflang: string; path: string }[] = [
    { hreflang: 'en-US', path: '/from-usa' },
    { hreflang: 'en-GB', path: '/from-uk' },
    { hreflang: 'en-CA', path: '/from-canada' },
    { hreflang: 'en-AU', path: '/from-australia' },
    { hreflang: 'en', path: '/guide/international-travelers-jawai' },
    { hreflang: 'x-default', path: '/guide/international-travelers-jawai' },
  ];

  const entries: SitemapEntry[] = [
    {
      path: '/',
      lastmod: latestArticleDate,
      changefreq: 'weekly',
      priority: '1.0',
      image: GENERIC_LANDSCAPE_IMAGES.damHero,
      imageTitle: 'Jawai Dam and Granite Leopard Hills, Rajasthan, India',
    },
    ...COUNTRY_GUIDES.map((c) => ({
      path: `/${c.slug}`,
      lastmod: c.updatedAt,
      changefreq: 'weekly' as const,
      priority: '0.95',
      image: c.heroImage,
      imageTitle: c.h1,
      hreflangAlternates: countryClusterAlternates,
    })),
    {
      path: '/map',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.9',
      image: '/gallery-images/flamingos-dawn-inlet.jpg',
      imageTitle: 'Interactive Jawai Live Travel Map, Hotels & Near Me Zones',
    },
    {
      path: '/gallery',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/leopard-sunrise-ridge.jpg',
      imageTitle: '24 Original Jawai Leopard Hills & Wildlife Photos',
    },
    {
      path: '/explore',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/granite-hills-panorama.jpg',
      imageTitle: 'Jawai Trip Planner, Budget Calculator & Weather',
    },
    {
      path: '/dam-status',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.95',
      image: '/gallery-images/jawai-dam-golden-hero.jpg',
      imageTitle: 'Jawai Dam Live Water Level Gauge & 13 Spillway Gates',
    },
    {
      path: '/trip-pass',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/wilderness-tents-dusk.jpg',
      imageTitle: 'Jawai 5-Zone Stay Comparator & Free Safari Trip Pass',
    },
    {
      path: '/rabari-heritage',
      lastmod: safeToday,
      changefreq: 'monthly',
      priority: '0.9',
      image: '/gallery-images/rabari-shepherd-heritage.jpg',
      imageTitle: 'Rabari Shepherd Heritage & Leopard Coexistence in Jawai',
    },
    {
      path: '/day-trips',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/ranakpur-aravalli-road.jpg',
      imageTitle: 'Ranakpur Temple & Kumbhalgarh Day Trips from Jawai',
    },
    {
      path: '/essentials',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.85',
      image: '/gallery-images/milky-way-granite.jpg',
      imageTitle: 'Jawai Packing List, ATMs & Wildlife Photography Settings',
    },
    {
      path: '/reviews',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.85',
      image: '/gallery-images/bonfire-courtyard-dusk.jpg',
      imageTitle: 'Verified Jawai Safari Traveler Reviews & Photos',
    },
    {
      path: '/sightings',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.9',
      image: '/gallery-images/leopard-golden-boulder.jpg',
      imageTitle: 'Jawai Leopard & Wildlife Sighting Zones (Bera, Perwa, Sena)',
    },
    {
      path: '/drivers',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/safari-track-boulders.jpg',
      imageTitle: 'Direct Jawai 4x4 Gypsy Safari Drivers',
    },
    {
      path: '/list-property',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.85',
      image: '/gallery-images/wilderness-tents-dusk.jpg',
      imageTitle: 'Featured Partner Placement for Jawai Hotels & Safari Drivers',
    },
  ];

  const PILLAR_GUIDE_SLUGS = new Set([
    'leopard-safari-guide',
    'how-to-reach',
    'jawai-hotels-resorts-stay',
    'international-travelers-jawai',
    'jawai-3-day-itinerary',
    'jawai-wildlife-guide',
  ]);

  for (const guide of TOURISM_GUIDES) {
    entries.push({
      path: `/guide/${guide.slug}`,
      lastmod: guide.updatedAt || '2026-12-15',
      changefreq: 'weekly',
      priority: PILLAR_GUIDE_SLUGS.has(guide.slug) ? '0.95' : '0.85',
      image: guide.heroImage || DEFAULT_OG_IMAGE,
      imageTitle: guide.title,
      hreflangAlternates:
        guide.slug === 'international-travelers-jawai' ? countryClusterAlternates : undefined,
    });
  }

  // Programmatic Village Landing Pages (/stays/:slug)
  for (const village of VILLAGE_LANDING_PROFILES) {
    entries.push({
      path: `/stays/${village.slug}`,
      lastmod: village.updatedAt || safeToday,
      changefreq: 'weekly',
      priority: village.slug === 'bera' || village.slug === 'jawai-bandh' ? '0.92' : '0.86',
      image: village.heroImage || DEFAULT_OG_IMAGE,
      imageTitle: village.h1,
    });
  }

  entries.push({
    path: '/articles',
    lastmod: latestArticleDate,
    changefreq: 'weekly',
    priority: '0.85',
  });

  for (const article of publishedArticles) {
    entries.push({
      path: `/articles/${article.slug}`,
      lastmod: article.updatedAt || article.publishedAt,
      changefreq: 'monthly',
      priority: '0.8',
      image: article.image || DEFAULT_OG_IMAGE,
      imageTitle: article.title,
    });
  }

  entries.push(
    { path: '/about', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.4' },
    { path: '/disclaimer', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.4' }
  );

  return entries;
}

export function buildSitemapXml(origin: string, now: Date = new Date()): string {
  const entries = getSitemapEntries(now);
  const urlBlocks = entries
    .map((entry) => {
      const loc = escapeXml(buildAbsoluteUrl(origin, entry.path));
      const alternates = entry.hreflangAlternates
        ? entry.hreflangAlternates.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(
                buildAbsoluteUrl(origin, alt.path)
              )}" />`
          )
        : INTERNATIONAL_HREFLANGS.map(
            (hl) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${loc}" />`
          );

      const imageBlock = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(
            buildAbsoluteUrl(origin, entry.image)
          )}</image:loc>${
            entry.imageTitle
              ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>`
              : ''
          }\n    </image:image>`
        : '';

      return `  <url>\n    <loc>${loc}</loc>\n${alternates.join('\n')}${imageBlock}\n    <lastmod>${escapeXml(
        entry.lastmod
      )}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${
        entry.priority
      }</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlBlocks}\n</urlset>\n`;
}

export function buildRssFeedXml(origin: string, now: Date = new Date()): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const publishedArticles = getPublishedArticles(now);

  const itemsXml = publishedArticles
    .map((article) => {
      const link = escapeXml(`${cleanOrigin}/articles/${article.slug}`);
      const pubDate = new Date(`${article.publishedAt}T03:00:00Z`).toUTCString();
      return [
        '    <item>',
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <category>${escapeXml(article.topic)}</category>`,
        `      <description>${escapeXml(article.seoDescription)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${SITE_NAME} – International Jawai Wildlife Travel Journal`)}</title>`,
    `    <link>${escapeXml(`${cleanOrigin}/articles`)}</link>`,
    `    <atom:link href="${escapeXml(`${cleanOrigin}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml('Original English wildlife safari guides, 3-day itineraries, luxury camp comparisons, and route planning for international travelers from the USA, UK, Canada, Australia, and Europe visiting Jawai, Rajasthan.')}</description>`,
    '    <language>en</language>',
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export function buildSeoHeadHtml(
  pathname: string,
  origin: string,
  _lang: 'en' = 'en',
  gscToken?: string,
  now: Date = new Date()
): string {
  const seo = getRouteSeoData(pathname, origin, 'en', now);
  const canonicalUrl = buildAbsoluteUrl(origin, seo.canonicalPath);
  const imageUrl = buildAbsoluteUrl(origin, seo.ogImage);
  const logoUrl = buildAbsoluteUrl(origin, DEFAULT_LOGO_IMAGE);
  const safeJsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');

  const articleTags =
    seo.ogType === 'article'
      ? ['Jawai', 'Jawai Dam', 'Jawai Rajasthan', 'Jawai Leopard Safari', 'Bera Jawai', 'India Wildlife Holiday'].map(
          (tag) => `<meta property="article:tag" content="${escapeHtml(tag)}" />`
        )
      : [];

  const hreflangTags = seo.hreflangAlternates
    ? seo.hreflangAlternates.map(
        (alt) =>
          `<link rel="alternate" hreflang="${alt.hreflang}" href="${escapeHtml(
            buildAbsoluteUrl(origin, alt.path)
          )}" />`
      )
    : INTERNATIONAL_HREFLANGS.map(
        (hl) => `<link rel="alternate" hreflang="${hl}" href="${escapeHtml(canonicalUrl)}" />`
      );

  const primaryLocale = seo.ogLocale || 'en_US';
  const alternateLocales = ['en_US', 'en_GB', 'en_CA', 'en_AU', 'en_NZ'].filter(
    (loc) => loc !== primaryLocale
  );

  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<meta name="distribution" content="global" />`,
    ...(gscToken
      ? [`<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`]
      : []),
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...hreflangTags,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${escapeHtml(primaryLocale)}" />`,
    ...alternateLocales.map(
      (loc) => `<meta property="og:locale:alternate" content="${loc}" />`
    ),
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:logo" content="${escapeHtml(logoUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    ...articleTags,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<script id="jawai-dynamic-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ];

  return tags.join('\n    ');
}

/**
 * Generates clean semantic pre-rendered HTML placed inside <div id="root">
 * during static Vite builds for Vercel so zero-JS crawlers immediately read
 * real page headings, paragraphs, FAQs, and internal links on every route.
 * React replaces this container seamlessly on client mount.
 */
export function buildStaticPreRenderBodyHtml(pathname: string, now: Date = new Date()): string {
  const normalized =
    !pathname || pathname === '/'
      ? '/'
      : pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;

  const navLinks = [
    '<a href="/">Home</a>',
    '<a href="/from-usa">From USA</a>',
    '<a href="/from-uk">From UK</a>',
    '<a href="/from-canada">From Canada</a>',
    '<a href="/from-australia">From Australia</a>',
    '<a href="/map">Live Map</a>',
    '<a href="/gallery">Gallery</a>',
    '<a href="/explore">Trip Planner</a>',
    '<a href="/dam-status">Dam Water Level</a>',
    '<a href="/trip-pass">Trip Pass &amp; Zones</a>',
    '<a href="/rabari-heritage">Rabari Heritage</a>',
    '<a href="/day-trips">Day Trips &amp; Temples</a>',
    '<a href="/essentials">Travel Essentials</a>',
    '<a href="/reviews">Traveler Reviews</a>',
    '<a href="/sightings">Wildlife Sightings</a>',
    '<a href="/drivers">Local Gypsy Drivers</a>',
    '<a href="/guide/about-jawai">Travel Guide</a>',
    '<a href="/guide/rajasthan-10-day-itinerary-jawai">Rajasthan 10-Day Itinerary</a>',
    '<a href="/guide/udaipur-to-jawai-jodhpur-circuit">Udaipur–Jawai–Jodhpur</a>',
    '<a href="/guide/jaipur-ranthambore-jawai-wildlife-circuit">Jaipur &amp; Ranthambore Safari</a>',
    '<a href="/guide/ranakpur-kumbhalgarh-jawai-heritage-route">Ranakpur &amp; Kumbhalgarh</a>',
    '<a href="/guide/jodhpur-jaisalmer-jawai-desert-safari">Jodhpur &amp; Jaisalmer Circuit</a>',
    '<a href="/guide/jawai-vs-ranthambore-bandhavgarh-kabini">India Safari Comparison</a>',
    '<a href="/guide/india-2-week-itinerary-golden-triangle-jawai">India 2-Week Itinerary</a>',
    '<a href="/guide/solo-female-travel-rajasthan-jawai-safety">Solo Female Rajasthan Safety</a>',
    '<a href="/guide/luxury-safari-camps-india-jawai-alternatives">Luxury Safari Camps India</a>',
    '<a href="/articles">Travel Articles</a>',
    '<a href="/list-property">Featured Partner Inquiry</a>',
    '<a href="/about">About</a>',
  ].join(' · ');

  let innerHtml = '';

  if (normalized === '/') {
    const guidesList = TOURISM_GUIDES.map(
      (g) => `<li><a href="/guide/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.summary)}</li>`
    ).join('');
    const articlesList = getPublishedArticles(now)
      .map(
        (a) =>
          `<li><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> — ${escapeHtml(a.excerpt)}</li>`
      )
      .join('');
    const villagesList = JAWAI_VILLAGES.map(
      (v) =>
        `<li><a href="/stays/${escapeHtml(v.slug)}">${escapeHtml(v.name)}</a> (${escapeHtml(v.distanceFromDam)}): ${escapeHtml(v.summary)}</li>`
    ).join('');
    const faqList = HOME_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');

    innerHtml = `
      <h1>Jawai Travel Guide – India Leopard Safari, Luxury Tented Camps &amp; Live Map</h1>
      <p>Independent English travel guide to Jawai, Rajasthan built for international travelers from the USA, UK, Canada, Australia, and Europe. Plan private 4x4 leopard safaris in Bera granite hills, compare luxury tented camps and boutique resorts, estimate your trip budget in USD, GBP, CAD, AUD, or EUR, check live °F/°C weather, and map an effortless Udaipur-to-Jodhpur Rajasthan wildlife holiday.</p>
      <h2>International Jawai Travel Guide Chapters</h2><ul>${guidesList}</ul>
      <h2>Villages &amp; Safari Zones Around Jawai Dam</h2><ul>${villagesList}</ul>
      <h2>International Wildlife &amp; Itinerary Articles</h2><ul>${articlesList}</ul>
      <h2>Frequently Asked Questions for International Visitors</h2><dl>${faqList}</dl>
    `;
  } else if (normalized === '/map') {
    const faqHtml = MAP_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Live Travel Map – Jawai Hotels, Jawai Safari Camp, Village Map &amp; Places Nearby</h1>
      <p>Explore the live Rajasthan map around Jawai Bandh, Jawai Dam, Bera leopard hills, Sena, Perwa, Bisalpur, Sumerpur (10 km from Jawai Dam), and Falna. Use live location (your location) as a map near me to find popular places near me, Jawai hotels, Jawai camp &amp; safari camps, wildlife Jawai viewpoints, and Jawai station / railway station near me on our open map in travel.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/gallery') {
    const galleryItems = JAWAI_GALLERY_PHOTOS.map(
      (p) => `<li><strong>${escapeHtml(p.titleEn)}</strong> (${escapeHtml(p.locationEn)}): ${escapeHtml(p.captionEn)}</li>`
    ).join('');
    innerHtml = `
      <h1>Experience Jawai in Frames – Photo Gallery</h1>
      <p>Browse ${JAWAI_GALLERY_PHOTOS.length} original, copyright-free visuals of Jawai Dam, Bera leopard granite hills, migratory birds, Rabari pastoral heritage, and Rajasthan starry nights.</p>
      <ul>${galleryItems}</ul>
    `;
  } else if (normalized === '/explore') {
    const faqHtml = EXPLORE_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Travel Planner, 3-Day Itinerary, USD/GBP Budget &amp; Live Weather</h1>
      <p>Free international trip planning toolkit for Jawai, Rajasthan: customize a 1 to 4 day wildlife itinerary, estimate stay, private 4x4 safari, and airport transfer budgets in USD, GBP, CAD, AUD, or EUR, view the 12-month safari calendar, explore Udaipur/Jodhpur flight and express rail connections, check live °F/°C weather and golden hour, and track 12 wildlife species.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/list-property') {
    innerHtml = `
      <h1>Featured Partner Placement Inquiry for Jawai Hotels &amp; Safari Drivers</h1>
      <p>Hotel owners, resort/camp hosts, and local 4x4 safari drivers across Bera, Jawai Bandh, Sena, Perwa, Bisalpur, Sumerpur, Falna, and Bijapur can submit a Featured Partner Placement Inquiry on JAWAI CONNECT to receive direct traveler calls and WhatsApp leads.</p>
    `;
  } else if (normalized === '/dam-status') {
    const faqHtml = DAM_STATUS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Dam Live Water Level Today (61.25 ft Gauge), 13 Spillway Gates &amp; Distance Guide</h1>
      <p>Monitor Jawai Dam reservoir gauge (max 61.25 ft / 7,327.5 MCFT) across the Jawai River in Pali, Rajasthan: 13 spillway gates status, 1957–2023 flood history, free public entry timings, road distances from Udaipur, Jodhpur, and Ajmer, plus today’s safari golden hour &amp; moon phase.</p>
      <h2>Jawai Dam Quick Facts &amp; City Distances</h2>
      <table>
        <tbody>
          <tr><th>River &amp; District</th><td>Jawai River (Luni tributary), Pali District, Rajasthan</td></tr>
          <tr><th>Built / Completed</th><td>1946 – 1957 (Maharaja Umaid Singh of Jodhpur)</td></tr>
          <tr><th>Full Water Level &amp; Capacity</th><td>61.25 ft · 7,327.5 MCFT · 13 Spillway Gates</td></tr>
          <tr><th>Entry Fee &amp; Best Timings</th><td>Free ($0 / ₹0) · 6:00–9:00 AM &amp; 4:00–6:30 PM</td></tr>
          <tr><th>Distance from Sumerpur / Falna</th><td>10 km from Sumerpur · 25 km from Falna Railway Station</td></tr>
          <tr><th>Nearest Airports &amp; Cities</th><td>Udaipur Airport (UDR) 145 km (3 hrs) · Jodhpur Airport (JDH) 165 km (3 hrs) · Jaipur 365 km</td></tr>
        </tbody>
      </table>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/trip-pass') {
    const faqHtml = TRIP_PASS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Safari Trip Pass PNG Maker &amp; 5-Zone Stay Comparator (Bera vs Perwa vs Sena)</h1>
      <p>Generate a free vintage Jawai Safari Trip Pass PNG for Instagram Stories and Pinterest, and compare where to stay across Bera, Perwa, Sena, Bisalpur, and Jawai Bandh / Sumerpur by leopard hill proximity, budget band, and rail access.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/rabari-heritage') {
    const faqHtml = RABARI_HERITAGE_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Rabari (Raika) Heritage, Leopard Coexistence &amp; Spoken Marwari Voice Phrasebook</h1>
      <p>Read four archival chapters on the centuries-old peaceful coexistence between Rabari pastoralists and Jawai’s granite-hill leopards, and practice 14 tap-to-listen Marwari and Godwari traveler greetings with native audio playback.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/sightings') {
    const faqHtml = SIGHTINGS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Leopard &amp; Wildlife Sightings Board by Hill Zone (Bera, Perwa, Sena)</h1>
      <p>View admin-verified zone-wise Jawai wildlife sightings across Bera granite hills, Perwa ridge, Sena hills, Kambeshwar, Devgiri hill, and Jawai Dam banks—with zero exact GPS coordinates to protect leopards and cubs.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/drivers') {
    const faqHtml = DRIVERS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Verified Local 4x4 Gypsy Drivers &amp; Village Guides in Jawai</h1>
      <p>Connect directly by phone or WhatsApp with local 4x4 Gypsy drivers, Thar operators, and village naturalists across Bera, Perwa, Sena, Jawai Bandh, Sumerpur, and Falna—no middlemen.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/day-trips') {
    const faqHtml = DAY_TRIPS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Ranakpur Jain Temple, Kumbhalgarh Fort &amp; Day Trips From Jawai, Rajasthan</h1>
      <p>Plan scenic 1-day heritage excursions from Jawai Leopard Hills and Bera: visit the 15th-century marble Ranakpur Jain Temple (~45 km / 1 hr), UNESCO-listed Kumbhalgarh Fort (~80 km / 2 hrs), Devgiri Mata hill cave shrine, Kambeshwar Mahadev, Parshuram Mahadev, and Narlai heritage village.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/essentials') {
    const faqHtml = ESSENTIALS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Travel Essentials: Packing Checklist, ATMs, Fuel &amp; Wildlife Photography Settings</h1>
      <p>Practical preparation guide for international travelers visiting Jawai, Rajasthan: nearest ATMs, pharmacies, hospitals, and fuel stations in Sumerpur (~10 km) and Falna, seasonal winter/summer safari packing checklist, and telephoto camera lens settings for wild leopard photography.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/reviews') {
    innerHtml = `
      <h1>Jawai Traveler Reviews, Leopard Safari Experiences &amp; Verified Visitor Photos</h1>
      <p>Read verified visitor stories, honest Jawai leopard safari tips, luxury camp reflections, and real traveler photographs from Jawai Dam and Bera granite hills in Rajasthan, India.</p>
    `;
  } else if (getCountryGuideBySlug(normalized.replace(/^\/+/, ''))) {
    const country = getCountryGuideBySlug(normalized.replace(/^\/+/, ''))!;
    const routeList = country.sampleTenDayRoute
      .map((r) => `<li><strong>${escapeHtml(r.days)} — ${escapeHtml(r.stops)}:</strong> ${escapeHtml(r.highlight)}</li>`)
      .join('');
    const budgetList = country.budgetBands
      .map((b) => `<li><strong>${escapeHtml(b.tier)}:</strong> ${escapeHtml(b.threeDayTotal)} (${escapeHtml(b.nightlyRange)})</li>`)
      .join('');
    const faqHtml = country.faqs
      .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
      .join('');
    innerHtml = `
      <article>
        <h1>${escapeHtml(country.h1)}</h1>
        <p>${escapeHtml(country.heroSummary)}</p>
        <h2>Flights &amp; Airport Transfers from ${escapeHtml(country.countryName)}</h2>
        <p>${escapeHtml(country.flightHubs.departureCities)} → ${escapeHtml(country.flightHubs.internationalHubs)} → ${escapeHtml(country.flightHubs.domesticHop)}. ${escapeHtml(country.flightHubs.privateTransfer)}.</p>
        <h2>Trip Budgets in ${escapeHtml(country.currencyCode)}</h2>
        <ul>${budgetList}</ul>
        <h2>Recommended Rajasthan &amp; Jawai Itinerary</h2>
        <ul>${routeList}</ul>
        <h2>Frequently Asked Questions (${escapeHtml(country.countryName)} Travelers)</h2>
        <dl>${faqHtml}</dl>
      </article>
    `;
  } else if (normalized.startsWith('/stays/')) {
    const slug = normalized.slice('/stays/'.length);
    const village = getVillageLandingBySlug(slug) ?? VILLAGE_LANDING_PROFILES[0];
    const highlightsHtml = village.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('');
    const tipsHtml = village.practicalTips.map((t) => `<li>${escapeHtml(t)}</li>`).join('');
    const faqHtml = village.faqs
      .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
      .join('');
    const nearbyLinks = village.nearbySlugs
      .map((ns) => getVillageLandingBySlug(ns))
      .filter((v): v is NonNullable<typeof v> => Boolean(v))
      .map((v) => `<li><a href="/stays/${escapeHtml(v.slug)}">${escapeHtml(v.name)} — ${escapeHtml(v.eyebrow)}</a></li>`)
      .join('');
    innerHtml = `
      <article>
        <h1>${escapeHtml(village.h1)}</h1>
        <p>${escapeHtml(village.introSummary)}</p>
        <p><strong>Nearest Railway:</strong> ${escapeHtml(village.nearestStation)} · <strong>Airports:</strong> ${escapeHtml(village.nearestAirport)}</p>
        <h2>${escapeHtml(village.overviewHeading)}</h2>
        ${village.overviewParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        <h2>Key Highlights Around ${escapeHtml(village.name)}</h2><ul>${highlightsHtml}</ul>
        <h2>Practical Tips</h2><ul>${tipsHtml}</ul>
        <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
        <h2>Nearby Jawai Villages</h2><ul>${nearbyLinks}</ul>
      </article>
    `;
  } else if (normalized.startsWith('/guide/')) {
    const slug = normalized.slice('/guide/'.length);
    const guide = getGuideBySlug(slug) ?? TOURISM_GUIDES[0];
    const sectionsHtml = guide.sections
      .map(
        (s) =>
          `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('')}${
            s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''
          }</section>`
      )
      .join('');
    const guideFaqs = GUIDE_FAQS_BY_SLUG[guide.slug];
    const faqHtml = guideFaqs
      ? `<section><h2>Frequently Asked Questions</h2><dl>${guideFaqs
          .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
          .join('')}</dl></section>`
      : '';
    innerHtml = `<article><h1>${escapeHtml(guide.title)}</h1><p>${escapeHtml(guide.summary)}</p>${sectionsHtml}${faqHtml}</article>`;
  } else if (normalized === '/articles') {
    const listHtml = getPublishedArticles(now)
      .map(
        (a) =>
          `<article><h2><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a></h2><p>${escapeHtml(a.excerpt)}</p></article>`
      )
      .join('');
    innerHtml = `<h1>Jawai Travel Articles &amp; Weekly Journal</h1><p>Original weekly tourism stories, itineraries, birdwatching notes, and open-data guides for Jawai, Rajasthan.</p>${listHtml}`;
  } else if (normalized.startsWith('/articles/')) {
    const slug = normalized.slice('/articles/'.length);
    const article = getArticleBySlug(slug, now);
    if (article) {
      const sectionsHtml = article.body
        .map(
          (b) =>
            `<section>${b.heading ? `<h2>${escapeHtml(b.heading)}</h2>` : ''}${b.paragraphs
              .map((p) => `<p>${escapeHtml(p)}</p>`)
              .join('')}</section>`
        )
        .join('');
      const relatedLinks = getPublishedArticles(now)
        .filter((a) => a.slug !== article.slug)
        .slice(0, 4)
        .map((a) => `<li><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a></li>`)
        .join('');
      const guideLink = article.relatedGuideSlug
        ? `<p><a href="/guide/${escapeHtml(article.relatedGuideSlug)}">Read the full related Jawai regional guide</a></p>`
        : '';
      innerHtml = `<article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt)}</p>${sectionsHtml}</article><aside>${guideLink}<h2>More Jawai Guides</h2><ul>${relatedLinks}</ul></aside>`;
    }
  } else if (normalized === '/about') {
    innerHtml = `<h1>About JAWAI CONNECT</h1><p>An independent, open-data tourism discovery directory and original travel guide for Jawai Dam, Bera, and Pali district, Rajasthan powered by OpenStreetMap.</p>`;
  } else if (normalized === '/privacy') {
    innerHtml = `<h1>Privacy Policy – JAWAI CONNECT</h1><p>Details on how JAWAI CONNECT handles browser geolocation, OpenStreetMap API queries, local caching, and contact requests.</p>`;
  } else if (normalized === '/disclaimer') {
    innerHtml = `<h1>Disclaimer &amp; OpenStreetMap Attribution</h1><p>JAWAI CONNECT is an informational directory only, powered by OpenStreetMap contributors under ODbL, with no hotel booking or commercial pricing claims.</p>`;
  }

  return `<header><nav>${navLinks}</nav></header><main>${innerHtml}</main>`;
}
