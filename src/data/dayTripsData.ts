export type DayTripCategory = 'all' | 'temples' | 'heritage' | 'scenic';

export interface DayTripSpot {
  id: string;
  category: Exclude<DayTripCategory, 'all'>;
  nameEn: string;
  subtitleEn: string;
  distanceKm: number;
  driveTimeEn: string;
  timingsEn: string;
  bestTimeEn: string;
  summaryEn: string;
  highlightsEn: string[];
  lat: number;
  lng: number;
  imageKey: 'ranakpur' | 'kumbhalgarh' | 'devgiri' | 'kambeshwar' | 'parshuram' | 'narlai';
  imageAltEn: string;
}

export interface DayCircuitPlan {
  num: string;
  titleEn: string;
  durationEn: string;
  totalKm: string;
  stopsEn: string[];
  noteEn: string;
}

export const NEARBY_DAY_TRIPS: DayTripSpot[] = [
  {
    id: 'ranakpur-jain-temple',
    category: 'temples',
    nameEn: 'Ranakpur Jain Temple',
    subtitleEn: '15th-century marble marvel with 1,444 carved pillars',
    distanceKm: 58,
    driveTimeEn: '1 hr 25 min via Sadri',
    timingsEn: '12:00 PM – 5:00 PM (General visitors) · 6:00 AM – 11:30 AM (Jain darshan)',
    bestTimeEn: 'Late morning to afternoon',
    summaryEn:
      'Tucked inside a forested Aravalli valley, the Chaturmukha Adinath temple is celebrated across India for its 1,444 uniquely carved pale-marble pillars that shift from warm ivory to amber as sunlight moves across the courtyard.',
    highlightsEn: [
      'Modest dress required; leather items are left safely at the entry cloakroom',
      'Audio guides are available at the entrance in English and multiple international languages',
      'Pair easily with Surya Narayan Temple right across the valley road',
    ],
    lat: 25.1157,
    lng: 73.473,
    imageKey: 'ranakpur',
    imageAltEn: 'Intricately carved marble pillars inside Ranakpur Jain Temple courtyard',
  },
  {
    id: 'kumbhalgarh-fort',
    category: 'heritage',
    nameEn: 'Kumbhalgarh Fort (UNESCO)',
    subtitleEn: '36 km mountain ramparts across the Aravalli ridge',
    distanceKm: 92,
    driveTimeEn: '2 hr 20 min via Ranakpur ghat',
    timingsEn: '9:00 AM – 6:00 PM daily · Evening Light & Sound show around 6:45 PM',
    bestTimeEn: 'Afternoon till golden sunset',
    summaryEn:
      'Built by Rana Kumbha and birthplace of Maharana Pratap, Kumbhalgarh boasts the second-longest continuous stone wall in the world. Climb up to Badal Mahal for sweeping views across Mewar and Marwar.',
    highlightsEn: [
      'Expect 30–45 minutes of gentle uphill stone walking inside the citadel',
      'Combine Ranakpur (12 PM) + Kumbhalgarh (3:30 PM) in one classic full-day loop',
      'Carry water and comfortable walking shoes for the rampart steps',
    ],
    lat: 25.1478,
    lng: 73.5881,
    imageKey: 'kumbhalgarh',
    imageAltEn: 'Stone ramparts of Kumbhalgarh Fort winding along Aravalli ridges at sunset',
  },
  {
    id: 'devgiri-mata-temple',
    category: 'temples',
    nameEn: 'Devgiri Mata Hilltop Temple',
    subtitleEn: 'Sacred granite cave shrine amid Jawai leopard hills',
    distanceKm: 11,
    driveTimeEn: '20 min from Jawai Dam / Bera',
    timingsEn: '6:00 AM – 7:00 PM (best visited during daylight hours)',
    bestTimeEn: 'Sunrise or late afternoon',
    summaryEn:
      'Perched on a rounded granite outcrop near Bera, Devgiri Mata Temple symbolizes the deep spiritual harmony between local Rabari villagers and the leopards that frequently rest quietly on the surrounding boulders.',
    highlightsEn: [
      'Short climb up carved granite steps with panoramic countryside views',
      'Keep voices calm and respect the local temple customs and wildlife stillness',
      'Ideal to visit right after a morning Jawai safari before returning for breakfast',
    ],
    lat: 25.0672,
    lng: 73.1755,
    imageKey: 'devgiri',
    imageAltEn: 'Sunrise light over a hilltop stone shrine in the Jawai granite hills',
  },
  {
    id: 'kambeshwar-mahadev',
    category: 'temples',
    nameEn: 'Kambeshwar Mahadev Temple',
    subtitleEn: 'Forested Aravalli Shiva shrine & monsoon hill viewpoint',
    distanceKm: 48,
    driveTimeEn: '1 hr 15 min via Sumerpur – Bali',
    timingsEn: '6:00 AM – 7:00 PM daily',
    bestTimeEn: 'Monsoon (Jul–Sep) & Winter mornings',
    summaryEn:
      'Nestled along the forested slopes of Pali district, Kambeshwar Mahadev is cherished by locals for its peaceful mountain air, shaded temple steps, and seasonal hill streams that come alive after monsoon rains.',
    highlightsEn: [
      'Lush green canopy and cooler valley breeze from July through October',
      'Easy stopover when driving between Jawai, Falna, and Sadri',
      'Quiet local pilgrimage ambiance with minimal tourist crowds',
    ],
    lat: 25.1924,
    lng: 73.3212,
    imageKey: 'kambeshwar',
    imageAltEn: 'Emerald monsoon hills and forested valley around Pali Aravalli ridges',
  },
  {
    id: 'parshuram-mahadev',
    category: 'temples',
    nameEn: 'Parshuram Mahadev Cave Temple',
    subtitleEn: 'Ancient rock-cut cave shrine along the Pali–Rajsamand ridge',
    distanceKm: 76,
    driveTimeEn: '2 hr via Sadri – Desuri',
    timingsEn: '6:30 AM – 6:30 PM daily',
    bestTimeEn: 'Morning hours (7:00 AM – 11:00 AM)',
    summaryEn:
      'Believed in local lore to have been carved into the mountain rock by Sage Parshuram, this revered Shiva cave temple sits high inside an Aravalli gorge with over 500 scenic stone steps descending into the shrine.',
    highlightsEn: [
      'Allow 1.5–2 hours for the 500-step walk down and back up comfortably',
      'Panoramic gorge views make it a favorite monsoon and winter pilgrimage',
      'Can be linked with Ranakpur or Kumbhalgarh via the Sadri–Desuri hill road',
    ],
    lat: 25.2071,
    lng: 73.5974,
    imageKey: 'parshuram',
    imageAltEn: 'Natural rock cave formations along the granite and Aravalli hills of Pali',
  },
  {
    id: 'narlai-village-heritage',
    category: 'scenic',
    nameEn: 'Narlai Village & Elephant Hill',
    subtitleEn: 'Heritage Marwar stone lanes, stepwells & monolith views',
    distanceKm: 46,
    driveTimeEn: '1 hr 10 min via Falna – Sadri',
    timingsEn: 'Open all day · Best explored 8:00 AM – 11:00 AM or 4:00 PM – 6:30 PM',
    bestTimeEn: 'October to March',
    summaryEn:
      'Sitting quietly at the base of a giant granite monolith crowned by a white elephant statue, Narlai offers authentic Marwar village architecture, centuries-old Jain and Hindu temples, and serene rural lanes.',
    highlightsEn: [
      'Scenic countryside route connecting Jawai Bera directly toward Ranakpur',
      'Walkable heritage village lanes ideal for cultural and architectural photography',
      'Explore traditional stepwells (baoris) and local craft workshops',
    ],
    lat: 25.2498,
    lng: 73.5326,
    imageKey: 'narlai',
    imageAltEn: 'Traditional stone village lanes and rustic Marwar heritage architecture',
  },
];

export const ONE_DAY_CIRCUITS: DayCircuitPlan[] = [
  {
    num: '01.',
    titleEn: 'Classic Aravalli Heritage Loop (Full Day)',
    durationEn: '8:30 AM – 7:30 PM',
    totalKm: '~195 km round trip',
    stopsEn: ['Jawai / Bera', 'Narlai Village Tea Stop', 'Ranakpur Jain Temple (12 PM)', 'Kumbhalgarh Fort Sunset', 'Return to Jawai'],
    noteEn:
      'Ideal on Day 2 or Day 3 between safaris. Reach Ranakpur just as non-Jain entry opens at 12:00 PM, then continue up the forested ghat road to Kumbhalgarh.',
  },
  {
    num: '02.',
    titleEn: 'Sacred Hills & Dam Half-Day Trail',
    durationEn: '9:30 AM – 2:30 PM',
    totalKm: '~105 km round trip',
    stopsEn: ['Jawai Dam Embankment', 'Devgiri Mata Temple', 'Kambeshwar Mahadev Hills', 'Sumerpur Lunch & Return'],
    noteEn:
      'Fits effortlessly between your morning leopard safari and evening crocodile/sunset drive without rushing.',
  },
  {
    num: '03.',
    titleEn: 'Pilgrimage & Gorge Adventure Circuit',
    durationEn: '7:30 AM – 5:30 PM',
    totalKm: '~175 km round trip',
    stopsEn: ['Bera / Jawai Bandh', 'Parshuram Mahadev Cave (Morning)', 'Ranakpur Valley Lunch', 'Surya Narayan & Jain Temple', 'Return via Sadri'],
    noteEn:
      'Start early to climb Parshuram Mahadev steps in cool morning shade, then relax in the Ranakpur valley before driving back.',
  },
];
