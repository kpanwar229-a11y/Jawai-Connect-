export interface ArticleSummary {
  slug: string;
  title: string;
  topic: string;
  readingTime: string;
  publishedLabel: string;
  publishedAt: string;
  excerpt: string;
}

export const LATEST_ARTICLE_SUMMARIES: ArticleSummary[] = [
  {
    slug: 'jawai-vs-ranthambore-leopard-safari-rajasthan',
    title: 'Jawai vs Ranthambore: Where to See Leopards in India & Wildlife Safari Guide',
    topic: 'International Wildlife Guide',
    readingTime: '6 min read',
    publishedLabel: 'Global Guide · Dec 2026',
    publishedAt: '2026-12-13',
    excerpt:
      'Planning a wildlife safari in Rajasthan from the UK, USA, Europe, or Australia? Compare Bera’s open granite leopard hills with Ranthambore’s tiger zones before you book.',
  },
  {
    slug: 'udaipur-to-jodhpur-stopover-jawai-2-day-itinerary',
    title: 'Udaipur to Jodhpur Stopover via Jawai: Off-the-Beaten-Path Rajasthan Itinerary',
    topic: 'Rajasthan Itinerary',
    readingTime: '5 min read',
    publishedLabel: 'Global Route · Dec 2026',
    publishedAt: '2026-12-13',
    excerpt:
      'Turn the 5-hour highway transfer between Udaipur and Jodhpur into the highlight of your Rajasthan trip with marble temples at Ranakpur and two nights in Bera’s leopard hills.',
  },
  {
    slug: 'luxury-tented-camps-jawai-sujan-alternatives-boutique-stays',
    title: 'Luxury Tented Camps in Jawai & Boutique Resort Alternatives in Bera, Rajasthan',
    topic: 'Luxury & Boutique Stays',
    readingTime: '5 min read',
    publishedLabel: 'Stay Guide · Dec 2026',
    publishedAt: '2026-12-13',
    excerpt:
      'From Relais & Châteaux canvas suites to intimate owner-hosted boutique granite lodges and farm stays—how to pick the right style of stay in Jawai without middlemen.',
  },
  {
    slug: 'international-travelers-guide-jawai-safety-weather-birding',
    title: 'Foreign Travelers Guide to Jawai: Solo Safety, Nov–Feb Weather & Flamingo Birding',
    topic: 'International Planning',
    readingTime: '6 min read',
    publishedLabel: 'Global Essentials · Dec 2026',
    publishedAt: '2026-12-13',
    excerpt:
      'Everything overseas visitors check before visiting rural Rajasthan: solo female travel safety, winter temperatures, monsoon availability, flamingo birdwatching, cash, and connectivity.',
  },
  {
    slug: 'jawai-leopard-safari-price-timings-booking-guide',
    title: 'Jawai Leopard Safari Price, Timings, Booking & Family Safety Guide',
    topic: 'Safari Guide',
    readingTime: '5 min read',
    publishedLabel: 'Essential Guide · Dec 2026',
    publishedAt: '2026-12-12',
    excerpt:
      'Everything travelers ask before booking a Jawai leopard safari: seasonal sunrise/sunset timings, why Jawai has no single central gate, cost structure, and family safety.',
  },
  {
    slug: 'jawai-dam-water-level-gates-monsoon-guide',
    title: 'Jawai Dam Water Level Today (61.25 ft Gauge), 13 Gates & Overflow History',
    topic: 'Jawai Dam & Hydrology',
    readingTime: '4 min read',
    publishedLabel: 'Live Reference · Dec 2026',
    publishedAt: '2026-12-12',
    excerpt:
      'Every monsoon, thousands across Pali, Jodhpur, and Sirohi search for Jawai Bandh gauge readings. Here is how the 61.25 ft scale, Sai Dam tunnel, and 13 gates work.',
  },
];

export function getPublishedArticleSummaries(now: Date = new Date()): ArticleSummary[] {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const today = `${y}-${m}-${d}`;
  return LATEST_ARTICLE_SUMMARIES.filter((a) => a.publishedAt <= today).slice(0, 4);
}
