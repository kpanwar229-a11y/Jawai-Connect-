export interface StayZoneProfile {
  id: 'bera' | 'perwa' | 'sena' | 'bisalpur' | 'jawai-bandh';
  nameEn: string;
  taglineEn: string;
  lat: number;
  lng: number;
  damDistanceKm: number;
  nearestStationEn: string;
  leopardProximityEn: string;
  damViewEn: string;
  roadAccessEn: string;
  crowdVibeEn: string;
  bestForEn: string;
}

export const JAWAI_STAY_ZONES: StayZoneProfile[] = [
  {
    id: 'bera',
    nameEn: 'Bera',
    taglineEn: 'Classic leopard hill heartland & safari hub',
    lat: 25.0258,
    lng: 73.1782,
    damDistanceKm: 12,
    nearestStationEn: 'Jawai Bandh (11 km) · Mori Bera (7 km)',
    leopardProximityEn: 'Very High — immediate granite hills & caves',
    damViewEn: '15–20 min drive to reservoir shore',
    roadAccessEn: 'Paved village link road; easy for sedans & SUVs',
    crowdVibeEn: 'Active safari belt with boutique camps & local guides',
    bestForEn: 'First-time visitors, wildlife photographers & boutique camps',
  },
  {
    id: 'perwa',
    nameEn: 'Perwa',
    taglineEn: 'Secluded granite monoliths & quiet hillside camps',
    lat: 25.0042,
    lng: 73.2265,
    damDistanceKm: 15,
    nearestStationEn: 'Falna Jn (24 km) · Mori Bera (10 km)',
    leopardProximityEn: 'Very High — dramatic perched boulder sightings',
    damViewEn: '20–25 min drive to dam embankment',
    roadAccessEn: 'Countryside tarmac + short unpaved camp tracks',
    crowdVibeEn: 'Quiet, low-density wilderness atmosphere',
    bestForEn: 'Serious wildlife photography, couples & peaceful retreats',
  },
  {
    id: 'sena',
    nameEn: 'Sena',
    taglineEn: 'Scenic Aravalli backdrop midway to Ranakpur',
    lat: 25.1065,
    lng: 73.2238,
    damDistanceKm: 9,
    nearestStationEn: 'Falna Jn (18 km) · Jawai Bandh (14 km)',
    leopardProximityEn: 'High — open hill ridges & Devgiri approach',
    damViewEn: '12–15 min to northern dam viewpoints',
    roadAccessEn: 'Good tarred rural roads connecting toward Falna & Ranakpur',
    crowdVibeEn: 'Balanced rural serenity with sweeping sunsets',
    bestForEn: 'Families combining Jawai safari with Ranakpur / Kumbhalgarh',
  },
  {
    id: 'bisalpur',
    nameEn: 'Bisalpur',
    taglineEn: 'Reservoir shoreline, birding marshes & rural charm',
    lat: 25.1341,
    lng: 73.1774,
    damDistanceKm: 11,
    nearestStationEn: 'Jawai Bandh (10 km) · Falna Jn (16 km)',
    leopardProximityEn: 'Moderate–High — 15–20 min drive to core hills',
    damViewEn: 'Very Close — excellent winter migratory bird shore',
    roadAccessEn: 'Easy paved access from Sumerpur–Falna corridor',
    crowdVibeEn: 'Calm village belt, fewer safari vehicles',
    bestForEn: 'Birdwatchers, slow travelers & quiet farmstay families',
  },
  {
    id: 'jawai-bandh',
    nameEn: 'Jawai Bandh & Sumerpur',
    taglineEn: 'Direct rail hub, highway access, ATMs & budget stays',
    lat: 25.1098,
    lng: 73.1282,
    damDistanceKm: 3,
    nearestStationEn: 'Jawai Bandh (1–3 km) · NH-62 Highway (7 km)',
    leopardProximityEn: 'Moderate — 15–20 min gypsy pick-up to Bera hills',
    damViewEn: 'Closest to main dam embankment & spillway gates',
    roadAccessEn: 'Direct 4-lane NH-62 highway & railway connectivity',
    crowdVibeEn: 'Town conveniences — fuel pumps, medical stores & dining',
    bestForEn: 'Budget travelers, train arrivals & 1-day road-trippers',
  },
];

export interface PassHighlightOption {
  id: string;
  en: string;
}

export const TRIP_PASS_HIGHLIGHTS: PassHighlightOption[] = [
  { id: 'leopard-drive', en: 'Dawn Leopard Safari' },
  { id: 'dam-crocs', en: 'Jawai Dam Crocodile Shore' },
  { id: 'devgiri', en: 'Devgiri Mata Hilltop Sunrise' },
  { id: 'rabari-tea', en: 'Rabari Village Heritage Trail' },
  { id: 'ranakpur', en: 'Ranakpur Marble Temple Loop' },
  { id: 'stargazing', en: 'Bera Granite Night Sky' },
];
