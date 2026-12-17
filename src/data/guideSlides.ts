import { JAWAI_GALLERY_PHOTOS } from './gallery';

export interface GuideSlideItem {
  id: string;
  src: string;
  titleEn: string;
  captionEn: string;
  locationEn: string;
}

const EXTRA_VISUALS: Record<string, GuideSlideItem> = {
  'ranakpur-jain-temple': {
    id: 'ranakpur-jain-temple',
    src: '/src/assets/images/ranakpur_jain_temple_1797050669563.jpg',
    titleEn: 'Ranakpur 15th-Century Marble Jain Temple',
    captionEn:
      'Carved white marble pillars in the Aravalli foothills (~45 km from Jawai) — a classic heritage stop between Udaipur and Bera.',
    locationEn: 'Ranakpur, Aravalli Valley',
  },
  'kumbhalgarh-fort-wall': {
    id: 'kumbhalgarh-fort-wall',
    src: '/src/assets/images/kumbhalgarh_fort_wall_1797050669638.jpg',
    titleEn: 'UNESCO Kumbhalgarh Fort Ramparts',
    captionEn:
      'The 36-km stone walls of Kumbhalgarh Fort wind along forested Aravalli ridges roughly two hours from Jawai.',
    locationEn: 'Kumbhalgarh, Rajasthan',
  },
  'jawai-wildlife-camera': {
    id: 'jawai-wildlife-camera',
    src: '/src/assets/images/jawai_wildlife_camera_1797050669852.jpg',
    titleEn: 'Telephoto Field Photography at Dawn',
    captionEn:
      'Open granite hills and golden sunrise light give wildlife photographers unobstructed views across Jawai.',
    locationEn: 'Bera – Perwa Safari Ridge',
  },
  'jawai-granite-hills': {
    id: 'jawai-granite-hills',
    src: '/src/assets/images/jawai_granite_hills_1796904786675.jpg',
    titleEn: 'Sunlit Granite Inselbergs of Pali',
    captionEn:
      'Towering rounded rock outcrops rise abruptly above scrubland pastures and rural Marwar pathways.',
    locationEn: 'Jawai Granite Hills, Pali',
  },
  'jawai-countryside-dusk': {
    id: 'jawai-countryside-dusk',
    src: '/src/assets/images/jawai_countryside_dusk_1796904786751.jpg',
    titleEn: 'Evening Glow Across Rural Jawai',
    captionEn:
      'Quiet countryside tracks turn warm amber at twilight as herders guide livestock back toward village settlements.',
    locationEn: 'Jawai Countryside Belt',
  },
  'jawai-dam-hero-alt': {
    id: 'jawai-dam-hero-alt',
    src: '/src/assets/images/jawai_dam_hero_1796904789304.jpg',
    titleEn: 'Panoramic Jawai Reservoir & Hills',
    captionEn:
      'Expansive freshwater basin framed by ancient granite hilltops across southern Pali district.',
    locationEn: 'Jawai Bandh Reservoir',
  },
};

const GALLERY_MAP = new Map<string, GuideSlideItem>(
  JAWAI_GALLERY_PHOTOS.map((p) => [
    p.id,
    {
      id: p.id,
      src: p.src,
      titleEn: p.titleEn,
      captionEn: p.captionEn,
      locationEn: p.locationEn,
    },
  ])
);

function pickSlides(ids: string[]): GuideSlideItem[] {
  const result: GuideSlideItem[] = [];
  for (const id of ids) {
    const item = GALLERY_MAP.get(id) ?? EXTRA_VISUALS[id];
    if (item) result.push(item);
  }
  return result;
}

const GUIDE_SLIDE_IDS_BY_SLUG: Record<string, string[]> = {
  'about-jawai': [
    'jawai-dam-golden-hero',
    'granite-hills-panorama',
    'rabari-shepherd-heritage',
    'ancient-granite-caves',
    'sunset-panorama-dam',
  ],
  'jawai-dam-travel-guide': [
    'jawai-dam-golden-hero',
    'dam-masonry-embankment',
    'jawai-dam-reflection',
    'mugger-crocodile-basking',
    'jawai-dam-morning-mist',
  ],
  'best-time-to-visit': [
    'winter-demoiselle-cranes',
    'monsoon-emerald-hills',
    'jawai-dam-morning-mist',
    'flamingos-dawn-inlet',
    'sunset-panorama-dam',
  ],
  'how-to-reach': [
    'ranakpur-aravalli-road',
    'marwar-countryside-dusk',
    'kulhad-chai-sunrise',
    'safari-track-boulders',
    'jawai-dam-reflection',
  ],
  'leopard-safari-guide': [
    'leopard-golden-boulder',
    'leopard-sunrise-ridge',
    'safari-track-boulders',
    'ancient-granite-caves',
    'granite-hills-panorama',
  ],
  'nearby-villages': [
    'village-stone-lanes',
    'rabari-shepherd-heritage',
    'hilltop-shrine-sunrise',
    'peacock-stone-wall',
    'marwar-countryside-dusk',
  ],
  'travel-safety-tips': [
    'safari-track-boulders',
    'wilderness-tents-dusk',
    'kulhad-chai-sunrise',
    'village-stone-lanes',
    'rabari-shepherd-heritage',
  ],
  'jawai-hotels-resorts-stay': [
    'wilderness-tents-dusk',
    'bonfire-courtyard-dusk',
    'milky-way-granite',
    'kulhad-chai-sunrise',
    'jawai-dam-reflection',
  ],
  'jawai-safari-camps': [
    'wilderness-tents-dusk',
    'bonfire-courtyard-dusk',
    'milky-way-granite',
    'leopard-golden-boulder',
    'granite-hills-panorama',
  ],
  'jawai-wildlife-guide': [
    'jawai-wildlife-camera',
    'leopard-golden-boulder',
    'flamingos-dawn-inlet',
    'mugger-crocodile-basking',
    'winter-demoiselle-cranes',
  ],
  'international-travelers-jawai': [
    'leopard-sunrise-ridge',
    'wilderness-tents-dusk',
    'rabari-shepherd-heritage',
    'ranakpur-aravalli-road',
    'bonfire-courtyard-dusk',
  ],
  'jawai-3-day-itinerary': [
    'safari-track-boulders',
    'jawai-dam-reflection',
    'flamingos-dawn-inlet',
    'bonfire-courtyard-dusk',
    'hilltop-shrine-sunrise',
  ],
  'rajasthan-10-day-itinerary-jawai': [
    'ranakpur-jain-temple',
    'kumbhalgarh-fort-wall',
    'leopard-golden-boulder',
    'wilderness-tents-dusk',
    'sunset-panorama-dam',
  ],
  'udaipur-to-jawai-jodhpur-circuit': [
    'ranakpur-aravalli-road',
    'ranakpur-jain-temple',
    'jawai-granite-hills',
    'jawai-dam-hero-alt',
    'marwar-countryside-dusk',
  ],
  'jaipur-ranthambore-jawai-wildlife-circuit': [
    'leopard-golden-boulder',
    'leopard-sunrise-ridge',
    'safari-track-boulders',
    'jawai-wildlife-camera',
    'ancient-granite-caves',
  ],
  'ranakpur-kumbhalgarh-jawai-heritage-route': [
    'ranakpur-jain-temple',
    'kumbhalgarh-fort-wall',
    'ranakpur-aravalli-road',
    'hilltop-shrine-sunrise',
    'jawai-dam-morning-mist',
  ],
  'jodhpur-jaisalmer-jawai-desert-safari': [
    'jawai-countryside-dusk',
    'jawai-granite-hills',
    'milky-way-granite',
    'bonfire-courtyard-dusk',
    'leopard-sunrise-ridge',
  ],
  'jawai-vs-ranthambore-bandhavgarh-kabini': [
    'leopard-golden-boulder',
    'ancient-granite-caves',
    'mugger-crocodile-basking',
    'winter-demoiselle-cranes',
    'safari-track-boulders',
  ],
  'india-2-week-itinerary-golden-triangle-jawai': [
    'kumbhalgarh-fort-wall',
    'ranakpur-jain-temple',
    'leopard-golden-boulder',
    'wilderness-tents-dusk',
    'sunset-panorama-dam',
  ],
  'solo-female-travel-rajasthan-jawai-safety': [
    'wilderness-tents-dusk',
    'rabari-shepherd-heritage',
    'village-stone-lanes',
    'kulhad-chai-sunrise',
    'jawai-dam-morning-mist',
  ],
  'luxury-safari-camps-india-jawai-alternatives': [
    'wilderness-tents-dusk',
    'bonfire-courtyard-dusk',
    'milky-way-granite',
    'leopard-sunrise-ridge',
    'jawai-dam-reflection',
  ],
};

const DEFAULT_GUIDE_SLIDES = [
  'jawai-dam-golden-hero',
  'leopard-golden-boulder',
  'granite-hills-panorama',
  'rabari-shepherd-heritage',
  'sunset-panorama-dam',
];

export function getGuideSlides(slug: string): GuideSlideItem[] {
  const ids = GUIDE_SLIDE_IDS_BY_SLUG[slug] ?? DEFAULT_GUIDE_SLIDES;
  return pickSlides(ids);
}
