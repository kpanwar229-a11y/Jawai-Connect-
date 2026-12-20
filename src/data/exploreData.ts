export type ExploreTabId =
  | 'planner'
  | 'itinerary'
  | 'budget'
  | 'coach'
  | 'photo-id'
  | 'calendar'
  | 'trains'
  | 'weather'
  | 'wildlife'
  | 'quiz'
  | 'routes';

export type WildlifeCategory = 'all' | 'mammals_reptiles' | 'migratory_birds' | 'resident_birds';

export interface WildlifeSpecies {
  id: string;
  nameEn: string;
  scientificName: string;
  category: Exclude<WildlifeCategory, 'all'>;
  bestSeasonEn: string;
  bestTimeEn: string;
  habitatEn: string;
  factEn: string;
  image?: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  optionsEn: string[];
  correctIndex: number;
  explanationEn: string;
}

export interface MatcherQuestion {
  id: string;
  questionEn: string;
  options: {
    labelEn: string;
    trait: 'wildlife' | 'scenic' | 'photo' | 'culture';
  }[];
}

export interface RoadTripStop {
  nameEn: string;
  kmFromStart: number;
  noteEn: string;
}

export interface RoadTripCorridor {
  id: string;
  originEn: string;
  distanceKm: number;
  driveTimeEn: string;
  highway: string;
  summaryEn: string;
  bestTipEn: string;
  stops: RoadTripStop[];
}

export const JAWAI_WILDLIFE_SPECIES: WildlifeSpecies[] = [
  {
    id: 'indian-leopard',
    nameEn: 'Indian Leopard',
    scientificName: 'Panthera pardus fusca',
    category: 'mammals_reptiles',
    bestSeasonEn: 'October – May (Year-round)',
    bestTimeEn: 'Dawn (6:00–8:30 AM) & Dusk (4:30–6:30 PM)',
    habitatEn: 'Ancient granite boulder caves & hilltops around Bera, Perwa, and Sena',
    factEn:
      'Jawai leopards are uniquely adapted to open granite hills and have lived alongside Rabari pastoral villages for generations.',
    image: '/gallery-images/leopard-golden-boulder.jpg',
  },
  {
    id: 'mugger-crocodile',
    nameEn: 'Indian Mugger Crocodile',
    scientificName: 'Crocodylus palustris',
    category: 'mammals_reptiles',
    bestSeasonEn: 'November – March (Basking Peak)',
    bestTimeEn: 'Mid-morning (8:30–11:30 AM)',
    habitatEn: 'Sunlit granite banks & rocky islands of Jawai Dam reservoir',
    factEn:
      'One of western Rajasthan’s healthiest freshwater crocodile populations thrives inside Jawai Reservoir.',
    image: '/gallery-images/mugger-crocodile-basking.jpg',
  },
  {
    id: 'demoiselle-crane',
    nameEn: 'Demoiselle Crane (Kurja)',
    scientificName: 'Grus virgo',
    category: 'migratory_birds',
    bestSeasonEn: 'November – February',
    bestTimeEn: 'Sunrise & late afternoon along shallow shorelines',
    habitatEn: 'Shallow reservoir inlets and open agricultural fields near Jawai Bandh',
    factEn:
      'Celebrated in Rajasthani folk songs as "Kurja", these elegant cranes migrate thousands of kilometers over the Himalayas to winter in Pali.',
    image: '/gallery-images/winter-demoiselle-cranes.jpg',
  },
  {
    id: 'greater-flamingo',
    nameEn: 'Greater Flamingo',
    scientificName: 'Phoenicopterus roseus',
    category: 'migratory_birds',
    bestSeasonEn: 'November – February',
    bestTimeEn: 'Early morning golden light',
    habitatEn: 'Quiet shallow wetland bays of Jawai Dam',
    factEn:
      'Their pale pink plumage reflects vividly on calm winter mornings when water levels recede along the dam edges.',
    image: '/gallery-images/flamingos-dawn-inlet.jpg',
  },
  {
    id: 'bar-headed-goose',
    nameEn: 'Bar-headed Goose',
    scientificName: 'Anser indicus',
    category: 'migratory_birds',
    bestSeasonEn: 'December – February',
    bestTimeEn: 'Morning (6:30–9:30 AM)',
    habitatEn: 'Open water edges and marshy flats around Jawai reservoir',
    factEn:
      'Known as one of the world’s highest-flying birds, crossing directly over Mount Everest’s altitude on their way to Rajasthan.',
  },
  {
    id: 'striped-hyena',
    nameEn: 'Striped Hyena',
    scientificName: 'Hyaena hyaena',
    category: 'mammals_reptiles',
    bestSeasonEn: 'October – April',
    bestTimeEn: 'Early dawn & twilight hours',
    habitatEn: 'Rocky scrub valleys and dry riverbeds around Bera and Bisalpur',
    factEn:
      'Shy and mostly nocturnal, striped hyenas play a vital cleanup role in the dry Aravalli ecosystem.',
  },
  {
    id: 'indian-grey-wolf',
    nameEn: 'Indian Grey Wolf',
    scientificName: 'Canis lupus pallipes',
    category: 'mammals_reptiles',
    bestSeasonEn: 'November – March',
    bestTimeEn: 'First light & late dusk',
    habitatEn: 'Open dry grasslands & thorny scrub beyond the granite hills',
    factEn:
      'Rarely spotted, the Indian grey wolf is among the oldest wolf lineages on Earth and inhabits arid Rajasthan plains.',
  },
  {
    id: 'indian-peafowl',
    nameEn: 'Indian Peafowl',
    scientificName: 'Pavo cristatus',
    category: 'resident_birds',
    bestSeasonEn: 'Year-round (Monsoon display peak)',
    bestTimeEn: 'Sunrise & late afternoon',
    habitatEn: 'Village stone walls, mustard farms, and acacia groves across Pali',
    factEn:
      'Abundant across every Jawai village—look for them roosting atop dry-stone walls at dawn.',
    image: '/gallery-images/peacock-stone-wall.jpg',
  },
  {
    id: 'nilgai',
    nameEn: 'Nilgai (Blue Bull)',
    scientificName: 'Boselaphus tragocamelus',
    category: 'mammals_reptiles',
    bestSeasonEn: 'Year-round',
    bestTimeEn: 'Morning & late afternoon',
    habitatEn: 'Scrubland fringes and rural pastures between Sumerpur and Bera',
    factEn:
      'Asia’s largest antelope; mature males develop a distinctive slate-blue coat and white throat patch.',
  },
  {
    id: 'ruddy-shelduck',
    nameEn: 'Ruddy Shelduck (Brahminy Duck)',
    scientificName: 'Tadorna ferruginea',
    category: 'migratory_birds',
    bestSeasonEn: 'November – March',
    bestTimeEn: 'Morning along reservoir islands',
    habitatEn: 'Sandy and rocky edges of Jawai Dam',
    factEn:
      'Recognizable by its bright orange-rust plumage and resonant honking call, almost always seen in devoted pairs.',
  },
  {
    id: 'indian-eagle-owl',
    nameEn: 'Indian Eagle-Owl',
    scientificName: 'Bubo bengalensis',
    category: 'resident_birds',
    bestSeasonEn: 'Year-round',
    bestTimeEn: 'Dusk & quiet daytime roosting ledges',
    habitatEn: 'Shaded crevices and rocky overhangs of Jawai granite hills',
    factEn:
      'With piercing orange eyes and feathered ear tufts, this powerful owl camouflages seamlessly against granite boulders.',
    image: '/gallery-images/ancient-granite-caves.jpg',
  },
  {
    id: 'sarus-crane',
    nameEn: 'Sarus Crane',
    scientificName: 'Antigone antigone',
    category: 'resident_birds',
    bestSeasonEn: 'August – February',
    bestTimeEn: 'Morning wetland margins',
    habitatEn: 'Marshy water-fringes and wet meadows near Jawai catchment',
    factEn:
      'The world’s tallest flying bird (up to 1.8 meters), revered across rural Rajasthan as a symbol of lifelong companionship.',
  },
];

export const JAWAI_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    questionEn: 'In which district of Rajasthan is Jawai Dam located?',
    optionsEn: ['Udaipur', 'Pali', 'Jodhpur', 'Sirohi'],
    correctIndex: 1,
    explanationEn:
      'Jawai Dam is located in Pali district (near Sumerpur town) and is western Rajasthan’s largest reservoir.',
  },
  {
    id: 'q2',
    questionEn: 'Which pastoral community is famous for peaceful coexistence with leopards in Jawai?',
    optionsEn: ['Rabari', 'Bishnoi', 'Garasia', 'Kalbelia'],
    correctIndex: 0,
    explanationEn:
      'The Rabari (Rebari) shepherds, recognizable by their crimson turbans, have shared the granite hills with leopards for generations.',
  },
  {
    id: 'q3',
    questionEn: 'What geological feature makes Jawai’s landscape look so unique compared to forest parks?',
    optionsEn: [
      'Sand dunes',
      'Ancient rounded granite boulder domes',
      'Dense bamboo rainforests',
      'Salt marshes',
    ],
    correctIndex: 1,
    explanationEn:
      'Millions of years of weathering carved smooth granite outcrops and caves where leopards rest openly in winter sun.',
  },
  {
    id: 'q4',
    questionEn: 'Which major express railway junction is the main rail hub ~20–30 km from Jawai?',
    optionsEn: ['Ajmer Junction', 'Falna Junction (FA)', 'Kota Junction', 'Bikaner Junction'],
    correctIndex: 1,
    explanationEn:
      'Falna (FA) has major express trains from Mumbai, Delhi, Ahmedabad, and Jaipur; Jawai Bandh (JWB) and Mori Bera (MOI) are smaller local stations.',
  },
  {
    id: 'q5',
    questionEn: 'When do winter migratory birds like Demoiselle Cranes (Kurja) & Flamingos visit Jawai Dam?',
    optionsEn: ['April – June', 'July – August', 'November – February', 'March – May'],
    correctIndex: 2,
    explanationEn:
      'November to February is peak birdwatching season at Jawai Dam, drawing over 100 resident and migratory bird species.',
  },
  {
    id: 'q6',
    questionEn: 'Besides leopards, which large reptile is commonly seen basking on Jawai Dam’s rocky shores?',
    optionsEn: ['Indian Mugger Crocodile', 'Gharial', 'Komodo Dragon', 'Sea Turtle'],
    correctIndex: 0,
    explanationEn:
      'Indian marsh mugger crocodiles thrive in the Jawai reservoir and love basking on sunlit boulders in winter.',
  },
  {
    id: 'q7',
    questionEn: 'Which famous marble Jain temple lies roughly 45–55 km from Jawai en route to Udaipur?',
    optionsEn: ['Dilwara Temple', 'Ranakpur Jain Temple', 'Palitana Temple', 'Sonagiri Temple'],
    correctIndex: 1,
    explanationEn:
      'Ranakpur Jain Temple (famous for its 1,444 carved marble pillars) makes an unforgettable stopover between Jawai and Udaipur.',
  },
  {
    id: 'q8',
    questionEn: 'Which village is widely regarded as the heart of Jawai’s granite leopard hills?',
    optionsEn: ['Bera', 'Pushkar', 'Mandawa', 'Osian'],
    correctIndex: 0,
    explanationEn:
      'Bera, along with neighboring Sena, Perwa, and Bisalpur, forms the iconic granite boulder belt near Jawai Dam.',
  },
  {
    id: 'q9',
    questionEn: 'Which two airports are closest to Jawai for domestic flyers?',
    optionsEn: [
      'Jaipur & Bikaner',
      'Udaipur (UDR) & Jodhpur (JDH)',
      'Jaisalmer & Kota',
      'Indore & Surat',
    ],
    correctIndex: 1,
    explanationEn:
      'Udaipur Airport (~145 km, ~2.5–3 hrs) and Jodhpur Airport (~165 km, ~3 hrs) are the two primary air gateways to Jawai.',
  },
  {
    id: 'q10',
    questionEn: 'Which season turns Jawai’s granite hills bright emerald green with dramatic clouds?',
    optionsEn: ['Peak Summer (May)', 'Monsoon (July – September)', 'Mid-Winter (January)', 'Late April'],
    correctIndex: 1,
    explanationEn:
      'July to September brings lush green Aravalli hills and a filling reservoir—a photographer’s dream for landscapes.',
  },
];

export const MATCHER_QUESTIONS: MatcherQuestion[] = [
  {
    id: 'm1',
    questionEn: 'What excites you most about visiting Jawai?',
    options: [
      {
        labelEn: 'Spotting wild leopards on dramatic granite ridges',
        trait: 'wildlife',
      },
      {
        labelEn: 'Peaceful dam sunrises, sunsets & family relaxation',
        trait: 'scenic',
      },
      {
        labelEn: 'Migratory birds, crocodiles & golden-hour photography',
        trait: 'photo',
      },
      {
        labelEn: 'Rabari village life, hilltop shrines & slow Marwar roads',
        trait: 'culture',
      },
    ],
  },
  {
    id: 'm2',
    questionEn: 'What time of day do you feel happiest on a trip?',
    options: [
      { labelEn: 'Crisp 6:00 AM dawn before the sun rises', trait: 'wildlife' },
      { labelEn: 'Warm morning tea overlooking calm waters', trait: 'scenic' },
      { labelEn: 'Soft golden light & starry night skies', trait: 'photo' },
      { labelEn: 'Unrushed afternoon walks & local conversations', trait: 'culture' },
    ],
  },
  {
    id: 'm3',
    questionEn: 'Who are you planning to travel with?',
    options: [
      { labelEn: 'Adventure friends / wildlife lovers', trait: 'wildlife' },
      { labelEn: 'Family with elders or kids', trait: 'scenic' },
      { labelEn: 'Solo / photography partner', trait: 'photo' },
      { labelEn: 'Couple looking for quiet rural charm', trait: 'culture' },
    ],
  },
  {
    id: 'm4',
    questionEn: 'Pick your dream Jawai photograph:',
    options: [
      { labelEn: 'Leopard silhouette perched on a rock dome', trait: 'wildlife' },
      { labelEn: 'Fiery sunset mirrored on Jawai Dam', trait: 'scenic' },
      { labelEn: 'Flock of cranes & flamingos at misty sunrise', trait: 'photo' },
      { labelEn: 'Crimson-turbaned shepherd walking past hills', trait: 'culture' },
    ],
  },
  {
    id: 'm5',
    questionEn: 'How long is your ideal Jawai getaway?',
    options: [
      { labelEn: '2–3 days with multiple morning & evening drives', trait: 'wildlife' },
      { labelEn: '1–2 relaxed days paired with Ranakpur or Udaipur', trait: 'scenic' },
      { labelEn: '3+ days for birds, boulders & night-sky shoots', trait: 'photo' },
      { labelEn: '2 slow days exploring villages, shrines & countryside', trait: 'culture' },
    ],
  },
];

export const JAWAI_ROAD_TRIPS: RoadTripCorridor[] = [
  {
    id: 'udaipur',
    originEn: 'Udaipur',
    distanceKm: 145,
    driveTimeEn: '2.5 – 3 hrs',
    highway: 'NH 27 → Gogunda → Ranakpur / Bali → Jawai',
    summaryEn:
      'The most scenic Aravalli hill drive into Jawai—winding forested ghats, ancient Ranakpur marble architecture, and descending granite valleys.',
    bestTipEn:
      'Leave Udaipur by 8:30 AM to visit Ranakpur Jain Temple (visitor entry opens at noon for non-Jain tourists) or stop at Kumbhalgarh en route.',
    stops: [
      {
        nameEn: 'Udaipur City / Airport (UDR)',
        kmFromStart: 0,
        noteEn: 'Start via NH 27 toward Gogunda or Sayra scenic route.',
      },
      {
        nameEn: 'Ranakpur Jain Temple',
        kmFromStart: 92,
        noteEn: '15th-century marble masterpiece with 1,444 uniquely carved pillars.',
      },
      {
        nameEn: 'Sadri & Bali Foothills',
        kmFromStart: 112,
        noteEn: 'Lush Aravalli valley transitioning into Marwar rural plains.',
      },
      {
        nameEn: 'Jawai Dam & Bera Hills',
        kmFromStart: 145,
        noteEn: 'Arrive in time for late-afternoon dam views and granite sunset.',
      },
    ],
  },
  {
    id: 'jodhpur',
    originEn: 'Jodhpur',
    distanceKm: 165,
    driveTimeEn: '2.5 – 3 hrs',
    highway: 'NH 62 (Jodhpur → Pali → Sumerpur → Jawai Bandh)',
    summaryEn:
      'Smooth, fast four-lane highway drive straight south through Pali district with easy fuel and highway dhaba stops.',
    bestTipEn:
      'Stop briefly at Om Banna Shrine near Pali (a famous local landmark on NH 62) and refuel in Sumerpur before heading into rural Bera.',
    stops: [
      {
        nameEn: 'Jodhpur City / Airport (JDH)',
        kmFromStart: 0,
        noteEn: 'Head south on NH 62 toward Pali.',
      },
      {
        nameEn: 'Om Banna Shrine (Chotila)',
        kmFromStart: 50,
        noteEn: 'Iconic roadside shrine along the Jodhpur–Pali highway.',
      },
      {
        nameEn: 'Pali & Sumerpur Town',
        kmFromStart: 155,
        noteEn: 'Main supply town on NH 62 with banks, fuel, and local eateries.',
      },
      {
        nameEn: 'Jawai Bandh & Bera',
        kmFromStart: 165,
        noteEn: 'Just 10–18 km off NH 62 into the tranquil granite basin.',
      },
    ],
  },
  {
    id: 'ahmedabad',
    originEn: 'Ahmedabad',
    distanceKm: 280,
    driveTimeEn: '4.5 – 5 hrs',
    highway: 'NH 48 → Palanpur → Abu Road → Sirohi → Sumerpur → Jawai',
    summaryEn:
      'Popular weekend road-trip corridor from Gujarat via Palanpur and Sirohi with wide expressways and Aravalli views.',
    bestTipEn:
      'Start early (6:00 AM) from Ahmedabad to beat highway toll traffic and reach Jawai before lunch.',
    stops: [
      {
        nameEn: 'Ahmedabad',
        kmFromStart: 0,
        noteEn: 'Take Mehsana–Palanpur highway north toward Rajasthan.',
      },
      {
        nameEn: 'Palanpur & Abu Road',
        kmFromStart: 190,
        noteEn: 'Great breakfast stop near the Gujarat–Rajasthan border.',
      },
      {
        nameEn: 'Sirohi & Sheoganj',
        kmFromStart: 268,
        noteEn: 'Cross the Jawai River bridge into Sumerpur.',
      },
      {
        nameEn: 'Jawai Dam & Bera',
        kmFromStart: 280,
        noteEn: 'Turn right toward Jawai Bandh & granite hill country.',
      },
    ],
  },
  {
    id: 'mount-abu',
    originEn: 'Mount Abu',
    distanceKm: 115,
    driveTimeEn: '2.5 hrs',
    highway: 'Abu Road → Sirohi → Sumerpur → Jawai Dam',
    summaryEn:
      'A short, effortless hill-to-lake transition combining Rajasthan’s only hill station with Jawai’s granite wilderness.',
    bestTipEn:
      'Descend from Mount Abu in daylight; the ghat road to Abu Road takes ~45 minutes before opening onto smooth NH 62.',
    stops: [
      {
        nameEn: 'Mount Abu',
        kmFromStart: 0,
        noteEn: 'Scenic 28 km ghat descent toward Abu Road.',
      },
      {
        nameEn: 'Sirohi',
        kmFromStart: 75,
        noteEn: 'Historic Marwar town en route on NH 62.',
      },
      {
        nameEn: 'Jawai Bandh & Bera',
        kmFromStart: 115,
        noteEn: 'Easy afternoon arrival for sunset reservoir views.',
      },
    ],
  },
  {
    id: 'jaipur',
    originEn: 'Jaipur',
    distanceKm: 390,
    driveTimeEn: '6 – 6.5 hrs',
    highway: 'NH 48 → Ajmer → Beawar → Pali → Sumerpur → Jawai',
    summaryEn:
      'Fast multi-lane Rajasthan corridor via Ajmer and Beawar—or take a direct overnight train from Jaipur to Falna (FA).',
    bestTipEn:
      'Express trains from Jaipur to Falna take ~5 hours and save driving fatigue; local cabs from Falna reach Jawai in 35 minutes.',
    stops: [
      {
        nameEn: 'Jaipur',
        kmFromStart: 0,
        noteEn: 'Join NH 48 toward Kishangarh and Ajmer.',
      },
      {
        nameEn: 'Ajmer & Beawar',
        kmFromStart: 185,
        noteEn: 'Midway refreshment stop before crossing into Pali district.',
      },
      {
        nameEn: 'Pali & Sumerpur',
        kmFromStart: 380,
        noteEn: 'Final town stretch along NH 62.',
      },
      {
        nameEn: 'Jawai Dam',
        kmFromStart: 390,
        noteEn: 'Arrive in the peaceful Jawai reservoir valley.',
      },
    ],
  },
  {
    id: 'falna-rail',
    originEn: 'Falna / Jawai Bandh Rail',
    distanceKm: 24,
    driveTimeEn: '25 – 40 mins',
    highway: 'Falna (FA) / Jawai Bandh (JWB) / Mori Bera (MOI) → Jawai',
    summaryEn:
      'The easiest car-free way to reach Jawai from Mumbai, Delhi, Ahmedabad, or Jaipur via Western Railway’s main broad-gauge line.',
    bestTipEn:
      'Falna Junction (FA) gets the most superfast express trains; Jawai Bandh (JWB) is just 4 km from the dam, and Mori Bera (MOI) sits right next to Bera.',
    stops: [
      {
        nameEn: 'Falna Junction (FA)',
        kmFromStart: 0,
        noteEn: 'Major express stop with local taxis available outside the station.',
      },
      {
        nameEn: 'Jawai Bandh Station (JWB)',
        kmFromStart: 19,
        noteEn: 'Closest local railway stop to Jawai Dam embankment (~4 km).',
      },
      {
        nameEn: 'Jawai Dam & Bera Villages',
        kmFromStart: 24,
        noteEn: 'Reach your stay or scenic dam overlook within minutes.',
      },
    ],
  },
];
