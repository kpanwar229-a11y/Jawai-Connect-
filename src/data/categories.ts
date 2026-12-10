import type { PlaceCategory } from '../types/osm';

export interface CategoryMeta {
  id: Exclude<PlaceCategory, 'all'>;
  label: string;
  shortLabel: string;
  description: string;
  osmTagsSummary: string;
  markerBg: string;
  markerBorder: string;
}

export const EXPLORE_CATEGORIES: CategoryMeta[] = [
  {
    id: 'hotels',
    label: 'Hotels & Stays',
    shortLabel: 'Hotels',
    description: 'Hotels, guest houses, motels, and chalets listed in OpenStreetMap.',
    osmTagsSummary: 'tourism=hotel, guest_house, motel, chalet',
    markerBg: '#1C3B2E',
    markerBorder: '#FDFCF9',
  },
  {
    id: 'resorts',
    label: 'Resorts',
    shortLabel: 'Resorts',
    description: 'Countryside resorts and lodges mapped around Jawai Dam and Bera.',
    osmTagsSummary: 'tourism=resort',
    markerBg: '#2F5233',
    markerBorder: '#FDFCF9',
  },
  {
    id: 'safari',
    label: 'Safari & Reserves',
    shortLabel: 'Safari',
    description: 'Publicly tagged nature reserves, guide offices, and safari-related places.',
    osmTagsSummary: 'leisure=nature_reserve, office=guide',
    markerBg: '#6B4E2E',
    markerBorder: '#FDFCF9',
  },
  {
    id: 'camping',
    label: 'Camping',
    shortLabel: 'Camping',
    description: 'Camp sites and wilderness tented stays recorded on OpenStreetMap.',
    osmTagsSummary: 'tourism=camp_site, wilderness_hut',
    markerBg: '#3D5A45',
    markerBorder: '#FDFCF9',
  },
  {
    id: 'restaurants',
    label: 'Restaurants',
    shortLabel: 'Restaurants',
    description: 'Local restaurants and highway dining spots mapped near Jawai.',
    osmTagsSummary: 'amenity=restaurant',
    markerBg: '#7A3E2D',
    markerBorder: '#FDFCF9',
  },
  {
    id: 'tourist_places',
    label: 'Tourist Places',
    shortLabel: 'Tourist Places',
    description: 'Dam viewpoints, granite hill landmarks, and public attractions.',
    osmTagsSummary: 'tourism=attraction, viewpoint',
    markerBg: '#2A4352',
    markerBorder: '#FDFCF9',
  },
];

export const CATEGORY_MAP: Record<Exclude<PlaceCategory, 'all'>, CategoryMeta> =
  EXPLORE_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<Exclude<PlaceCategory, 'all'>, CategoryMeta>
  );

export function getCategoryLabel(category: PlaceCategory): string {
  if (category === 'all') return 'All Places';
  return CATEGORY_MAP[category]?.shortLabel ?? category;
}
