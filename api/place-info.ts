interface MinimalRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  setHeader?: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

interface PlaceInfoRequest {
  name: string;
  category?: string;
  osmTagLabel?: string;
  address?: string;
  lat?: number;
  lng?: number;
  osmType?: 'node' | 'way' | 'relation';
  osmId?: number;
  existingWebsite?: string;
  existingPhone?: string;
  lang?: 'en' | 'hi';
}

interface PlaceInfoResponse {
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
  cached?: boolean;
}

interface OsmLookupResult {
  displayName?: string;
  website?: string;
  phone?: string;
  email?: string;
  operator?: string;
  cuisine?: string;
  openingHours?: string;
  description?: string;
  rooms?: string;
  internetAccess?: string;
  wheelchair?: string;
  wikipediaTag?: string;
  wikidataId?: string;
  road?: string;
  locality?: string;
  district?: string;
  state?: string;
  postcode?: string;
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 40;
const MAX_RATE_ENTRIES = 500;

const infoCache = new Map<string, { timestamp: number; data: PlaceInfoResponse }>();
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function resolveClientIp(req: MinimalRequest): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  if (first) {
    return first.split(',')[0].trim().slice(0, 64);
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > MAX_RATE_ENTRIES) {
    for (const [key, entry] of rateLimitMap.entries()) {
      if (now > entry.resetAt) rateLimitMap.delete(key);
    }
    if (rateLimitMap.size > MAX_RATE_ENTRIES) {
      rateLimitMap.clear();
    }
  }
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  return true;
}

function setBoundedCache(key: string, data: PlaceInfoResponse, timestamp = Date.now()): void {
  if (infoCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = infoCache.keys().next().value;
    if (oldestKey) infoCache.delete(oldestKey);
  }
  infoCache.set(key, { timestamp, data });
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^www\./i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function sanitizeString(raw: unknown, maxLen: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLen);
}

async function fetchOsmLookupAndAddress(
  osmType?: string,
  osmId?: number,
  lat?: number,
  lng?: number
): Promise<OsmLookupResult | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    let record: {
      display_name?: string;
      address?: Record<string, string>;
      extratags?: Record<string, string>;
    } | null = null;

    if (osmType && osmId && osmId > 0) {
      const prefix =
        osmType === 'node' ? 'N' : osmType === 'way' ? 'W' : osmType === 'relation' ? 'R' : null;
      if (prefix) {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/lookup?osm_ids=${prefix}${osmId}&format=jsonv2&extratags=1&addressdetails=1`,
          {
            headers: { Accept: 'application/json', 'User-Agent': 'JawaiConnect/1.0' },
            signal: controller.signal,
          }
        );
        if (res.ok) {
          const arr = (await res.json()) as Array<{
            display_name?: string;
            address?: Record<string, string>;
            extratags?: Record<string, string>;
          }>;
          record = arr?.[0] ?? null;
        }
      }
    }

    if (!record && lat !== undefined && lng !== undefined) {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}&format=jsonv2&extratags=1&addressdetails=1`,
        {
          headers: { Accept: 'application/json', 'User-Agent': 'JawaiConnect/1.0' },
          signal: controller.signal,
        }
      );
      if (res.ok) {
        record = (await res.json()) as {
          display_name?: string;
          address?: Record<string, string>;
          extratags?: Record<string, string>;
        };
      }
    }

    if (!record) return null;
    const tags = record.extratags || {};
    const addr = record.address || {};

    return {
      displayName: sanitizeString(record.display_name, 260),
      website: sanitizeHttpUrl(tags.website || tags['contact:website'] || tags.url),
      phone: sanitizeString(tags.phone || tags['contact:phone'] || tags.mobile, 60),
      email: sanitizeString(tags.email || tags['contact:email'], 120),
      operator: sanitizeString(tags.operator || tags.brand, 120),
      cuisine: sanitizeString(tags.cuisine?.replace(/;/g, ', '), 120),
      openingHours: sanitizeString(tags.opening_hours, 140),
      description: sanitizeString(tags.description || tags['description:en'], 600),
      rooms: sanitizeString(tags.rooms, 20),
      internetAccess: sanitizeString(tags.internet_access, 40),
      wheelchair: sanitizeString(tags.wheelchair, 40),
      wikipediaTag: sanitizeString(tags.wikipedia, 140),
      wikidataId: sanitizeString(tags.wikidata, 40),
      road: sanitizeString(addr.road, 100),
      locality: sanitizeString(addr.village || addr.hamlet || addr.town || addr.city || addr.suburb, 100),
      district: sanitizeString(addr.state_district || addr.county, 100),
      state: sanitizeString(addr.state, 80),
      postcode: sanitizeString(addr.postcode, 20),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchWikipediaByTitle(
  lang: string,
  title: string
): Promise<{ title: string; extract: string; url: string } | null> {
  const safeLang = /^[a-z]{2,3}$/i.test(lang) ? lang.toLowerCase() : 'en';
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(
      `https://${safeLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
      {
        headers: { Accept: 'application/json', 'User-Agent': 'JawaiConnect/1.0' },
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      extract?: string;
      type?: string;
      content_urls?: { desktop?: { page?: string } };
    };
    if (!data.extract || data.type === 'disambiguation') return null;
    return {
      title: sanitizeString(data.title, 120) || cleanTitle,
      extract: data.extract.slice(0, 650),
      url:
        sanitizeHttpUrl(data.content_urls?.desktop?.page) ||
        `https://${safeLang}.wikipedia.org/wiki/${encodeURIComponent(cleanTitle)}`,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchBestWikipediaContext(
  name: string,
  osm: OsmLookupResult | null,
  preferredLang: 'en' | 'hi' = 'en'
): Promise<{ title: string; extract: string; url: string; scope: 'place' | 'locality' } | null> {
  if (osm?.wikipediaTag) {
    const parts = osm.wikipediaTag.split(':');
    const tagLang = parts.length > 1 ? parts[0] : preferredLang;
    const title = parts.length > 1 ? parts.slice(1).join(':') : parts[0];
    const direct = await fetchWikipediaByTitle(tagLang, title);
    if (direct) return { ...direct, scope: 'place' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const q = osm?.state ? `${name} ${osm.state}` : name;
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=3`,
      {
        headers: { Accept: 'application/json', 'User-Agent': 'JawaiConnect/1.0' },
        signal: controller.signal,
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        query?: { search?: Array<{ title: string }> };
      };
      const top = data.query?.search?.[0]?.title;
      const lowerName = name.toLowerCase();
      if (
        top &&
        (top.toLowerCase().includes(lowerName) ||
          lowerName.includes(top.toLowerCase()) ||
          (/jawai/i.test(lowerName) && /jawai/i.test(top)))
      ) {
        const summary = await fetchWikipediaByTitle('en', top);
        if (summary) {
          const isExactPlace =
            top.toLowerCase().includes(lowerName) || lowerName.includes(top.toLowerCase());
          return { ...summary, scope: isExactPlace ? 'place' : 'locality' };
        }
      }
    }
  } catch {
    // Ignore search failure
  } finally {
    clearTimeout(timeout);
  }

  const localityCandidate = osm?.locality || osm?.district;
  if (localityCandidate) {
    const locSummary = await fetchWikipediaByTitle('en', localityCandidate);
    if (locSummary) return { ...locSummary, scope: 'locality' };
  }
  return null;
}

function buildTravelDistances(
  lat?: number,
  lng?: number,
  lang: 'en' | 'hi' = 'en'
): { label: string; distanceKm: number }[] | undefined {
  if (lat === undefined || lng === undefined) return undefined;
  const jawaiDamDist = haversineKm(lat, lng, 25.0938, 73.1518);
  if (jawaiDamDist > 120) return undefined;

  const anchors =
    lang === 'hi'
      ? [
          { label: 'जवाई बांध (Jawai Dam)', lat: 25.0938, lng: 73.1518 },
          { label: 'जवाई बांध रेलवे स्टेशन (JWB)', lat: 25.1098, lng: 73.1282 },
          { label: 'सुमेरपुर कस्बा (NH 62)', lat: 25.1544, lng: 73.0815 },
          { label: 'फालना रेलवे जंक्शन (FA)', lat: 25.2422, lng: 73.2371 },
          { label: 'उदयपुर एयरपोर्ट (UDR)', lat: 24.6177, lng: 73.8961 },
          { label: 'जोधपुर एयरपोर्ट (JDH)', lat: 26.2511, lng: 73.0489 },
        ]
      : [
          { label: 'Jawai Dam Embankment', lat: 25.0938, lng: 73.1518 },
          { label: 'Jawai Bandh Railway Station (JWB)', lat: 25.1098, lng: 73.1282 },
          { label: 'Sumerpur Town (NH 62)', lat: 25.1544, lng: 73.0815 },
          { label: 'Falna Railway Junction (FA)', lat: 25.2422, lng: 73.2371 },
          { label: 'Udaipur Airport (UDR)', lat: 24.6177, lng: 73.8961 },
          { label: 'Jodhpur Airport (JDH)', lat: 26.2511, lng: 73.0489 },
        ];

  return anchors
    .map((a) => ({ label: a.label, distanceKm: haversineKm(lat, lng, a.lat, a.lng) }))
    .filter((d) => d.distanceKm > 0.2)
    .slice(0, 5);
}

function buildCategoryVisitorTip(
  category: string,
  locality?: string,
  lang: 'en' | 'hi' = 'en'
): string {
  const lower = category.toLowerCase();
  if (lang === 'hi') {
    const areaHi = locality ? ` (${locality} क्षेत्र)` : '';
    if (/safari|reserve|wildlife|leopard/.test(lower)) {
      return `जवाई में वाइल्डलाइफ सफारी${areaHi} सामान्यतः सुबह सूर्योदय और शाम के समय होती है। अधिकृत सफारी वाहन व समय की पुष्टि सीधे करें और वन्यजीवों से सुरक्षित दूरी बनाए रखें।`;
    }
    if (/camp|wilderness/.test(lower)) {
      return `ग्रामीण कैंप साइट्स${areaHi} में नवंबर से फरवरी तक रातें ठंडी होती हैं। यात्रा से पहले सड़क मार्ग और चेक-इन समय की पुष्टि सीधे कैंप से करें।`;
    }
    if (/resort|hotel|guest|motel|chalet|stay/.test(lower)) {
      return `यात्रा से पहले कमरे की उपलब्धता, किराया और चेक-इन समय की पुष्टि सीधे होटल/रिसॉर्ट से करें। JAWAI CONNECT बुकिंग या कीमतें प्रकाशित नहीं करता।`;
    }
    if (/restaurant|cafe|dining/.test(lower)) {
      return `स्थानीय रेस्टोरेंट${areaHi} के खुलने का समय मौसम के अनुसार बदल सकता है; देर शाम जाने से पहले सीधे समय की पुष्टि कर लें।`;
    }
    return `पर्यटन स्थलों${areaHi} की यात्रा दिन के उजाले में करें, पीने का पानी साथ रखें और जलाशय व पहाड़ी इलाकों में सुरक्षा निर्देशों का पालन करें।`;
  }

  const area = locality ? ` around ${locality}` : '';
  if (/safari|reserve|wildlife|leopard/.test(lower)) {
    return `Wildlife drives${area} typically run at early sunrise and late afternoon. Confirm authorized local vehicle permits directly and maintain respectful distance from wildlife.`;
  }
  if (/camp|wilderness/.test(lower)) {
    return `Countryside camp sites${area} can experience cool nights from November to February and strong daytime sun in summer. Confirm road access and check-in timing directly before arrival.`;
  }
  if (/resort|hotel|guest|motel|chalet|stay/.test(lower)) {
    return `Verify room availability, directions, and check-in timings directly with the property before traveling${area}, as JAWAI CONNECT does not process bookings or publish rates.`;
  }
  if (/restaurant|cafe|dining/.test(lower)) {
    return `Opening hours at local eateries${area} can vary seasonally; confirm operating hours directly if arriving late in the evening.`;
  }
  return `Plan daylight travel when visiting landmarks${area}, carry drinking water, and follow local safety signage around reservoirs and rocky terrain.`;
}

function buildOpenDataOverviewAndHighlights(
  name: string,
  category: string,
  address: string | undefined,
  osm: OsmLookupResult | null,
  wiki: { title: string; extract: string; url: string; scope: 'place' | 'locality' } | null,
  distances?: { label: string; distanceKm: number }[],
  lang: 'en' | 'hi' = 'en'
): { overview: string; highlights: string[] } {
  const locationPhrase = [osm?.road, osm?.locality, osm?.district, osm?.state]
    .filter(Boolean)
    .join(', ');

  if (lang === 'hi') {
    let overview = '';
    if (wiki && wiki.scope === 'place') {
      overview = wiki.extract;
    } else {
      const loc = locationPhrase || address || 'इस क्षेत्र';
      overview = `${name}, ${loc} में स्थित एक सार्वजनिक रूप से OpenStreetMap पर दर्ज ${category} स्थान है।`;
      if (distances && distances.length > 0) {
        const dam = distances.find((d) => d.label.includes('जवाई बांध ('));
        const rail = distances.find((d) => d.label.includes('रेलवे'));
        const parts: string[] = [];
        if (dam) parts.push(`जवाई बांध से लगभग ${dam.distanceKm.toFixed(1)} किमी`);
        if (rail) parts.push(`${rail.label} से ${rail.distanceKm.toFixed(1)} किमी`);
        if (parts.length > 0) {
          overview += ` यह ${parts.join(' और ')} की अनुमानित सीधी दूरी पर स्थित है।`;
        }
      }
    }

    const highlights: string[] = [`सूचीबद्ध श्रेणी: ${category}`];
    if (osm?.road) highlights.push(`पहुंच मार्ग: ${osm.road}`);
    if (osm?.locality || osm?.district) {
      highlights.push(`क्षेत्र: ${[osm.locality, osm.district, osm.state].filter(Boolean).join(', ')}`);
    }
    if (osm?.postcode) highlights.push(`पिन कोड (PIN): ${osm.postcode}`);
    if (osm?.operator) highlights.push(`संचालक: ${osm.operator}`);
    if (osm?.cuisine) highlights.push(`व्यंजन (OSM): ${osm.cuisine}`);
    if (osm?.openingHours) highlights.push(`खुलने का समय (OSM): ${osm.openingHours}`);
    return { overview, highlights: highlights.slice(0, 6) };
  }

  let overview = '';
  if (wiki && wiki.scope === 'place') {
    overview = wiki.extract;
  } else if (osm?.description) {
    overview = osm.description;
  } else {
    const loc = locationPhrase || address || 'this region';
    overview = `${name} is mapped in public OpenStreetMap records as a ${category} located in ${loc}.`;
    if (distances && distances.length > 0) {
      const dam = distances.find((d) => d.label.includes('Jawai Dam'));
      const rail = distances.find((d) => d.label.includes('Railway'));
      const parts: string[] = [];
      if (dam) parts.push(`approximately ${dam.distanceKm.toFixed(1)} km from Jawai Dam`);
      if (rail) parts.push(`${rail.label} (${rail.distanceKm.toFixed(1)} km)`);
      if (parts.length > 0) {
        overview += ` It sits ${parts.join(' and ')} (straight-line distance).`;
      }
    }
  }

  const highlights: string[] = [`Listed Category: ${category}`];
  if (osm?.road) highlights.push(`Access Road: Situated along ${osm.road}`);
  if (osm?.locality || osm?.district) {
    highlights.push(`Location Belt: ${[osm.locality, osm.district, osm.state].filter(Boolean).join(', ')}`);
  }
  if (osm?.postcode) highlights.push(`Postal Code (PIN): ${osm.postcode}`);
  if (osm?.operator) highlights.push(`Operated by: ${osm.operator}`);
  if (osm?.cuisine) highlights.push(`Cuisine listed on OSM: ${osm.cuisine}`);
  if (osm?.openingHours) highlights.push(`Opening Hours (OSM): ${osm.openingHours}`);
  return { overview, highlights: highlights.slice(0, 6) };
}

export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  if (res.setHeader) {
    res.setHeader('Cache-Control', 'no-store');
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const clientIp = resolveClientIp(req);
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({
      error: 'Too many place info requests. Please wait a moment and try again.',
    });
    return;
  }

  let body: Partial<PlaceInfoRequest> = {};
  if (typeof req.body === 'string') {
    try {
      body = JSON.parse(req.body) as Partial<PlaceInfoRequest>;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    body = req.body as Partial<PlaceInfoRequest>;
  }

  const name = sanitizeString(body.name, 160);
  if (!name) {
    res.status(400).json({ error: 'Place name is required.' });
    return;
  }

  const category = sanitizeString(body.osmTagLabel || body.category, 60) || 'Place';
  const address = sanitizeString(body.address, 240);
  const lat =
    typeof body.lat === 'number' && Number.isFinite(body.lat) && body.lat >= -90 && body.lat <= 90
      ? body.lat
      : undefined;
  const lng =
    typeof body.lng === 'number' && Number.isFinite(body.lng) && body.lng >= -180 && body.lng <= 180
      ? body.lng
      : undefined;
  const osmType =
    body.osmType === 'node' || body.osmType === 'way' || body.osmType === 'relation'
      ? body.osmType
      : undefined;
  const osmId =
    typeof body.osmId === 'number' && Number.isInteger(body.osmId) && body.osmId > 0
      ? body.osmId
      : undefined;
  const lang: 'en' | 'hi' = body.lang === 'hi' ? 'hi' : 'en';

  const cacheKey = `${name.toLowerCase()}_${lat?.toFixed(3) ?? ''}_${lng?.toFixed(3) ?? ''}_${lang}`;
  const cached = infoCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    res.status(200).json({ ...cached.data, cached: true });
    return;
  }

  const osmExtra = await fetchOsmLookupAndAddress(osmType, osmId, lat, lng);
  const wiki = await fetchBestWikipediaContext(name, osmExtra, lang);
  const travelDistances = buildTravelDistances(lat, lng, lang);

  const openDataSummary = buildOpenDataOverviewAndHighlights(
    name,
    category,
    address || osmExtra?.displayName,
    osmExtra,
    wiki,
    travelDistances,
    lang
  );

  const sourcesMap = new Map<string, { title: string; url: string }>();
  if (osmType && osmId) {
    const osmUrl = `https://www.openstreetmap.org/${osmType}/${osmId}`;
    sourcesMap.set(osmUrl, { title: 'OpenStreetMap Record', url: osmUrl });
  }
  if (wiki) {
    sourcesMap.set(wiki.url, { title: `Wikipedia — ${wiki.title}`, url: wiki.url });
  }

  const responsePayload: PlaceInfoResponse = {
    overview: openDataSummary.overview,
    highlights: openDataSummary.highlights,
    officialWebsite: osmExtra?.website || sanitizeHttpUrl(body.existingWebsite),
    publicPhone: osmExtra?.phone || sanitizeString(body.existingPhone, 60),
    publicAddress: address || osmExtra?.displayName,
    timings: osmExtra?.openingHours,
    visitorTips: buildCategoryVisitorTip(
      category,
      osmExtra?.locality || osmExtra?.district,
      lang
    ),
    localitySummary: wiki ?? undefined,
    travelDistances,
    osmExtra: osmExtra
      ? {
          email: osmExtra.email,
          operator: osmExtra.operator,
          cuisine: osmExtra.cuisine,
          openingHours: osmExtra.openingHours,
          description: osmExtra.description,
          rooms: osmExtra.rooms,
          internetAccess: osmExtra.internetAccess,
          wheelchair: osmExtra.wheelchair,
          postcode: osmExtra.postcode,
          locality: osmExtra.locality,
          district: osmExtra.district,
          state: osmExtra.state,
        }
      : undefined,
    sources: Array.from(sourcesMap.values()),
    grounded: Boolean(wiki || osmExtra),
    webSearchStatus: 'ok',
  };

  setBoundedCache(cacheKey, responsePayload);
  res.status(200).json(responsePayload);
}
