import { GENERIC_LANDSCAPE_IMAGES } from './guideIndex.ts';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  INTERNATIONAL_AUDIENCE_NODE,
  JAWAI_CORE_KEYWORDS,
  SITE_NAME,
  buildAbsoluteUrl,
  buildOrganizationNode,
  type HomeFaqItem,
  type RouteSeoData,
} from './siteConstants.ts';
import { JAWAI_VILLAGES } from './villages.ts';

export const HOME_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Where is Jawai Dam located in Rajasthan?',
    answerEn:
      'Jawai Dam is located in Pali district of southern Rajasthan, India (25.0938° N, 73.1518° E), roughly 10 km from Sumerpur town, 145 km from Udaipur, and 165 km from Jodhpur.',
  },
  {
    questionEn: 'How can I find hotels, resorts, camps, or safari spots near Jawai?',
    answerEn:
      'Use the Live Map on JAWAI CONNECT to search by village name, category (Hotels, Resorts, Safari, Camping, Restaurants, Tourist Places), or click "Near Me" to discover publicly listed OpenStreetMap places around your location.',
  },
  {
    questionEn: 'What is the best time of year to visit Jawai?',
    answerEn:
      'October to March offers the most comfortable weather with cool mornings and mild afternoons, plus winter migratory birds at Jawai Dam from November to February. Monsoon (July–September) brings lush green hills.',
  },
  {
    questionEn: 'Which railway station and airport are closest to Jawai?',
    answerEn:
      'Jawai Bandh (JWB) and Mori Bera (MOI) are the closest local stations, while Falna Junction (FA, ~20–30 km) is the main express train hub. The nearest airports are Udaipur (UDR) and Jodhpur (JDH).',
  },
  {
    questionEn: 'What is Jawai famous for — Jawai safari, leopard camps, Jawai station & wildlife?',
    answerEn:
      'Jawai (Jawai Bandh & Bera, Rajasthan) is renowned for granite-hill Jawai leopard sightings, open 4x4 Jawai safari drives, luxury Jawai safari camps, riverside Jawai hotels and resorts, and rich wildlife in Jawai including marsh crocodiles, striped hyenas, flamingos, and 100+ migratory bird species. Travelers arrive easily via Jawai station (Jawai Bandh JWB), Mori Bera, or Falna Junction from Udaipur, Jodhpur, Mount Abu, and Ahmedabad.',
  },
  {
    questionEn: 'How can I check popular places near me, camping map, or railway station near me in Jawai?',
    answerEn:
      'Open the JAWAI CONNECT live Rajasthan travel map and tap "Near Me" to use your location and explore places nearby within a 10 km, 25 km, or 50 km radius—including the Bera village map, leopard camping map, nearest railway station (Jawai Bandh JWB, Mori Bera MOI, Falna FA), live map weather, and custom travel itinerary planner.',
  },
  {
    questionEn: 'What are Jawai leopard safari timings, cost structure & is Jawai safe for families?',
    answerEn:
      'Jawai leopard safaris run twice daily in 3-hour windows: roughly 5:30–9:00 AM (morning) and 3:30–6:30 PM (evening), shifting slightly by season. Unlike fenced tiger parks, there is no single central ticket gate—camps bundle private 4x4 Gypsy safaris or budget travelers hire authorized local drivers directly. Jawai is safe for families and children when staying inside vehicles during sightings and respecting wildlife distance.',
  },
  {
    questionEn: 'How can I check Jawai Dam water level today and spillway gate opening status?',
    answerEn:
      'Open the JAWAI CONNECT Dam Status & Live Safari Clock page (/dam-status) to see the 61.25 ft (7,327.5 MCFT) reservoir water gauge, live 13-gate spillway board, historical gate-opening years since 1957, and today’s golden hour & moon phase.',
  },
  {
    questionEn: 'Where should I stay in Jawai — Bera vs Perwa vs Sena vs Sumerpur?',
    answerEn:
      'Bera and Perwa sit closest to core granite leopard hills and luxury tented camps; Sena offers peaceful heritage villages near Ranakpur; Bisalpur is ideal for reservoir birdwatching; and Jawai Bandh / Sumerpur along NH 62 offer the most practical budget hotels, homestays, ATMs, and railway access.',
  },
  {
    questionEn: 'Jawai vs Ranthambore — where is the best place to see leopards in India?',
    answerEn:
      'While Ranthambore is famed for Bengal tigers in fenced forest zones, Jawai and Bera Leopard Hills in Rajasthan are widely considered the best place to see wild leopards in India. Open granite boulder ridges, uncrowded private 4x4 safaris, and peaceful coexistence with the Rabari tribe make Jawai a top choice for wildlife photography tours in Rajasthan.',
  },
  {
    questionEn: 'Can I visit Jawai as a stopover between Udaipur and Jodhpur on a Rajasthan itinerary?',
    answerEn:
      'Yes—Jawai sits midway between Udaipur (145 km / ~3–3.5 hrs via Ranakpur Jain Temple) and Jodhpur (165 km / ~3–3.5 hrs via NH 62), making a 2-night leopard safari and luxury tented camp stopover the easiest off-the-beaten-path addition to a 2-week Rajasthan itinerary.',
  },
  {
    questionEn: 'Is Jawai safe for international & solo female travelers, and is Jawai open in monsoon?',
    answerEn:
      'Yes. Rural communities around Bera, Perwa, and Sena are welcoming and calm, and stays arrange private airport/rail transfers and guided 4x4 drives. Unlike fenced tiger parks that shut during rains, Jawai stays open in monsoon (July–September), while November to February offers cool winter weather (6–28°C), high leopard visibility, and migratory flamingos at Jawai Dam.',
  },
  {
    questionEn: 'Does JAWAI CONNECT process hotel or safari bookings?',
    answerEn:
      'No. JAWAI CONNECT is an independent informational tourism directory powered by public OpenStreetMap data. We do not accept online payments, quote room tariffs, or guarantee availability—always confirm details directly with the establishment.',
  },
];

export function getHomeSeoData(origin: string): RouteSeoData {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const orgNode = buildOrganizationNode(cleanOrigin);
  const title = 'Jawai Safari & Dam India (2026): Luxury Camps, Map & Costs';
  const description =
    'International guide to Jawai, Rajasthan (India): private 4x4 leopard safaris ($45+), luxury tented camps, Jawai Dam level, Udaipur–Jodhpur route & free map.';
  const combinedKeywords = JAWAI_CORE_KEYWORDS.join(', ');

  return {
    title,
    description,
    canonicalPath: '/',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    keywords: combinedKeywords,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    lang: 'en',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'WebSite',
          '@id': `${cleanOrigin}/#website`,
          name: SITE_NAME,
          alternateName: ['Jawai Connect', 'jawaiconnect.vercel.app'],
          url: `${cleanOrigin}/`,
          description,
          keywords: combinedKeywords,
          inLanguage: ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'],
          audience: INTERNATIONAL_AUDIENCE_NODE,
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
          alternateName: [
            'Jawai',
            'Jawai Bandh',
            'Jawai Dam',
            'Bera Jawai',
            'Jawai Leopard Reserve',
            'Jawai Leopard Hills',
            'Jawai Wildlife Area',
            'Jawai Safari Rajasthan',
          ],
          description:
            'Granite hill landscape and Jawai Dam reservoir in Rajasthan, India, celebrated globally for private 4x4 leopard safaris, luxury tented camps, marsh crocodiles, winter migratory birds, and peaceful Rabari coexistence.',
          touristType: [
            'International Wildlife Travelers',
            'Luxury Safari Guests from USA, UK, Canada, Australia & Europe',
            'Wildlife Photographers',
          ],
          audience: INTERNATIONAL_AUDIENCE_NODE,
          keywords: combinedKeywords,
          url: `${cleanOrigin}/`,
          image: buildAbsoluteUrl(cleanOrigin, GENERIC_LANDSCAPE_IMAGES.damHero),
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
            name: `${v.name}, Jawai, Rajasthan`,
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
            name: faq.questionEn,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answerEn,
            },
          })),
        },
      ],
    },
  };
}
