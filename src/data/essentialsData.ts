export type PackingSeason = 'winter' | 'summer' | 'monsoon';

export interface EmergencyContactItem {
  labelEn: string;
  number: string;
  noteEn: string;
}

export interface UtilityHub {
  townEn: string;
  distanceEn: string;
  servicesEn: string;
  tipEn: string;
  lat: number;
  lng: number;
}

export interface PackingItem {
  id: string;
  textEn: string;
}

export interface CameraPresetRow {
  scenarioEn: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
  noteEn: string;
}

export const EMERGENCY_CONTACTS: EmergencyContactItem[] = [
  {
    labelEn: 'National All-in-One Emergency',
    number: '112',
    noteEn: 'Police, medical & fire dispatch across Rajasthan',
  },
  {
    labelEn: 'Ambulance / Medical Emergency',
    number: '108',
    noteEn: '24×7 Rajasthan emergency ambulance service',
  },
  {
    labelEn: 'Police Control Room',
    number: '100',
    noteEn: 'Nearest stations: Sumerpur, Nana & Bali (Pali district)',
  },
  {
    labelEn: 'National Highway Assistance',
    number: '1033',
    noteEn: 'Roadside breakdown & ambulance along NH-62 / NH-27',
  },
  {
    labelEn: 'Indian Railways Enquiry',
    number: '139',
    noteEn: 'Live status for Falna (FA), Jawai Bandh (JWB) & Mori Bera',
  },
  {
    labelEn: 'Women Safety Helpline',
    number: '1090',
    noteEn: '24×7 Rajasthan Police women safety support',
  },
  {
    labelEn: '24×7 International Tourist Helpline',
    number: '1363',
    noteEn: 'Ministry of Tourism multilingual 24×7 helpline (toll-free 1800-11-1363)',
  },
];

export const NEAREST_UTILITY_HUBS: UtilityHub[] = [
  {
    townEn: 'Sumerpur Town (Primary Hub)',
    distanceEn: '10–14 km from Jawai Dam',
    servicesEn: 'Multiple petrol & diesel pumps on NH-62, SBI/HDFC/ICICI/BoB ATMs, Government & private hospitals, 24×7 pharmacies, tyre & vehicle repair.',
    tipEn: 'Top up fuel and withdraw cash here before heading toward Bera or Sena camps.',
    lat: 25.1541,
    lng: 73.0811,
  },
  {
    townEn: 'Sheoganj (Twin Market Town)',
    distanceEn: '14–16 km from Jawai Dam',
    servicesEn: 'Banks & ATMs, clinics, medical shops, highway fuel stations, and general travel supplies right across the Jawai river bridge from Sumerpur.',
    tipEn: 'Convenient stop if arriving from Sirohi, Mount Abu, or Ahmedabad side.',
    lat: 25.1465,
    lng: 73.0637,
  },
  {
    townEn: 'Falna Junction Hub',
    distanceEn: '22–28 km from Bera / Jawai Dam',
    servicesEn: 'Major express railway station, station-road ATMs, private hospitals, fuel pumps, taxi stands, and grocery stores.',
    tipEn: 'Best arrival supply stop for train travelers heading directly to Bera or Perwa.',
    lat: 25.2367,
    lng: 73.2414,
  },
  {
    townEn: 'Bera & Jawai Bandh Villages',
    distanceEn: '0–10 km (Safari Core Belt)',
    servicesEn: 'Small village shops for drinking water, tea, and basic snacks. Very limited ATM availability; UPI works where Jio/Airtel 4G signal is steady.',
    tipEn: 'Carry ₹2,000–₹3,000 (~$25–$35 USD) in small INR notes for chai stops & tips; withdraw INR at Visa/Mastercard ATMs in Sumerpur or Udaipur/Jodhpur airports.',
    lat: 25.0528,
    lng: 73.1782,
  },
];

export const PACKING_CHECKLISTS: Record<PackingSeason, PackingItem[]> = {
  winter: [
    { id: 'w1', textEn: 'Warm windproof jacket + thermal layer (41–46°F / 5–8°C open-jeep mornings)' },
    { id: 'w2', textEn: 'Woollen cap, neck buff & light gloves for dawn drives' },
    { id: 'w3', textEn: 'Earthy neutral clothes (olive, khaki, beige, brown — avoid bright neon)' },
    { id: 'w4', textEn: 'Closed walking shoes with grip for granite steps & temples' },
    { id: 'w5', textEn: 'Polarized sunglasses, lip balm & SPF 50 sunscreen for bright afternoons' },
    { id: 'w6', textEn: 'Binoculars (8×42 or 10×42) for spotting distant leopards & cranes' },
    { id: 'w7', textEn: 'Power bank (10,000+ mAh) & offline map downloaded before arrival' },
    { id: 'w8', textEn: 'Passport & India e-Visa printout (for international travelers) or Gov ID + small INR cash' },
  ],
  summer: [
    { id: 's1', textEn: 'Breathable cotton/linen full-sleeve shirts in khaki or beige' },
    { id: 's2', textEn: 'Wide-brim safari hat & cotton scarf to shield from dry afternoon dust' },
    { id: 's3', textEn: 'Insulated 1L steel water bottle + ORS electrolyte sachets' },
    { id: 's4', textEn: 'High-SPF sunscreen & UV-protection sunglasses' },
    { id: 's5', textEn: 'Light cotton wrap for breezy late-evening jeep rides' },
    { id: 's6', textEn: 'Dust-proof zip pouch for camera lenses and smartphone' },
    { id: 's7', textEn: 'Passport / Government photo ID, travel insurance & personal prescriptions' },
  ],
  monsoon: [
    { id: 'm1', textEn: 'Compact rain poncho or breathable waterproof shell jacket' },
    { id: 'm2', textEn: 'Quick-dry trousers & anti-slip trekking/trail shoes (wet granite is slick)' },
    { id: 'm3', textEn: 'Waterproof rain cover & silica gel packets for camera gear' },
    { id: 'm4', textEn: 'Mosquito & insect repellent cream for dusk around reservoir banks' },
    { id: 'm5', textEn: 'Microfiber lens cloths (high humidity causes quick lens fogging)' },
    { id: 'm6', textEn: 'Spare pair of socks & dry zip-lock bag for phone/documents' },
  ],
};

export const CAMERA_SETTINGS_TABLE: CameraPresetRow[] = [
  {
    scenarioEn: 'Granite Ridge Leopard (Dawn / Dusk)',
    lens: '200–500mm / 100–400mm',
    aperture: 'f/5.6 – f/6.3',
    shutter: '1/1000s – 1/1600s',
    iso: 'Auto (800–3200)',
    noteEn: 'Use beanbag on jeep rail; switch to Animal Eye-AF & silent burst.',
  },
  {
    scenarioEn: 'Jawai Dam Flamingos & Migratory Cranes',
    lens: '300–600mm',
    aperture: 'f/6.3 – f/7.1',
    shutter: '1/2000s (in flight)',
    iso: 'Auto (400–1600)',
    noteEn: 'Underexpose by -0.3 EV to preserve crisp white feathers at sunrise.',
  },
  {
    scenarioEn: 'Granite Hills, Dam & Rabari Portraits',
    lens: '24–70mm / 35mm',
    aperture: 'f/4 – f/8',
    shutter: '1/250s – 1/500s',
    iso: '100 – 400',
    noteEn: 'Always ask polite permission before photographing local villagers.',
  },
  {
    scenarioEn: 'Jawai Starry Night & Granite Silhouette',
    lens: '14–24mm wide',
    aperture: 'f/1.8 – f/2.8',
    shutter: '15s – 20s',
    iso: '1600 – 3200',
    noteEn: 'Requires sturdy tripod on camp courtyard; best during New Moon weeks.',
  },
];

export const PHOTO_ETHICS_EN = [
  'Never use camera flash or bright LED spotlights on leopards, owls, or nocturnal wildlife.',
  'Request your jeep driver to switch off the engine once positioned—both for wildlife calm and vibration-free telephoto sharpness.',
  'Maintain respectful distance from females with cubs and never encourage drivers to drive off established rocky tracks.',
  'Ask warm permission before taking portraits of Rabari shepherds or temple priests; share the preview screen with them.',
];
