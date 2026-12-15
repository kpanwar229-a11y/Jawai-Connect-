export type PlaceCategory =
  | 'all'
  | 'hotels'
  | 'resorts'
  | 'safari'
  | 'camping'
  | 'restaurants'
  | 'tourist_places';

export type PlaceDataSource = 'osm' | 'google' | 'hybrid';

export interface OsmPlace {
  id: string;
  osmType: 'node' | 'way' | 'relation';
  osmId: number;
  name: string;
  isUnnamed: boolean;
  primaryCategory: Exclude<PlaceCategory, 'all'>;
  matchingCategories: Exclude<PlaceCategory, 'all'>[];
  osmTagLabel: string;
  rawOsmTag: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  openingHours?: string;
  weekdayHours?: string[];
  description?: string;
  editorialSummary?: string;
  operator?: string;
  cuisine?: string;
  internetAccess?: string;
  wheelchair?: string;
  osmUrl: string;
  isDemo?: boolean;
  source?: PlaceDataSource;
  googlePlaceId?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  googleTypes?: string[];
}

export interface GooglePlacePhotoItem {
  uri: string;
  authorName?: string;
  authorUri?: string;
}

export interface GooglePlaceReviewItem {
  authorName: string;
  authorUri?: string;
  rating?: number;
  relativeTime?: string;
  text: string;
}

export interface GooglePlaceRichDetails {
  placeId: string;
  displayName?: string;
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  primaryTypeDisplayName?: string;
  editorialSummary?: string;
  weekdayDescriptions?: string[];
  isOpenNow?: boolean;
  amenities: string[];
  photos: GooglePlacePhotoItem[];
  reviews: GooglePlaceReviewItem[];
}

export interface NominatimLocation {
  placeId: string;
  displayName: string;
  shortName: string;
  lat: number;
  lng: number;
  type: string;
  boundingBox?: [number, number, number, number];
}

export interface SearchArea {
  label: string;
  lat: number;
  lng: number;
  zoom: number;
  radiusMeters: number;
}

export interface VillageArea {
  slug: string;
  name: string;
  district: string;
  districtHi?: string;
  lat: number;
  lng: number;
  zoom: number;
  summary: string;
  summaryHi?: string;
  distanceFromDam: string;
  distanceFromDamHi?: string;
}

export interface GuidePageData {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords?: string[];
  eyebrow: string;
  readingTime: string;
  summary: string;
  heroImage?: string;
  heroCaption?: string;
  mapFocus: {
    label: string;
    lat: number;
    lng: number;
    zoom: number;
    category?: PlaceCategory;
  };
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  practicalNotes?: {
    label: string;
    value: string;
  }[];
  updatedAt?: string;
}

export interface ArticleData {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  topic: string;
  readingTime: string;
  publishedLabel: string;
  publishedAt: string;
  updatedAt?: string;
  keywords?: string[];
  relatedGuideSlug?: string;
  isWeeklyEdition?: boolean;
  excerpt: string;
  image?: string;
  imageCaption?: string;
  body: {
    heading?: string;
    paragraphs: string[];
  }[];
}
