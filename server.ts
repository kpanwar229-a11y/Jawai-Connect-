import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  SITE_NAME,
  buildAbsoluteUrl,
  getRouteSeoData,
  getSitemapEntries,
} from './src/data/seoRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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

const infoCache = new Map<string, { timestamp: number; data: PlaceInfoResponse }>();
const CACHE_TTL_MS = 30 * 60 * 1000;

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 40;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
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

async function fetchOsmLookupAndAddress(
  osmType?: string,
  osmId?: number,
  lat?: number,
  lng?: number
): Promise<OsmLookupResult | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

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
  const timeout = setTimeout(() => controller.abort(), 4500);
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

async function fetchWikipediaFromWikidata(
  wikidataId?: string,
  preferredLang: 'en' | 'hi' = 'en'
): Promise<{ title: string; extract: string; url: string } | null> {
  if (!wikidataId || !/^Q\d+$/i.test(wikidataId)) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(
      `https://www.wikidata.org/wiki/Special:EntityData/${encodeURIComponent(wikidataId.toUpperCase())}.json`,
      {
        headers: { Accept: 'application/json', 'User-Agent': 'JawaiConnect/1.0' },
        signal: controller.signal,
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      entities?: Record<
        string,
        { sitelinks?: { hiwiki?: { title?: string }; enwiki?: { title?: string } } }
      >;
    };
    const sitelinks = data.entities?.[wikidataId.toUpperCase()]?.sitelinks;
    if (preferredLang === 'hi' && sitelinks?.hiwiki?.title) {
      const hiResult = await fetchWikipediaByTitle('hi', sitelinks.hiwiki.title);
      if (hiResult) return hiResult;
    }
    const enTitle = sitelinks?.enwiki?.title;
    if (!enTitle) return null;
    return fetchWikipediaByTitle('en', enTitle);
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
  // 1. Direct OSM wikidata ID (supports preferred Hindi or English Wikipedia)
  if (osm?.wikidataId) {
    const fromWd = await fetchWikipediaFromWikidata(osm.wikidataId, preferredLang);
    if (fromWd) return { ...fromWd, scope: 'place' };
  }

  // 2. Direct OSM wikipedia tag
  if (osm?.wikipediaTag) {
    const parts = osm.wikipediaTag.split(':');
    const tagLang = parts.length > 1 ? parts[0] : 'en';
    const title = parts.length > 1 ? parts.slice(1).join(':') : parts[0];
    const direct = await fetchWikipediaByTitle(tagLang, title);
    if (direct) return { ...direct, scope: 'place' };
  }

  // 3. Wikipedia search for the exact place name
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const query = osm?.state ? `${name} ${osm.state}` : name;
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=3`,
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
    // Ignore wikipedia search failures
  } finally {
    clearTimeout(timeout);
  }

  // 4. Fallback to Wikipedia context of the village / town / locality
  const localityCandidate = osm?.locality || osm?.district;
  if (localityCandidate) {
    const locSummary = await fetchWikipediaByTitle('en', localityCandidate);
    if (locSummary) {
      return { ...locSummary, scope: 'locality' };
    }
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
  if (jawaiDamDist <= 120) {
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
      .map((a) => ({
        label: a.label,
        distanceKm: haversineKm(lat, lng, a.lat, a.lng),
      }))
      .filter((d) => d.distanceKm > 0.2)
      .slice(0, 5);
  }
  return undefined;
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
      if (osm?.website) {
        overview += ' इसकी आधिकारिक वेबसाइट ऊपर "वेबसाइट प्रीव्यू" टैब में सीधे देखी जा सकती है।';
      }
    }

    const highlights: string[] = [];
    highlights.push(`सूचीबद्ध श्रेणी: ${category}`);
    if (osm?.road) highlights.push(`पहुंच मार्ग: ${osm.road}`);
    if (osm?.locality || osm?.district) {
      highlights.push(
        `क्षेत्र: ${[osm.locality, osm.district, osm.state].filter(Boolean).join(', ')}`
      );
    }
    if (osm?.postcode) highlights.push(`पिन कोड (PIN): ${osm.postcode}`);
    if (osm?.operator) highlights.push(`संचालक: ${osm.operator}`);
    if (osm?.cuisine) highlights.push(`व्यंजन (OSM): ${osm.cuisine}`);
    if (osm?.rooms) highlights.push(`कमरे (OSM टैग): ${osm.rooms}`);
    if (osm?.openingHours) highlights.push(`खुलने का समय (OSM): ${osm.openingHours}`);
    if (osm?.internetAccess) highlights.push(`इंटरनेट सुविधा (OSM): ${osm.internetAccess}`);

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
      if (rail) parts.push(`${rail.distanceKm.toFixed(1)} km from ${rail.label}`);
      if (parts.length > 0) {
        overview += ` It sits ${parts.join(' and ')} (straight-line distance).`;
      }
    }
    if (osm?.website) {
      overview += ' An official website is linked directly in its OpenStreetMap entry and can be previewed using the Website tab above.';
    }
  }

  const highlights: string[] = [];
  highlights.push(`Listed Category: ${category}`);
  if (osm?.road) highlights.push(`Access Road: Situated along ${osm.road}`);
  if (osm?.locality || osm?.district) {
    highlights.push(
      `Location Belt: ${[osm.locality, osm.district, osm.state].filter(Boolean).join(', ')}`
    );
  }
  if (osm?.postcode) highlights.push(`Postal Code (PIN): ${osm.postcode}`);
  if (osm?.operator) highlights.push(`Operated by: ${osm.operator}`);
  if (osm?.cuisine) highlights.push(`Cuisine listed on OSM: ${osm.cuisine}`);
  if (osm?.rooms) highlights.push(`Rooms tag on OSM: ${osm.rooms}`);
  if (osm?.openingHours) highlights.push(`Opening Hours (OSM): ${osm.openingHours}`);
  if (osm?.internetAccess) highlights.push(`Internet access tag: ${osm.internetAccess}`);

  return { overview, highlights: highlights.slice(0, 6) };
}

function parseJsonPayload(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveSiteOrigin(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to request host
    }
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const rawHost = req.get('host') || `localhost:${PORT}`;
  const safeHost = rawHost.replace(/[^a-zA-Z0-9.:-]/g, '');
  return `${proto}://${safeHost}`;
}

function getGoogleVerificationToken(): string | undefined {
  const raw = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (!raw) return undefined;
  const contentMatch = raw.match(/content\s*=\s*["']([^"']+)["']/i);
  const candidate = (contentMatch ? contentMatch[1] : raw).trim();
  if (/^[a-zA-Z0-9._-]{8,128}$/.test(candidate)) {
    return candidate;
  }
  return undefined;
}

function buildSeoHeadHtml(pathname: string, origin: string, lang: 'en' | 'hi' = 'en'): string {
  const seo = getRouteSeoData(pathname, origin, lang);
  const canonicalUrl = buildAbsoluteUrl(origin, seo.canonicalPath);
  const imageUrl = buildAbsoluteUrl(origin, seo.ogImage);
  const primaryLocale = seo.lang === 'hi' ? 'hi_IN' : 'en_IN';
  const altLocale = seo.lang === 'hi' ? 'en_IN' : 'hi_IN';
  const safeJsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  const gscToken = getGoogleVerificationToken();

  const tags = [
    `<title>${escapeHtmlAttr(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`,
    ...(gscToken
      ? [`<meta name="google-site-verification" content="${escapeHtmlAttr(gscToken)}" />`]
      : []),
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${primaryLocale}" />`,
    `<meta property="og:locale:alternate" content="${altLocale}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(imageUrl)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(imageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
    `<script id="jawai-dynamic-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ];

  return tags.join('\n    ');
}

function injectSeoIntoHtml(
  html: string,
  pathname: string,
  origin: string,
  lang: 'en' | 'hi' = 'en'
): string {
  const seoHead = buildSeoHeadHtml(pathname, origin, lang);
  const updatedHtml = html.replace(
    /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
    `<!-- SEO_HEAD_START -->\n    ${seoHead}\n    <!-- SEO_HEAD_END -->`
  );
  if (lang === 'hi') {
    return updatedHtml.replace('<html lang="en">', '<html lang="hi">');
  }
  return updatedHtml;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  app.get('/robots.txt', (req, res) => {
    const origin = resolveSiteOrigin(req);
    const robotsTxt = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(robotsTxt);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveSiteOrigin(req);
    const today = new Date().toISOString().split('T')[0];
    const entries = getSitemapEntries();

    const urlBlocks = entries
      .map((entry) => {
        const loc = escapeXml(buildAbsoluteUrl(origin, entry.path));
        const imageBlock = entry.image
          ? `\n    <image:image>\n      <image:loc>${escapeXml(buildAbsoluteUrl(origin, entry.image.loc))}</image:loc>\n      <image:title>${escapeXml(entry.image.title)}</image:title>\n      <image:caption>${escapeXml(entry.image.caption)}</image:caption>\n    </image:image>`
          : '';
        return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>${imageBlock}\n  </url>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlBlocks}\n</urlset>\n`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  // Google Search Console HTML file verification
  app.get('/googlec91edd28dac1f558.html', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send('google-site-verification: googlec91edd28dac1f558.html');
  });

  app.get('/:filename(google[a-zA-Z0-9_-]+\\.html)', (req, res, next) => {
    const configured = process.env.GOOGLE_VERIFICATION_FILE?.trim();
    if (
      configured &&
      /^google[a-zA-Z0-9_-]{4,64}\.html$/.test(configured) &&
      req.params.filename === configured
    ) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(`google-site-verification: ${configured}`);
      return;
    }
    next();
  });

  app.post('/api/place-info', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many place info requests. Please wait a moment and try again.',
      });
      return;
    }

    const body = (req.body || {}) as Partial<PlaceInfoRequest>;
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
      typeof body.lng === 'number' &&
      Number.isFinite(body.lng) &&
      body.lng >= -180 &&
      body.lng <= 180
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
      res.json({ ...cached.data, cached: true });
      return;
    }

    // 1. Always gather real OpenStreetMap + Wikipedia + Geographic Distances first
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

    const baseResponse: PlaceInfoResponse = {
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
      webSearchStatus: 'unavailable',
    };

    // 2. Enrich with Gemini Google Search Grounding when available
    const ai = getGeminiClient();
    if (!ai) {
      infoCache.set(cacheKey, { timestamp: Date.now(), data: baseResponse });
      res.json(baseResponse);
      return;
    }

    const locationContext = [
      baseResponse.publicAddress ? `Address: ${baseResponse.publicAddress}` : null,
      lat !== undefined && lng !== undefined
        ? `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`
        : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const languageDirective =
      lang === 'hi'
        ? 'Write overview, highlights, timings, and visitorTips in natural, clear Hindi (Devanagari script). Keep URLs and phone numbers unchanged.'
        : 'Write overview, highlights, timings, and visitorTips in clear English.';

    const prompt = `Find verified, factual public travel information about this place in India:
Name: "${name}"
Category: "${category}"
${locationContext}

${languageDirective}

Return ONLY a valid JSON object with these exact keys (use null for unknown fields, never invent data):
{
  "overview": "2 to 4 concise factual sentences describing this specific place, what it offers (stay style, dining, safari/wildlife experience, or landmark significance), and its setting.",
  "highlights": ["Up to 5 short factual bullet points about this place"],
  "officialWebsite": "Direct official website URL starting with https:// if verified in search results, otherwise null",
  "publicPhone": "Publicly listed phone number if clearly verified in search results, otherwise null",
  "publicAddress": "Full public street/village address if found in search results, otherwise null",
  "timings": "Opening hours, safari timings, or check-in/check-out notes ONLY if publicly listed, otherwise null",
  "visitorTips": "1 to 2 practical tips for visiting this place"
}

STRICT RULES:
- Never fabricate room prices, tariffs, availability, fake star ratings, or invented reviews.
- Only include facts grounded in Google Search results.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a factual, non-commercial tourism research assistant for JAWAI CONNECT. Ground all facts in Google Search results. Never invent hotel prices, fake ratings, or unverified claims. Always return clean JSON.',
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = response.text ?? '';
      const parsed = parseJsonPayload(rawText);
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

      for (const chunk of rawChunks) {
        const uri = sanitizeHttpUrl(chunk?.web?.uri);
        if (!uri) continue;
        const title =
          sanitizeString(chunk?.web?.title, 100) ||
          new URL(uri).hostname.replace(/^www\./, '');
        if (!sourcesMap.has(uri)) {
          sourcesMap.set(uri, { title, url: uri });
        }
      }

      const highlightsRaw = Array.isArray(parsed?.highlights) ? parsed.highlights : [];
      const groundedHighlights = highlightsRaw
        .map((item) => sanitizeString(item, 180))
        .filter((item): item is string => Boolean(item))
        .slice(0, 5);

      const enriched: PlaceInfoResponse = {
        ...baseResponse,
        overview: sanitizeString(parsed?.overview, 900) || baseResponse.overview,
        highlights:
          groundedHighlights.length > 0 ? groundedHighlights : baseResponse.highlights,
        officialWebsite:
          sanitizeHttpUrl(parsed?.officialWebsite) || baseResponse.officialWebsite,
        publicPhone: sanitizeString(parsed?.publicPhone, 60) || baseResponse.publicPhone,
        publicAddress: sanitizeString(parsed?.publicAddress, 240) || baseResponse.publicAddress,
        timings: sanitizeString(parsed?.timings, 180) || baseResponse.timings,
        visitorTips: sanitizeString(parsed?.visitorTips, 350) || baseResponse.visitorTips,
        sources: Array.from(sourcesMap.values()).slice(0, 8),
        grounded: true,
        webSearchStatus: 'ok',
      };

      infoCache.set(cacheKey, { timestamp: Date.now(), data: enriched });
      res.json(enriched);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
      const gracefulResult: PlaceInfoResponse = {
        ...baseResponse,
        webSearchStatus: isQuota ? 'quota_exceeded' : 'unavailable',
      };
      // Cache open-data fallback briefly (5 minutes) so user still gets fast responses
      infoCache.set(cacheKey, {
        timestamp: Date.now() - (CACHE_TTL_MS - 5 * 60 * 1000),
        data: gracefulResult,
      });
      res.json(gracefulResult);
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    const indexFile = path.join(distDir, 'index.html');
    const cachedProdTemplate = fs.existsSync(indexFile)
      ? fs.readFileSync(indexFile, 'utf-8')
      : null;

    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      if (!cachedProdTemplate) {
        res.status(404).send('Build output not found.');
        return;
      }
      const origin = resolveSiteOrigin(req);
      const langParam = req.query.lang === 'hi' ? 'hi' : 'en';
      const rendered = injectSeoIntoHtml(cachedProdTemplate, req.path, origin, langParam);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(rendered);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      // Skip non-HTML asset paths that slipped past Vite middleware
      if (/\.[a-zA-Z0-9]{2,6}$/.test(req.path)) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawTemplate = fs.readFileSync(indexPath, 'utf-8');
        const origin = resolveSiteOrigin(req);
        const langParam = req.query.lang === 'hi' ? 'hi' : 'en';
        const withSeo = injectSeoIntoHtml(rawTemplate, req.path, origin, langParam);
        const transformed = await vite.transformIndexHtml(req.originalUrl, withSeo);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JAWAI CONNECT server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start JAWAI CONNECT server:', err);
  process.exit(1);
});
