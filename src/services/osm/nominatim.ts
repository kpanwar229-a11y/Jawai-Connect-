import type { NominatimLocation } from '../../types/osm';

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_PREFIX = 'jawai_connect_nom_v1_';
const memoryCache = new Map<string, { timestamp: number; results: NominatimLocation[] }>();

let lastNominatimRequestAt = 0;

interface RawNominatimItem {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  name?: string;
  boundingbox?: [string, string, string, string];
}

export async function searchLocationsNominatim(
  query: string,
  options?: { biasRajasthan?: boolean; signal?: AbortSignal }
): Promise<NominatimLocation[]> {
  const cleaned = query.trim();
  if (cleaned.length < 2) return [];

  const normalizedKey = `${CACHE_PREFIX}${cleaned.toLowerCase()}_${options?.biasRajasthan ? 'rj' : 'in'}`;

  const mem = memoryCache.get(normalizedKey);
  if (mem && Date.now() - mem.timestamp < CACHE_TTL_MS) {
    return mem.results;
  }

  try {
    const raw = window.localStorage.getItem(normalizedKey);
    if (raw) {
      const parsed = JSON.parse(raw) as { timestamp: number; results: NominatimLocation[] };
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.results)) {
        memoryCache.set(normalizedKey, parsed);
        return parsed.results;
      }
    }
  } catch {
    // Ignore storage read issues
  }

  // Nominatim usage policy: max 1 request per second
  const now = Date.now();
  const elapsed = now - lastNominatimRequestAt;
  if (elapsed < 1100) {
    await new Promise((resolve) => setTimeout(resolve, 1100 - elapsed));
  }
  lastNominatimRequestAt = Date.now();

  const searchQuery =
    options?.biasRajasthan && !/rajasthan|india/i.test(cleaned)
      ? `${cleaned}, Rajasthan, India`
      : cleaned;

  const fetchNominatim = async (q: string) => {
    const params = new URLSearchParams({
      q,
      format: 'jsonv2',
      limit: '6',
      addressdetails: '1',
      countrycodes: 'in',
    });

    const response = await fetch(`${NOMINATIM_ENDPOINT}?${params.toString()}`, {
      headers: {
        Accept: 'application/json',
      },
      signal: options?.signal,
    });

    if (!response.ok) {
      throw new Error('Location search via OpenStreetMap Nominatim is temporarily unavailable.');
    }

    return (await response.json()) as RawNominatimItem[];
  };

  let items = await fetchNominatim(searchQuery);
  if (items.length === 0 && searchQuery !== cleaned) {
    await new Promise((resolve) => setTimeout(resolve, 1100));
    lastNominatimRequestAt = Date.now();
    items = await fetchNominatim(cleaned);
  }
  const results: NominatimLocation[] = [];

  for (const item of items) {
    const lat = Number.parseFloat(item.lat);
    const lng = Number.parseFloat(item.lon);
    if (Number.isNaN(lat) || Number.isNaN(lng)) continue;

    const shortName =
      item.name?.trim() || item.display_name.split(',')[0]?.trim() || item.display_name;

    const location: NominatimLocation = {
      placeId: String(item.place_id),
      displayName: item.display_name,
      shortName,
      lat,
      lng,
      type: item.type || 'place',
    };

    if (item.boundingbox && item.boundingbox.length === 4) {
      location.boundingBox = item.boundingbox.map(Number.parseFloat) as [
        number,
        number,
        number,
        number,
      ];
    }

    results.push(location);
  }

  const entry = { timestamp: Date.now(), results };
  memoryCache.set(normalizedKey, entry);
  try {
    window.localStorage.setItem(normalizedKey, JSON.stringify(entry));
  } catch {
    // Ignore storage write issues
  }

  return results;
}
