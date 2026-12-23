export type GalleryCategory = 'all' | 'dam' | 'wildlife' | 'birds' | 'villages' | 'nights';

export interface GalleryPhoto {
  id: string;
  src: string;
  category: Exclude<GalleryCategory, 'all'>;
  titleEn: string;
  captionEn: string;
  locationEn: string;
  featured?: boolean;
}

export const GALLERY_CATEGORIES: {
  id: GalleryCategory;
  labelEn: string;
}[] = [
  { id: 'all', labelEn: 'All Photos' },
  { id: 'dam', labelEn: 'Jawai Dam' },
  { id: 'wildlife', labelEn: 'Leopards & Hills' },
  { id: 'birds', labelEn: 'Birds & Wildlife' },
  { id: 'villages', labelEn: 'Villages & Culture' },
  { id: 'nights', labelEn: 'Camps & Journeys' },
];

export const JAWAI_GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'mugger-crocodile-basking',
    src: '/gallery-images/mugger-crocodile-basking.jpg',
    category: 'birds',
    titleEn: 'Marsh Crocodile on Sunlit Granite',
    captionEn:
      'Jawai Dam is home to a healthy population of wild Indian mugger crocodiles often spotted basking calmly on rocky waterbanks.',
    locationEn: 'Jawai Dam Rocky Banks',
    featured: true,
  },
  {
    id: 'jawai-gypsy-international-safari',
    src: '/src/assets/images/jawai_gypsy_safari_1797982164264.jpg',
    category: 'wildlife',
    titleEn: 'Open-Top 4×4 Maruti Gypsy Leopard Safari',
    captionEn:
      'International wildlife travelers explore Jawai granite hills aboard open-top 4×4 Maruti Gypsies with binoculars and telephoto lenses.',
    locationEn: 'Bera Safari Track, Jawai',
    featured: true,
  },
  {
    id: 'rabari-chai-katori-goats',
    src: '/src/assets/images/rabari_chai_goats_1797982165715.jpg',
    category: 'villages',
    titleEn: 'Rabari Shepherd Morning Chai in the Fields',
    captionEn:
      'A traditional Rabari herdsman sips hot masala chai from a steel katori while tending goats beneath Jawai granite boulders.',
    locationEn: 'Sena – Bera Farmlands',
    featured: true,
  },
  {
    id: 'jawai-luxury-camp-demo',
    src: '/src/assets/images/jawai_luxury_hotel_1797982166460.jpg',
    category: 'nights',
    titleEn: 'Luxury Tented Camp Concept in the Hills',
    captionEn:
      'Architectural showcase of a boutique canvas safari suite with private plunge pool overlooking Aravalli granite domes at dusk.',
    locationEn: 'Luxury Camp Demo · Jawai Hills',
    featured: true,
  },
  {
    id: 'jawai-village-camel',
    src: '/src/assets/images/jawai_village_camel_1797982164751.jpg',
    category: 'villages',
    titleEn: 'Camel Along Rustic Village Stone Lanes',
    captionEn:
      'Traditional pastoral travel continues quietly along sunlit stone-walled village lanes framed by rocky Pali hills.',
    locationEn: 'Jawai Rural Village Belt',
    featured: true,
  },
  {
    id: 'jawai-aravalli-hills-sunrise',
    src: '/src/assets/images/jawai_aravalli_hills_1797982165876.jpg',
    category: 'dam',
    titleEn: 'Ancient Jawai & Aravalli Hills at Sunrise',
    captionEn:
      'Sweeping sunrise panorama over sculpted granite outcrops, rocky caves, and the gleaming curve of Jawai Dam in the Aravalli range.',
    locationEn: 'Aravalli Range · Jawai Valley',
    featured: true,
  },
  {
    id: 'leopard-chasing-hare',
    src: '/src/assets/images/leopard_chasing_hare_1797982168728.jpg',
    category: 'wildlife',
    titleEn: 'Wild Leopard Chasing a Hare Across the Scrub',
    captionEn:
      'Rare high-speed wildlife moment showing an agile Indian leopard pursuing a hare across golden morning grassland near Jawai boulders.',
    locationEn: 'Bera Wilderness Zone, Jawai',
    featured: true,
  },
  {
    id: 'leopard-golden-boulder',
    src: '/gallery-images/leopard-golden-boulder.jpg',
    category: 'wildlife',
    titleEn: 'Dawn Watch on Jawai Granite',
    captionEn:
      'Wild Indian leopards are famously comfortable resting atop sun-warmed granite domes across the Bera and Jawai hills.',
    locationEn: 'Bera Granite Hills, Jawai',
    featured: true,
  },
  {
    id: 'jawai-dam-reflection',
    src: '/gallery-images/jawai-dam-reflection.jpg',
    category: 'dam',
    titleEn: 'Mirror Waters of Jawai Reservoir',
    captionEn:
      'Early morning stillness turns the expansive Jawai Dam basin into a golden mirror framed by ancient Aravalli outcrops.',
    locationEn: 'Jawai Dam, Pali District',
    featured: true,
  },
  {
    id: 'safari-track-boulders',
    src: '/gallery-images/safari-track-boulders.jpg',
    category: 'wildlife',
    titleEn: 'Morning 4x4 Trail Through Boulder Country',
    captionEn:
      'Winding countryside tracks lead travelers past weathered rock formations, dry winter grass, and tranquil rural pastures.',
    locationEn: 'Jawai Leopard Country, Bera',
    featured: true,
  },
  {
    id: 'winter-demoiselle-cranes',
    src: '/gallery-images/winter-demoiselle-cranes.jpg',
    category: 'birds',
    titleEn: 'Winter Migratory Cranes at Sunrise',
    captionEn:
      'From November to February, shallow reservoir inlets welcome flocks of demoiselle cranes and bar-headed geese.',
    locationEn: 'Jawai Dam Shoreline',
    featured: true,
  },
  {
    id: 'rabari-shepherd-heritage',
    src: '/gallery-images/rabari-shepherd-heritage.jpg',
    category: 'villages',
    titleEn: 'Rabari Pastoral Heritage of Marwar',
    captionEn:
      'Crimson turbans and centuries-old pastoral harmony define everyday village life across Bera, Sena, and Perwa.',
    locationEn: 'Sena – Bera Village Belt',
    featured: true,
  },
  {
    id: 'sunset-panorama-dam',
    src: '/gallery-images/sunset-panorama-dam.jpg',
    category: 'dam',
    titleEn: 'Fiery Dusk Over Jawai Dam',
    captionEn:
      'Amber and violet evening skies paint the reservoir waters as silhouettes of granite ridges rise along the horizon.',
    locationEn: 'Jawai Reservoir Overlook',
    featured: true,
  },
  {
    id: 'leopard-sunrise-ridge',
    src: '/gallery-images/leopard-sunrise-ridge.jpg',
    category: 'wildlife',
    titleEn: 'Silhouette on the Aravalli Crest',
    captionEn:
      'High rocky ridges overlooking the Jawai valley serve as natural vantage points at first light and twilight.',
    locationEn: 'Perwa & Bera Ridges',
  },
  {
    id: 'jawai-dam-morning-mist',
    src: '/gallery-images/jawai-dam-morning-mist.jpg',
    category: 'dam',
    titleEn: 'Winter Mist Across the Lake',
    captionEn:
      'Crisp December mornings blanket the reservoir surface in gentle golden mist as the sun clears the eastern hills.',
    locationEn: 'Jawai Bandh Lake',
  },
  {
    id: 'monsoon-emerald-hills',
    src: '/gallery-images/monsoon-emerald-hills.jpg',
    category: 'dam',
    titleEn: 'Monsoon Greens & Full Reservoir',
    captionEn:
      'July to September transforms the dry granite hills into lush emerald slopes beneath rolling silver monsoon clouds.',
    locationEn: 'Jawai Catchment Hills',
  },
  {
    id: 'dam-masonry-embankment',
    src: '/gallery-images/dam-masonry-embankment.jpg',
    category: 'dam',
    titleEn: 'Historic Stone Dam Embankment',
    captionEn:
      'Built in the mid-20th century, the masonry dam wall offers sweeping panoramic views across western Rajasthan’s largest reservoir.',
    locationEn: 'Jawai Bandh Main Wall',
  },
  {
    id: 'flamingos-dawn-inlet',
    src: '/gallery-images/flamingos-dawn-inlet.jpg',
    category: 'birds',
    titleEn: 'Greater Flamingos in Golden Shallows',
    captionEn:
      'Winter waterbirds bring delicate pink reflections to the quiet bays around Jawai’s granite islands.',
    locationEn: 'Jawai Wetland Inlets',
  },
  {
    id: 'peacock-stone-wall',
    src: '/gallery-images/peacock-stone-wall.jpg',
    category: 'birds',
    titleEn: 'Peacock Calls at Village Dawn',
    captionEn:
      'Mornings across Pali district open with the echoing calls of peacocks perched along traditional dry-stone walls.',
    locationEn: 'Bisalpur & Sena Countryside',
  },
  {
    id: 'hilltop-shrine-sunrise',
    src: '/gallery-images/hilltop-shrine-sunrise.jpg',
    category: 'villages',
    titleEn: 'Hilltop Shrine Above the Granite Valley',
    captionEn:
      'Small whitewashed temples perched atop massive boulders reflect the deep spiritual bond between local villages and the hills.',
    locationEn: 'Jawai Foothill Shrines',
  },
  {
    id: 'village-stone-lanes',
    src: '/gallery-images/village-stone-lanes.jpg',
    category: 'villages',
    titleEn: 'Dry-Stone Lanes & Rural Farms',
    captionEn:
      'Hand-stacked stone walls line quiet country roads leading between mustard fields and towering rounded rock domes.',
    locationEn: 'Sena & Bijapur Villages',
  },
  {
    id: 'wilderness-tents-dusk',
    src: '/gallery-images/wilderness-tents-dusk.jpg',
    category: 'nights',
    titleEn: 'Lantern-Lit Camp Atmosphere at Dusk',
    captionEn:
      'Countryside tented camps around Jawai blend quietly into granite outcrops with warm lantern glow after sunset.',
    locationEn: 'Jawai Countryside Belt',
  },
  {
    id: 'milky-way-granite',
    src: '/gallery-images/milky-way-granite.jpg',
    category: 'nights',
    titleEn: 'Stargazing Under Clear Marwar Skies',
    captionEn:
      'Minimal urban light pollution makes rural Jawai a serene retreat for night-sky photography and stargazing.',
    locationEn: 'Bera & Perwa Night Sky',
  },
  {
    id: 'bonfire-courtyard-dusk',
    src: '/gallery-images/bonfire-courtyard-dusk.jpg',
    category: 'nights',
    titleEn: 'Winter Evenings by the Warm Hearth',
    captionEn:
      'Cool Rajasthan winter evenings invite quiet conversations beside warm stone courtyards facing the Aravalli silhouette.',
    locationEn: 'Jawai Hills Foothills',
  },
  {
    id: 'ancient-granite-caves',
    src: '/gallery-images/ancient-granite-caves.jpg',
    category: 'wildlife',
    titleEn: 'Ancient Weathered Granite Overhangs',
    captionEn:
      'Millions of years of erosion sculpted smooth boulders and natural rock caves that make Jawai geologically unique in India.',
    locationEn: 'Jawai Granite Formations',
  },
  {
    id: 'ranakpur-aravalli-road',
    src: '/gallery-images/ranakpur-aravalli-road.jpg',
    category: 'nights',
    titleEn: 'Scenic Drive Toward Ranakpur & Udaipur',
    captionEn:
      'Tree-lined foothill roads connect Jawai smoothly with Ranakpur Jain Temple, Kumbhalgarh, and Udaipur.',
    locationEn: 'Jawai – Ranakpur Road',
  },
  {
    id: 'kulhad-chai-sunrise',
    src: '/gallery-images/kulhad-chai-sunrise.jpg',
    category: 'nights',
    titleEn: 'Morning Kulhad Chai Overlooking the Hills',
    captionEn:
      'Nothing captures slow travel in Rajasthan quite like spiced clay-cup chai during a crisp morning pause near Jawai Dam.',
    locationEn: 'Jawai Sunrise Overlook',
  },
  {
    id: 'jawai-dam-golden-hero',
    src: '/gallery-images/jawai-dam-golden-hero.jpg',
    category: 'dam',
    titleEn: 'First Light Across the Jawai Basin',
    captionEn:
      'Expansive reservoir waters meet warm sunlit rock formations across the heart of Pali district.',
    locationEn: 'Jawai Dam, 25.09°N 73.15°E',
  },
  {
    id: 'granite-hills-panorama',
    src: '/gallery-images/granite-hills-panorama.jpg',
    category: 'wildlife',
    titleEn: 'Rolling Granite Ridges of Bera',
    captionEn:
      'Open scrubland and smooth rocky hills stretch toward the horizon where wildlife and villages coexist peacefully.',
    locationEn: 'Bera – Jawai Valley',
  },
  {
    id: 'marwar-countryside-dusk',
    src: '/gallery-images/marwar-countryside-dusk.jpg',
    category: 'villages',
    titleEn: 'Quiet Twilight in Rural Marwar',
    captionEn:
      'As dusk settles over Sumerpur and Jawai Bandh, soft golden hues wash across quiet village pathways.',
    locationEn: 'Jawai Bandh – Sumerpur',
  },
];
