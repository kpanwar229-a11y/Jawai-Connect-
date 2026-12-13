import type { OsmPlace } from '../types/osm';

export interface RichPlaceInfo {
  overview: string;
  highlights: string[];
  officialWebsite?: string;
  publicPhone?: string;
  publicAddress?: string;
  timings?: string;
  visitorTips?: string;
  localitySummary?: {
    title: string;
    extract: string;
    url: string;
    scope: 'place' | 'locality';
  };
  travelDistances?: {
    label: string;
    distanceKm: number;
  }[];
  osmExtra?: {
    email?: string;
    operator?: string;
    cuisine?: string;
    openingHours?: string;
    description?: string;
    rooms?: string;
    internetAccess?: string;
    wheelchair?: string;
    postcode?: string;
    locality?: string;
    district?: string;
    state?: string;
  };
  sources: { title: string; url: string }[];
  grounded: boolean;
  webSearchStatus?: 'ok' | 'quota_exceeded' | 'unavailable';
}

const clientCache = new Map<string, RichPlaceInfo>();
const MAX_CLIENT_CACHE = 100;

export async function fetchRichPlaceInfo(
  place: OsmPlace,
  signal?: AbortSignal,
  forceRefresh = false,
  lang: 'en' | 'hi' = 'en'
): Promise<RichPlaceInfo> {
  const key = `${place.id}_${lang}`;
  if (!forceRefresh) {
    const cached = clientCache.get(key);
    if (cached) return cached;
  }

  const response = await fetch('/api/place-info', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: place.name,
      category: place.primaryCategory,
      osmTagLabel: place.osmTagLabel,
      address: place.address,
      lat: place.lat,
      lng: place.lng,
      osmType: place.osmType,
      osmId: place.osmId,
      existingWebsite: place.website,
      existingPhone: place.phone,
      lang,
    }),
    signal,
  });

  const rawText = await response.text();
  let data: (RichPlaceInfo & { error?: string }) | null = null;
  try {
    data = JSON.parse(rawText) as RichPlaceInfo & { error?: string };
  } catch {
    data = null;
  }

  if (!response.ok || !data || typeof data.overview !== 'string') {
    throw new Error(
      data?.error ||
        (lang === 'hi'
          ? 'अभी अतिरिक्त सार्वजनिक जानकारी लोड नहीं हो सकी।'
          : 'Could not load additional public information right now.')
    );
  }

  if (clientCache.size >= MAX_CLIENT_CACHE) {
    const oldest = clientCache.keys().next().value;
    if (oldest) clientCache.delete(oldest);
  }
  clientCache.set(key, data);
  return data;
}
