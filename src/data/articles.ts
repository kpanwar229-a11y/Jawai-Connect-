import type { ArticleData } from '../types/osm';
import { GENERIC_LANDSCAPE_IMAGES } from './guides';

export const TRAVEL_ARTICLES: ArticleData[] = [
  {
    slug: 'granite-hills-and-coexistence',
    title: 'Granite Monoliths and Quiet Coexistence in Southern Pali',
    seoTitle: 'Granite Monoliths and Quiet Coexistence in Jawai | JAWAI CONNECT',
    seoDescription:
      'How Jawai’s ancient Aravalli granite hills and pastoral traditions shaped one of Rajasthan’s most unusual shared landscapes.',
    topic: 'Landscape & Culture',
    readingTime: '5 min read',
    publishedLabel: 'Field Notes',
    excerpt:
      'Why Jawai feels so different from Rajasthan’s fort cities—and how weathered granite domes, pastoral herds, and wildlife share the same horizon.',
    image: GENERIC_LANDSCAPE_IMAGES.graniteHills,
    imageCaption: 'Generic morning study of weathered granite boulders and unpaved scrubland in Jawai.',
    body: [
      {
        paragraphs: [
          'Most first-time visitors to Rajasthan picture ochre desert forts, busy palace bazaars, or rolling Thar sand dunes. Driving south from Pali toward Sumerpur and Jawai Bandh reveals a startlingly different geology: rounded granite inselbergs rising abruptly from flat pastoral plains like stone islands.',
          'Geologists trace these formations back to ancient igneous intrusions along the western margin of the Aravalli belt. Over millennia, exfoliation weathered the rock into curved domes, stacked boulders, and shaded overhangs.',
        ],
      },
      {
        heading: 'A Working Countryside, Not a Theme Park',
        paragraphs: [
          'Look closely at the base of almost any granite ridge near Bera or Sena and you will notice dry-stone walls, small whitewashed shrines, and winding cattle trails. Rabari shepherds and farming families have lived in this valley for generations, reading subtle shifts in monsoon rains and seasonal pastures.',
          'For travelers, understanding this context transforms a trip. Slowing down to notice birdcalls at dawn, watching shadows lengthen across ancient rock faces, and treating rural lanes with quiet courtesy leaves a lighter footprint and a deeper impression.',
        ],
      },
    ],
  },
  {
    slug: 'winter-birdlife-at-jawai-dam',
    title: 'Dawn on the Reservoir: Winter Birdwatching Around Jawai Dam',
    seoTitle: 'Winter Birdwatching Around Jawai Dam, Rajasthan | JAWAI CONNECT',
    seoDescription:
      'A seasonal look at migratory waterfowl, shoreline habitats, and patient birdwatching ethics around Jawai Dam in winter.',
    topic: 'Nature & Birdlife',
    readingTime: '4 min read',
    publishedLabel: 'Seasonal Essay',
    excerpt:
      'Between November and February, the calm shallow bays of Jawai Dam host visiting cranes, geese, and wading birds alongside resident kingfishers.',
    image: GENERIC_LANDSCAPE_IMAGES.damHero,
    imageCaption: 'Generic sunrise landscape over the calm Jawai Dam reservoir.',
    body: [
      {
        paragraphs: [
          'Before the morning sun clears the eastern hilltops, the surface of Jawai Dam often lies glass-still. In winter, that quiet hour belongs to birds: distant bugling calls of demoiselle cranes drifting over the water, squadrons of bar-headed geese skimming low, and pelicans gliding toward sunlit shallows.',
          'Because the reservoir sits along the Central Asian Flyway, winter water levels and gentle shoreline islands make it an important resting and feeding stopover across arid western Rajasthan.',
        ],
      },
      {
        heading: 'Simple Habits for Better Birdwatching',
        paragraphs: [
          'You do not need heavy telephoto equipment to appreciate Jawai’s avian diversity. A lightweight pair of 8x42 binoculars, a notebook, and twenty patient minutes sitting quietly well back from the muddy edge will reveal egrets, spoonbills, cormorants, sandpipers, and perched raptors scanning the rocky slopes.',
          'Avoid playing recorded bird calls or walking into shallow reeds—flushing resting migrants wastes energy they need for long seasonal flights.',
        ],
      },
    ],
  },
  {
    slug: 'slow-road-trip-udaipur-jawai-jodhpur',
    title: 'Connecting Udaipur, Ranakpur, Jawai, and Jodhpur at a Slower Pace',
    seoTitle: 'Udaipur to Jodhpur Road Route via Ranakpur and Jawai | JAWAI CONNECT',
    seoDescription:
      'Plan a balanced Rajasthan road journey linking Udaipur, Ranakpur, Jawai Dam, and Jodhpur without rushing rural transfers.',
    topic: 'Itinerary Planning',
    readingTime: '4 min read',
    publishedLabel: 'Route Journal',
    excerpt:
      'How Jawai fits naturally between Rajasthan’s Lakes City and the Blue City, turning a long transit day into a restful countryside pause.',
    image: GENERIC_LANDSCAPE_IMAGES.countrysideDusk,
    imageCaption: 'Generic dusk view of quiet pastoral lanes and granite ridges near the Jawai valley.',
    body: [
      {
        paragraphs: [
          'Travelers moving between Udaipur and Jodhpur frequently treat the intervening 250 kilometers as a single hurried highway sprint. Pausing for two nights in the Jawai region turns that corridor into one of the most varied journeys in Rajasthan.',
          'Leaving Udaipur in the morning allows time to wind over the forested Aravalli ghats past Ranakpur before descending into the open granite plains around Bijapur, Sena, and Jawai Bandh well before sunset.',
        ],
      },
      {
        heading: 'Using Live Maps for Rural Navigation',
        paragraphs: [
          'Because rural stays, campsites, and viewpoints around Jawai are spread across several villages rather than concentrated along one street, checking coordinates on an OpenStreetMap-based map ahead of time helps you choose realistic daytime drives and locate fuel or dining stops in Sumerpur or Falna.',
        ],
      },
    ],
  },
  {
    slug: 'understanding-open-map-data-in-rural-india',
    title: 'How OpenStreetMap Helps Travelers Navigate Rural Destinations Honestly',
    seoTitle: 'OpenStreetMap in Rural Rajasthan Tourism | JAWAI CONNECT',
    seoDescription:
      'Why JAWAI CONNECT relies on transparent public OpenStreetMap data instead of fabricated hotel ratings, scraped photos, or unverified price claims.',
    topic: 'Transparent Travel',
    readingTime: '3 min read',
    publishedLabel: 'Directory Note',
    excerpt:
      'Why an open-data directory displays only verified map tags—and how local businesses and travelers can help keep Jawai’s map accurate.',
    body: [
      {
        paragraphs: [
          'Rural travel directories often suffer from copied photos, outdated rate claims, and auto-generated reviews that mislead visitors. JAWAI CONNECT takes a deliberately transparent approach: every business or tourist landmark shown on our Live Map is retrieved live from public OpenStreetMap (OSM) records via the Overpass API.',
          'If a hotel, guest house, camp site, or restaurant has published its address, phone number, website, or opening hours on OpenStreetMap, we display exactly what is provided—nothing invented, nothing embellished.',
        ],
      },
      {
        heading: 'Helping Keep Jawai Accurate',
        paragraphs: [
          'Open community maps improve when local residents, travelers, and business owners keep records current. Every listing on JAWAI CONNECT links directly to its OpenStreetMap entry and to our Correction & Removal page so errors or outdated details can be addressed transparently.',
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleData | undefined {
  return TRAVEL_ARTICLES.find((a) => a.slug === slug);
}
