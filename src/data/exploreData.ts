export type ExploreTabId =
  | 'planner'
  | 'budget'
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
  nameHi: string;
  scientificName: string;
  category: Exclude<WildlifeCategory, 'all'>;
  bestSeasonEn: string;
  bestSeasonHi: string;
  bestTimeEn: string;
  bestTimeHi: string;
  habitatEn: string;
  habitatHi: string;
  factEn: string;
  factHi: string;
  image?: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionHi: string;
  optionsEn: string[];
  optionsHi: string[];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
}

export interface MatcherQuestion {
  id: string;
  questionEn: string;
  questionHi: string;
  options: {
    labelEn: string;
    labelHi: string;
    trait: 'wildlife' | 'scenic' | 'photo' | 'culture';
  }[];
}

export interface RoadTripStop {
  nameEn: string;
  nameHi: string;
  kmFromStart: number;
  noteEn: string;
  noteHi: string;
}

export interface RoadTripCorridor {
  id: string;
  originEn: string;
  originHi: string;
  distanceKm: number;
  driveTimeEn: string;
  driveTimeHi: string;
  highway: string;
  summaryEn: string;
  summaryHi: string;
  bestTipEn: string;
  bestTipHi: string;
  stops: RoadTripStop[];
}

export const JAWAI_WILDLIFE_SPECIES: WildlifeSpecies[] = [
  {
    id: 'indian-leopard',
    nameEn: 'Indian Leopard',
    nameHi: 'भारतीय तेंदुआ (लेपर्ड)',
    scientificName: 'Panthera pardus fusca',
    category: 'mammals_reptiles',
    bestSeasonEn: 'October – May (Year-round)',
    bestSeasonHi: 'अक्टूबर – मई (वर्ष भर)',
    bestTimeEn: 'Dawn (6:00–8:30 AM) & Dusk (4:30–6:30 PM)',
    bestTimeHi: 'सुबह (6:00–8:30) और शाम (4:30–6:30)',
    habitatEn: 'Ancient granite boulder caves & hilltops around Bera, Perwa, and Sena',
    habitatHi: 'बेरा, परवा और सेना की ग्रेनाइट गुफाएं व पहाड़ियां',
    factEn:
      'Jawai leopards are uniquely adapted to open granite hills and have lived alongside Rabari pastoral villages for generations.',
    factHi:
      'जवाई के लेपर्ड खुली ग्रेनाइट पहाड़ियों में रहते हैं और पीढ़ियों से रबारी गांवों के साथ शांतिपूर्ण सह-अस्तित्व के लिए प्रसिद्ध हैं।',
    image: '/gallery-images/leopard-golden-boulder.jpg',
  },
  {
    id: 'mugger-crocodile',
    nameEn: 'Indian Mugger Crocodile',
    nameHi: 'भारतीय मगरमच्छ (मगर)',
    scientificName: 'Crocodylus palustris',
    category: 'mammals_reptiles',
    bestSeasonEn: 'November – March (Basking Peak)',
    bestSeasonHi: 'नवंबर – मार्च (धूप सेंकने का समय)',
    bestTimeEn: 'Mid-morning (8:30–11:30 AM)',
    bestTimeHi: 'सुबह 8:30 से 11:30 बजे तक',
    habitatEn: 'Sunlit granite banks & rocky islands of Jawai Dam reservoir',
    habitatHi: 'जवाई बांध के धूप वाले चट्टानी किनारे और टापू',
    factEn:
      'One of western Rajasthan’s healthiest freshwater crocodile populations thrives inside Jawai Reservoir.',
    factHi:
      'पश्चिमी राजस्थान की सबसे बड़ी मीठे पानी के मगरमच्छों की आबादी में से एक जवाई जलाशय में पाई जाती है।',
    image: '/gallery-images/mugger-crocodile-basking.jpg',
  },
  {
    id: 'demoiselle-crane',
    nameEn: 'Demoiselle Crane (Kurja)',
    nameHi: 'कुरजां (डेमोइसेल क्रेन)',
    scientificName: 'Grus virgo',
    category: 'migratory_birds',
    bestSeasonEn: 'November – February',
    bestSeasonHi: 'नवंबर – फरवरी',
    bestTimeEn: 'Sunrise & late afternoon along shallow shorelines',
    bestTimeHi: 'सूर्योदय और दोपहर बाद उथले किनारों पर',
    habitatEn: 'Shallow reservoir inlets and open agricultural fields near Jawai Bandh',
    habitatHi: 'जवाई बांध के उथले किनारे और आसपास के खुले खेत',
    factEn:
      'Celebrated in Rajasthani folk songs as "Kurja", these elegant cranes migrate thousands of kilometers over the Himalayas to winter in Pali.',
    factHi:
      'राजस्थानी लोकगीतों में प्रसिद्ध "कुरजां" पक्षी हजारों किलोमीटर दूर से हिमालय पार कर सर्दियों में जवाई आते हैं।',
    image: '/gallery-images/winter-demoiselle-cranes.jpg',
  },
  {
    id: 'greater-flamingo',
    nameEn: 'Greater Flamingo',
    nameHi: 'राजहंस (ग्रेटर फ्लेमिंगो)',
    scientificName: 'Phoenicopterus roseus',
    category: 'migratory_birds',
    bestSeasonEn: 'November – February',
    bestSeasonHi: 'नवंबर – फरवरी',
    bestTimeEn: 'Early morning golden light',
    bestTimeHi: 'सुबह की सुनहरी धूप में',
    habitatEn: 'Quiet shallow wetland bays of Jawai Dam',
    habitatHi: 'जवाई बांध के शांत उथले जल क्षेत्र',
    factEn:
      'Their pale pink plumage reflects vividly on calm winter mornings when water levels recede along the dam edges.',
    factHi:
      'सर्दियों की शांत सुबह में जब जलाशय का किनारा उथला होता है, तब इनके गुलाबी रंग की छवि पानी पर बेहद सुंदर दिखती है।',
    image: '/gallery-images/flamingos-dawn-inlet.jpg',
  },
  {
    id: 'bar-headed-goose',
    nameEn: 'Bar-headed Goose',
    nameHi: 'सवन / बार-हेडेड गूज़',
    scientificName: 'Anser indicus',
    category: 'migratory_birds',
    bestSeasonEn: 'December – February',
    bestSeasonHi: 'दिसंबर – फरवरी',
    bestTimeEn: 'Morning (6:30–9:30 AM)',
    bestTimeHi: 'सुबह 6:30 से 9:30 बजे तक',
    habitatEn: 'Open water edges and marshy flats around Jawai reservoir',
    habitatHi: 'जवाई जलाशय के खुले किनारे और दलदली मैदान',
    factEn:
      'Known as one of the world’s highest-flying birds, crossing directly over Mount Everest’s altitude on their way to Rajasthan.',
    factHi:
      'ये दुनिया के सबसे ऊंचे उड़ने वाले पक्षियों में गिने जाते हैं, जो एवरेस्ट जितनी ऊंचाई पार करके राजस्थान पहुंचते हैं।',
  },
  {
    id: 'striped-hyena',
    nameEn: 'Striped Hyena',
    nameHi: 'धारीदार लकड़बग्घा (हाइना)',
    scientificName: 'Hyaena hyaena',
    category: 'mammals_reptiles',
    bestSeasonEn: 'October – April',
    bestSeasonHi: 'अक्टूबर – अप्रैल',
    bestTimeEn: 'Early dawn & twilight hours',
    bestTimeHi: 'तड़के सुबह और गोधूलि बेला में',
    habitatEn: 'Rocky scrub valleys and dry riverbeds around Bera and Bisalpur',
    habitatHi: 'बेरा और बिसलपुर के पास पथरीली घाटियां और सूखे नाले',
    factEn:
      'Shy and mostly nocturnal, striped hyenas play a vital cleanup role in the dry Aravalli ecosystem.',
    factHi:
      'शर्मीले स्वभाव का यह रात्रिचर जीव अरावली के पारिस्थितिकी तंत्र को स्वच्छ रखने में अहम भूमिका निभाता है।',
  },
  {
    id: 'indian-grey-wolf',
    nameEn: 'Indian Grey Wolf',
    nameHi: 'भारतीय भेड़िया',
    scientificName: 'Canis lupus pallipes',
    category: 'mammals_reptiles',
    bestSeasonEn: 'November – March',
    bestSeasonHi: 'नवंबर – मार्च',
    bestTimeEn: 'First light & late dusk',
    bestTimeHi: 'सुबह की पहली किरण और शाम ढलते समय',
    habitatEn: 'Open dry grasslands & thorny scrub beyond the granite hills',
    habitatHi: 'पहाड़ियों से सटे खुले घास के मैदान और कांटेदार झाड़ियां',
    factEn:
      'Rarely spotted, the Indian grey wolf is among the oldest wolf lineages on Earth and inhabits arid Rajasthan plains.',
    factHi:
      'दुर्लभ रूप से दिखाई देने वाला भारतीय भेड़िया राजस्थान के शुष्क मैदानों का प्राचीन वन्यजीव है।',
  },
  {
    id: 'indian-peafowl',
    nameEn: 'Indian Peafowl',
    nameHi: 'भारतीय मोर',
    scientificName: 'Pavo cristatus',
    category: 'resident_birds',
    bestSeasonEn: 'Year-round (Monsoon display peak)',
    bestSeasonHi: 'साल भर (मानसून में नृत्य विशेष)',
    bestTimeEn: 'Sunrise & late afternoon',
    bestTimeHi: 'सूर्योदय और दोपहर बाद',
    habitatEn: 'Village stone walls, mustard farms, and acacia groves across Pali',
    habitatHi: 'गांवों की पत्थर की दीवारें, खेत और बबूल के पेड़',
    factEn:
      'Abundant across every Jawai village—look for them roosting atop dry-stone walls at dawn.',
    factHi:
      'जवाई के हर गांव में सुबह-सुबह पत्थर की दीवारों और पेड़ों पर मोरों की आवाज़ और दृश्य देखने को मिलते हैं।',
    image: '/gallery-images/peacock-stone-wall.jpg',
  },
  {
    id: 'nilgai',
    nameEn: 'Nilgai (Blue Bull)',
    nameHi: 'नीलगाय (रोज़ड़ा)',
    scientificName: 'Boselaphus tragocamelus',
    category: 'mammals_reptiles',
    bestSeasonEn: 'Year-round',
    bestSeasonHi: 'साल भर',
    bestTimeEn: 'Morning & late afternoon',
    bestTimeHi: 'सुबह और शाम',
    habitatEn: 'Scrubland fringes and rural pastures between Sumerpur and Bera',
    habitatHi: 'सुमेरपुर और बेरा के बीच खुले चरागाह और झाड़ियां',
    factEn:
      'Asia’s largest antelope; mature males develop a distinctive slate-blue coat and white throat patch.',
    factHi:
      'एशिया का सबसे बड़ा मृग (एंटेलोप), जो जवाई के खुले मैदानों में आसानी से दिखाई देता है।',
  },
  {
    id: 'ruddy-shelduck',
    nameEn: 'Ruddy Shelduck (Brahminy Duck)',
    nameHi: 'चक्रवाक / सुर्खाब (ब्राह्मणी डक)',
    scientificName: 'Tadorna ferruginea',
    category: 'migratory_birds',
    bestSeasonEn: 'November – March',
    bestSeasonHi: 'नवंबर – मार्च',
    bestTimeEn: 'Morning along reservoir islands',
    bestTimeHi: 'सुबह जलाशय के टापुओं के पास',
    habitatEn: 'Sandy and rocky edges of Jawai Dam',
    habitatHi: 'जवाई बांध के रेतीले और पथरीले तट',
    factEn:
      'Recognizable by its bright orange-rust plumage and resonant honking call, almost always seen in devoted pairs.',
    factHi:
      'चमकीले नारंगी-सुनहरे रंग का यह प्रवासी पक्षी अक्सर जोड़े में जवाई बांध के किनारों पर नजर आता है।',
  },
  {
    id: 'indian-eagle-owl',
    nameEn: 'Indian Eagle-Owl',
    nameHi: 'भारतीय रॉक ईगल-उल्लू (घुग्घू)',
    scientificName: 'Bubo bengalensis',
    category: 'resident_birds',
    bestSeasonEn: 'Year-round',
    bestSeasonHi: 'साल भर',
    bestTimeEn: 'Dusk & quiet daytime roosting ledges',
    bestTimeHi: 'शाम के समय और चट्टानी दरारों में',
    habitatEn: 'Shaded crevices and rocky overhangs of Jawai granite hills',
    habitatHi: 'जवाई की ग्रेनाइट चट्टानों की छायादार दरारें',
    factEn:
      'With piercing orange eyes and feathered ear tufts, this powerful owl camouflages seamlessly against granite boulders.',
    factHi:
      'नारंगी आंखों वाला यह शानदार उल्लू ग्रेनाइट की चट्टानों के रंग में पूरी तरह घुल-मिल जाता है।',
    image: '/gallery-images/ancient-granite-caves.jpg',
  },
  {
    id: 'sarus-crane',
    nameEn: 'Sarus Crane',
    nameHi: 'सारस क्रेन',
    scientificName: 'Antigone antigone',
    category: 'resident_birds',
    bestSeasonEn: 'August – February',
    bestSeasonHi: 'अगस्त – फरवरी',
    bestTimeEn: 'Morning wetland margins',
    bestTimeHi: 'सुबह झील और खेतों के पास',
    habitatEn: 'Marshy water-fringes and wet meadows near Jawai catchment',
    habitatHi: 'जवाई जलग्रहण के नम मैदान और जलाशय किनारे',
    factEn:
      'The world’s tallest flying bird (up to 1.8 meters), revered across rural Rajasthan as a symbol of lifelong companionship.',
    factHi:
      'दुनिया का सबसे ऊंचा उड़ने वाला पक्षी (लगभग 6 फीट), जिसे राजस्थान में आजीवन साथ निभाने का प्रतीक माना जाता है।',
  },
];

export const JAWAI_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    questionEn: 'In which district of Rajasthan is Jawai Dam located?',
    questionHi: 'जवाई बांध राजस्थान के किस ज़िले में स्थित है?',
    optionsEn: ['Udaipur', 'Pali', 'Jodhpur', 'Sirohi'],
    optionsHi: ['उदयपुर', 'पाली', 'जोधपुर', 'सिरोही'],
    correctIndex: 1,
    explanationEn:
      'Jawai Dam is located in Pali district (near Sumerpur town) and is western Rajasthan’s largest reservoir.',
    explanationHi:
      'जवाई बांध पाली ज़िले में (सुमेरपुर के पास) स्थित है और यह पश्चिमी राजस्थान का सबसे बड़ा बांध है।',
  },
  {
    id: 'q2',
    questionEn: 'Which pastoral community is famous for peaceful coexistence with leopards in Jawai?',
    questionHi: 'जवाई में लेपर्ड के साथ शांतिपूर्ण सह-अस्तित्व के लिए कौन सा समुदाय प्रसिद्ध है?',
    optionsEn: ['Rabari', 'Bishnoi', 'Garasia', 'Kalbelia'],
    optionsHi: ['रबारी', 'बिश्नोई', 'गरासिया', 'कालबेलिया'],
    correctIndex: 0,
    explanationEn:
      'The Rabari (Rebari) shepherds, recognizable by their crimson turbans, have shared the granite hills with leopards for generations.',
    explanationHi:
      'लाल साफे से पहचाने जाने वाले रबारी पशुपालक पीढ़ियों से जवाई की पहाड़ियों में तेंदुओं के साथ सौहार्द से रहते आ रहे हैं।',
  },
  {
    id: 'q3',
    questionEn: 'What geological feature makes Jawai’s landscape look so unique compared to forest parks?',
    questionHi: 'जंगल वाले पार्कों की तुलना में जवाई का भूदृश्य किस चीज़ के कारण सबसे अलग दिखता है?',
    optionsEn: [
      'Sand dunes',
      'Ancient rounded granite boulder domes',
      'Dense bamboo rainforests',
      'Salt marshes',
    ],
    optionsHi: [
      'रेत के टीले',
      'प्राचीन गोल ग्रेनाइट चट्टानें और पहाड़ियां',
      'घने बांस के जंगल',
      'नमक के मैदान',
    ],
    correctIndex: 1,
    explanationEn:
      'Millions of years of weathering carved smooth granite outcrops and caves where leopards rest openly in winter sun.',
    explanationHi:
      'लाखों वर्षों के प्राकृतिक क्षरण से बनी गोल ग्रेनाइट चट्टानें और गुफाएं जवाई को पूरे भारत में अनूठा बनाती हैं।',
  },
  {
    id: 'q4',
    questionEn: 'Which major express railway junction is the main rail hub ~20–30 km from Jawai?',
    questionHi: 'जवाई से लगभग 20–30 किमी दूर कौन सा प्रमुख एक्सप्रेस रेलवे जंक्शन है?',
    optionsEn: ['Ajmer Junction', 'Falna Junction (FA)', 'Kota Junction', 'Bikaner Junction'],
    optionsHi: ['अजमेर जंक्शन', 'फालना जंक्शन (FA)', 'कोटा जंक्शन', 'बीकानेर जंक्शन'],
    correctIndex: 1,
    explanationEn:
      'Falna (FA) has major express trains from Mumbai, Delhi, Ahmedabad, and Jaipur; Jawai Bandh (JWB) and Mori Bera (MOI) are smaller local stations.',
    explanationHi:
      'फालना (FA) पर मुंबई, दिल्ली, अहमदाबाद और जयपुर से प्रमुख एक्सप्रेस ट्रेनें रुकती हैं, जबकि जवाई बांध (JWB) और मोरी बेरा (MOI) लोकल स्टेशन हैं।',
  },
  {
    id: 'q5',
    questionEn: 'When do winter migratory birds like Demoiselle Cranes (Kurja) & Flamingos visit Jawai Dam?',
    questionHi: 'कुरजां और फ्लेमिंगो जैसे प्रवासी पक्षी जवाई बांध पर कब आते हैं?',
    optionsEn: ['April – June', 'July – August', 'November – February', 'March – May'],
    optionsHi: ['अप्रैल – जून', 'जुलाई – अगस्त', 'नवंबर – फरवरी', 'मार्च – मई'],
    correctIndex: 2,
    explanationEn:
      'November to February is peak birdwatching season at Jawai Dam, drawing over 100 resident and migratory bird species.',
    explanationHi:
      'नवंबर से फरवरी का समय जवाई बांध पर बर्डवॉचिंग के लिए सबसे बेहतरीन होता है, जब 100 से अधिक पक्षी प्रजातियां देखी जाती हैं।',
  },
  {
    id: 'q6',
    questionEn: 'Besides leopards, which large reptile is commonly seen basking on Jawai Dam’s rocky shores?',
    questionHi: 'लेपर्ड के अलावा जवाई बांध के चट्टानी किनारों पर कौन सा बड़ा जीव धूप सेंकता दिखता है?',
    optionsEn: ['Indian Mugger Crocodile', 'Gharial', 'Komodo Dragon', 'Sea Turtle'],
    optionsHi: ['भारतीय मगरमच्छ (मगर)', 'घड़ियाल', 'कोमोडो ड्रैगन', 'समुद्री कछुआ'],
    correctIndex: 0,
    explanationEn:
      'Indian marsh mugger crocodiles thrive in the Jawai reservoir and love basking on sunlit boulders in winter.',
    explanationHi:
      'जवाई जलाशय में भारतीय मगरमच्छ बड़ी संख्या में पाए जाते हैं जो सर्दियों में चट्टानों पर धूप सेंकते हैं।',
  },
  {
    id: 'q7',
    questionEn: 'Which famous marble Jain temple lies roughly 45–55 km from Jawai en route to Udaipur?',
    questionHi: 'जवाई से उदयपुर के रास्ते में लगभग 45–55 किमी दूर कौन सा प्रसिद्ध संगमरमर का जैन मंदिर है?',
    optionsEn: ['Dilwara Temple', 'Ranakpur Jain Temple', 'Palitana Temple', 'Sonagiri Temple'],
    optionsHi: ['दिलवाड़ा मंदिर', 'रणकपुर जैन मंदिर', 'पालीताना मंदिर', 'सोनागिरी मंदिर'],
    correctIndex: 1,
    explanationEn:
      'Ranakpur Jain Temple (famous for its 1,444 carved marble pillars) makes an unforgettable stopover between Jawai and Udaipur.',
    explanationHi:
      '1,444 नक्काशीदार संगमरमर स्तंभों वाला रणकपुर जैन मंदिर जवाई और उदयपुर के बीच सबसे शानदार पड़ाव है।',
  },
  {
    id: 'q8',
    questionEn: 'Which village is widely regarded as the heart of Jawai’s granite leopard hills?',
    questionHi: 'जवाई की ग्रेनाइट लेपर्ड पहाड़ियों का केंद्र किस गांव को माना जाता है?',
    optionsEn: ['Bera', 'Pushkar', 'Mandawa', 'Osian'],
    optionsHi: ['बेरा', 'पुष्कर', 'मंडावा', 'ओसियां'],
    correctIndex: 0,
    explanationEn:
      'Bera, along with neighboring Sena, Perwa, and Bisalpur, forms the iconic granite boulder belt near Jawai Dam.',
    explanationHi:
      'बेरा, सेना, परवा और बिसलपुर गांव जवाई बांध के पास की प्रसिद्ध ग्रेनाइट पहाड़ियों का मुख्य क्षेत्र हैं।',
  },
  {
    id: 'q9',
    questionEn: 'Which two airports are closest to Jawai for domestic flyers?',
    questionHi: 'हवाई यात्रा से जवाई आने के लिए कौन से दो एयरपोर्ट सबसे नज़दीक हैं?',
    optionsEn: [
      'Jaipur & Bikaner',
      'Udaipur (UDR) & Jodhpur (JDH)',
      'Jaisalmer & Kota',
      'Indore & Surat',
    ],
    optionsHi: [
      'जयपुर और बीकानेर',
      'उदयपुर (UDR) और जोधपुर (JDH)',
      'जैसलमेर और कोटा',
      'इंदौर और सूरत',
    ],
    correctIndex: 1,
    explanationEn:
      'Udaipur Airport (~145 km, ~2.5–3 hrs) and Jodhpur Airport (~165 km, ~3 hrs) are the two primary air gateways to Jawai.',
    explanationHi:
      'उदयपुर एयरपोर्ट (~145 किमी) और जोधपुर एयरपोर्ट (~165 किमी) जवाई पहुंचने के दो सबसे सुविधाजनक एयरपोर्ट हैं।',
  },
  {
    id: 'q10',
    questionEn: 'Which season turns Jawai’s granite hills bright emerald green with dramatic clouds?',
    questionHi: 'किस मौसम में जवाई की पहाड़ियां हरी-भरी और बादलों से घिरी दिखती हैं?',
    optionsEn: ['Peak Summer (May)', 'Monsoon (July – September)', 'Mid-Winter (January)', 'Late April'],
    optionsHi: ['तेज़ गर्मी (मई)', 'मानसून (जुलाई – सितंबर)', 'कड़ाके की सर्दी (जनवरी)', 'अप्रैल अंत'],
    correctIndex: 1,
    explanationEn:
      'July to September brings lush green Aravalli hills and a filling reservoir—a photographer’s dream for landscapes.',
    explanationHi:
      'जुलाई से सितंबर के मानसून में अरावली की पहाड़ियां हरी-भरी हो जाती हैं और बांध का जलस्तर भरता है।',
  },
];

export const MATCHER_QUESTIONS: MatcherQuestion[] = [
  {
    id: 'm1',
    questionEn: 'What excites you most about visiting Jawai?',
    questionHi: 'जवाई घूमने में आपको सबसे ज़्यादा क्या आकर्षित करता है?',
    options: [
      {
        labelEn: 'Spotting wild leopards on dramatic granite ridges',
        labelHi: 'ग्रेनाइट पहाड़ियों पर लेपर्ड और वाइल्डलाइफ देखना',
        trait: 'wildlife',
      },
      {
        labelEn: 'Peaceful dam sunrises, sunsets & family relaxation',
        labelHi: 'जवाई बांध पर शांत सूर्योदय, सूर्यास्त और परिवार संग सुकून',
        trait: 'scenic',
      },
      {
        labelEn: 'Migratory birds, crocodiles & golden-hour photography',
        labelHi: 'प्रवासी पक्षी, मगरमच्छ और गोल्डन-आवर फोटोग्राफी',
        trait: 'photo',
      },
      {
        labelEn: 'Rabari village life, hilltop shrines & slow Marwar roads',
        labelHi: 'रबारी ग्रामीण संस्कृति, पहाड़ी मंदिर और मारवाड़ की सैर',
        trait: 'culture',
      },
    ],
  },
  {
    id: 'm2',
    questionEn: 'What time of day do you feel happiest on a trip?',
    questionHi: 'यात्रा के दौरान दिन का कौन सा समय आपको सबसे अच्छा लगता है?',
    options: [
      { labelEn: 'Crisp 6:00 AM dawn before the sun rises', labelHi: 'सुबह 6 बजे भोर की ताज़ी हवा', trait: 'wildlife' },
      { labelEn: 'Warm morning tea overlooking calm waters', labelHi: 'शांत झील के सामने सुबह की चाय', trait: 'scenic' },
      { labelEn: 'Soft golden light & starry night skies', labelHi: 'सुनहरी शाम और तारों भरा आकाश', trait: 'photo' },
      { labelEn: 'Unrushed afternoon walks & local conversations', labelHi: 'आरामदायक ग्रामीण सैर और स्थानीय स्वाद', trait: 'culture' },
    ],
  },
  {
    id: 'm3',
    questionEn: 'Who are you planning to travel with?',
    questionHi: 'आप जवाई की यात्रा किसके साथ प्लान कर रहे हैं?',
    options: [
      { labelEn: 'Adventure friends / wildlife lovers', labelHi: 'एडवेंचर पसंद दोस्त / वाइल्डलाइफ प्रेमी', trait: 'wildlife' },
      { labelEn: 'Family with elders or kids', labelHi: 'परिवार और बच्चों के साथ', trait: 'scenic' },
      { labelEn: 'Solo / photography partner', labelHi: 'सोलो या फोटोग्राफी पार्टनर', trait: 'photo' },
      { labelEn: 'Couple looking for quiet rural charm', labelHi: 'शांत ग्रामीण अनुभव चाहने वाले कपल', trait: 'culture' },
    ],
  },
  {
    id: 'm4',
    questionEn: 'Pick your dream Jawai photograph:',
    questionHi: 'जवाई की कौन सी तस्वीर आप अपने कैमरे में कैद करना चाहेंगे?',
    options: [
      { labelEn: 'Leopard silhouette perched on a rock dome', labelHi: 'चट्टान के शिखर पर लेपर्ड की झलक', trait: 'wildlife' },
      { labelEn: 'Fiery sunset mirrored on Jawai Dam', labelHi: 'जवाई बांध के पानी में सूर्यास्त का प्रतिबिंब', trait: 'scenic' },
      { labelEn: 'Flock of cranes & flamingos at misty sunrise', labelHi: 'धुंध भरी सुबह में कुरजां और फ्लेमिंगो', trait: 'photo' },
      { labelEn: 'Crimson-turbaned shepherd walking past hills', labelHi: 'पहाड़ियों के बीच से गुज़रते रबारी चरवाहे', trait: 'culture' },
    ],
  },
  {
    id: 'm5',
    questionEn: 'How long is your ideal Jawai getaway?',
    questionHi: 'आप जवाई में कितने दिन रुकना पसंद करेंगे?',
    options: [
      { labelEn: '2–3 days with multiple morning & evening drives', labelHi: '2–3 दिन (सुबह और शाम की सफारी के साथ)', trait: 'wildlife' },
      { labelEn: '1–2 relaxed days paired with Ranakpur or Udaipur', labelHi: '1–2 आरामदायक दिन (रणकपुर या उदयपुर के साथ)', trait: 'scenic' },
      { labelEn: '3+ days for birds, boulders & night-sky shoots', labelHi: '3+ दिन (पक्षी, पहाड़ियां और स्टारगेज़िंग)', trait: 'photo' },
      { labelEn: '2 slow days exploring villages, shrines & countryside', labelHi: '2 सुकून भरे दिन गांवों और संस्कृति के लिए', trait: 'culture' },
    ],
  },
];

export const JAWAI_ROAD_TRIPS: RoadTripCorridor[] = [
  {
    id: 'udaipur',
    originEn: 'Udaipur',
    originHi: 'उदयपुर',
    distanceKm: 145,
    driveTimeEn: '2.5 – 3 hrs',
    driveTimeHi: '2.5 – 3 घंटे',
    highway: 'NH 27 → Gogunda → Ranakpur / Bali → Jawai',
    summaryEn:
      'The most scenic Aravalli hill drive into Jawai—winding forested ghats, ancient Ranakpur marble architecture, and descending granite valleys.',
    summaryHi:
      'अरावली की हरी-भरी पहाड़ियों और रणकपुर जैन मंदिर से होकर जवाई पहुंचने का सबसे खूबसूरत सड़क मार्ग।',
    bestTipEn:
      'Leave Udaipur by 8:30 AM to visit Ranakpur Jain Temple (visitor entry opens at noon for non-Jain tourists) or stop at Kumbhalgarh en route.',
    bestTipHi:
      'उदयपुर से सुबह निकलें ताकि रास्ते में रणकपुर जैन मंदिर या कुंभलगढ़ किले का सुंदर दर्शन करते हुए दोपहर तक जवाई पहुंच सकें।',
    stops: [
      {
        nameEn: 'Udaipur City / Airport (UDR)',
        nameHi: 'उदयपुर शहर / एयरपोर्ट (UDR)',
        kmFromStart: 0,
        noteEn: 'Start via NH 27 toward Gogunda or Sayra scenic route.',
        noteHi: 'गोगुंदा या सायरा मार्ग से खूबसूरत पहाड़ी सफर की शुरुआत।',
      },
      {
        nameEn: 'Ranakpur Jain Temple',
        nameHi: 'रणकपुर जैन मंदिर',
        kmFromStart: 92,
        noteEn: '15th-century marble masterpiece with 1,444 uniquely carved pillars.',
        noteHi: '1,444 नक्काशीदार संगमरमर स्तंभों वाला विश्व प्रसिद्ध मंदिर।',
      },
      {
        nameEn: 'Sadri & Bali Foothills',
        nameHi: 'सादड़ी और बाली क्षेत्र',
        kmFromStart: 112,
        noteEn: 'Lush Aravalli valley transitioning into Marwar rural plains.',
        noteHi: 'अरावली की तलहटी से मारवाड़ के ग्रामीण मैदानों में प्रवेश।',
      },
      {
        nameEn: 'Jawai Dam & Bera Hills',
        nameHi: 'जवाई बांध और बेरा पहाड़ियां',
        kmFromStart: 145,
        noteEn: 'Arrive in time for late-afternoon dam views and granite sunset.',
        noteHi: 'शाम के सूर्यास्त और जवाई बांध के मनोरम दृश्य का आनंद लें।',
      },
    ],
  },
  {
    id: 'jodhpur',
    originEn: 'Jodhpur',
    originHi: 'जोधपुर',
    distanceKm: 165,
    driveTimeEn: '2.5 – 3 hrs',
    driveTimeHi: '2.5 – 3 घंटे',
    highway: 'NH 62 (Jodhpur → Pali → Sumerpur → Jawai Bandh)',
    summaryEn:
      'Smooth, fast four-lane highway drive straight south through Pali district with easy fuel and highway dhaba stops.',
    summaryHi:
      'जोधपुर से पाली और सुमेरपुर होते हुए NH 62 पर सीधा, चौड़ा और बेहद आरामदायक हाईवे सफर।',
    bestTipEn:
      'Stop briefly at Om Banna Shrine near Pali (a famous local landmark on NH 62) and refuel in Sumerpur before heading into rural Bera.',
    bestTipHi:
      'रास्ते में पाली के पास प्रसिद्ध ओम बन्ना धाम देख सकते हैं और सुमेरपुर में फ्यूल/नाश्ते के बाद जवाई बांध की ओर मुड़ें।',
    stops: [
      {
        nameEn: 'Jodhpur City / Airport (JDH)',
        nameHi: 'जोधपुर शहर / एयरपोर्ट (JDH)',
        kmFromStart: 0,
        noteEn: 'Head south on NH 62 toward Pali.',
        noteHi: 'NH 62 से दक्षिण दिशा में पाली की ओर प्रस्थान।',
      },
      {
        nameEn: 'Om Banna Shrine (Chotila)',
        nameHi: 'ओम बन्ना धाम (चोटिला)',
        kmFromStart: 50,
        noteEn: 'Iconic roadside shrine along the Jodhpur–Pali highway.',
        noteHi: 'जोधपुर–पाली हाईवे पर प्रसिद्ध लोक आस्था स्थल।',
      },
      {
        nameEn: 'Pali & Sumerpur Town',
        nameHi: 'पाली और सुमेरपुर कस्बा',
        kmFromStart: 155,
        noteEn: 'Main supply town on NH 62 with banks, fuel, and local eateries.',
        noteHi: 'सुमेरपुर जवाई के सबसे पास का मुख्य बाजार, पेट्रोल पंप और भोजनालय केंद्र।',
      },
      {
        nameEn: 'Jawai Bandh & Bera',
        nameHi: 'जवाई बांध और बेरा',
        kmFromStart: 165,
        noteEn: 'Just 10–18 km off NH 62 into the tranquil granite basin.',
        noteHi: 'NH 62 से मात्र 10–18 किमी अंदर शांत जवाई क्षेत्र।',
      },
    ],
  },
  {
    id: 'ahmedabad',
    originEn: 'Ahmedabad',
    originHi: 'अहमदाबाद',
    distanceKm: 280,
    driveTimeEn: '4.5 – 5 hrs',
    driveTimeHi: '4.5 – 5 घंटे',
    highway: 'NH 48 → Palanpur → Abu Road → Sirohi → Sumerpur → Jawai',
    summaryEn:
      'Popular weekend road-trip corridor from Gujarat via Palanpur and Sirohi with wide expressways and Aravalli views.',
    summaryHi:
      'गुजरात के यात्रियों के लिए पालनपुर, आबू रोड और सिरोही होकर जवाई का सबसे लोकप्रिय वीकेंड रोड-ट्रिप रूट।',
    bestTipEn:
      'Start early (6:00 AM) from Ahmedabad to beat highway toll traffic and reach Jawai before lunch.',
    bestTipHi:
      'अहमदाबाद से सुबह 6 बजे निकलने पर ट्रैफिक कम मिलता है और आप लंच से पहले आराम से जवाई पहुंच सकते हैं।',
    stops: [
      {
        nameEn: 'Ahmedabad',
        nameHi: 'अहमदाबाद',
        kmFromStart: 0,
        noteEn: 'Take Mehsana–Palanpur highway north toward Rajasthan.',
        noteHi: 'मेहसाणा–पालनपुर मार्ग से राजस्थान की ओर शुरुआत।',
      },
      {
        nameEn: 'Palanpur & Abu Road',
        nameHi: 'पालनपुर और आबू रोड',
        kmFromStart: 190,
        noteEn: 'Great breakfast stop near the Gujarat–Rajasthan border.',
        noteHi: 'गुजरात–राजस्थान बॉर्डर के पास नाश्ते और विश्राम के लिए उत्तम स्थान।',
      },
      {
        nameEn: 'Sirohi & Sheoganj',
        nameHi: 'सिरोही और शिवगंज',
        kmFromStart: 268,
        noteEn: 'Cross the Jawai River bridge into Sumerpur.',
        noteHi: 'जवाई नदी पुल पार कर सुमेरपुर की ओर।',
      },
      {
        nameEn: 'Jawai Dam & Bera',
        nameHi: 'जवाई बांध और बेरा',
        kmFromStart: 280,
        noteEn: 'Turn right toward Jawai Bandh & granite hill country.',
        noteHi: 'जवाई बांध और बेरा पहाड़ियों की ओर प्रस्थान।',
      },
    ],
  },
  {
    id: 'mount-abu',
    originEn: 'Mount Abu',
    originHi: 'माउंट आबू',
    distanceKm: 115,
    driveTimeEn: '2.5 hrs',
    driveTimeHi: '2.5 घंटे',
    highway: 'Abu Road → Sirohi → Sumerpur → Jawai Dam',
    summaryEn:
      'A short, effortless hill-to-lake transition combining Rajasthan’s only hill station with Jawai’s granite wilderness.',
    summaryHi:
      'राजस्थान के एकमात्र हिल स्टेशन माउंट आबू से जवाई की चट्टानी वादियों तक का छोटा और शानदार सफर।',
    bestTipEn:
      'Descend from Mount Abu in daylight; the ghat road to Abu Road takes ~45 minutes before opening onto smooth NH 62.',
    bestTipHi:
      'दिन के उजाले में माउंट आबू की घाट उतरें; आबू रोड के बाद पूरा रास्ता सीधा और सुगम है।',
    stops: [
      {
        nameEn: 'Mount Abu',
        nameHi: 'माउंट आबू',
        kmFromStart: 0,
        noteEn: 'Scenic 28 km ghat descent toward Abu Road.',
        noteHi: 'आबू रोड तक 28 किमी का सुंदर पहाड़ी घाट मार्ग।',
      },
      {
        nameEn: 'Sirohi',
        nameHi: 'सिरोही',
        kmFromStart: 75,
        noteEn: 'Historic Marwar town en route on NH 62.',
        noteHi: 'NH 62 पर ऐतिहासिक सिरोही नगर।',
      },
      {
        nameEn: 'Jawai Bandh & Bera',
        nameHi: 'जवाई बांध और बेरा',
        kmFromStart: 115,
        noteEn: 'Easy afternoon arrival for sunset reservoir views.',
        noteHi: 'दोपहर में पहुंचकर शाम को जवाई बांध का आनंद लें।',
      },
    ],
  },
  {
    id: 'jaipur',
    originEn: 'Jaipur',
    originHi: 'जयपुर',
    distanceKm: 390,
    driveTimeEn: '6 – 6.5 hrs',
    driveTimeHi: '6 – 6.5 घंटे',
    highway: 'NH 48 → Ajmer → Beawar → Pali → Sumerpur → Jawai',
    summaryEn:
      'Fast multi-lane Rajasthan corridor via Ajmer and Beawar—or take a direct overnight train from Jaipur to Falna (FA).',
    summaryHi:
      'अजमेर, ब्यावर और पाली होते हुए तेज़ फोर-लेन हाईवे, या जयपुर से फालना (FA) तक सीधी ट्रेन का विकल्प।',
    bestTipEn:
      'Express trains from Jaipur to Falna take ~5 hours and save driving fatigue; local cabs from Falna reach Jawai in 35 minutes.',
    bestTipHi:
      'जयपुर से फालना के लिए सीधी एक्सप्रेस ट्रेन ~5 घंटे में पहुंचाती है; फालना से 35 मिनट में जवाई पहुंचा जा सकता है।',
    stops: [
      {
        nameEn: 'Jaipur',
        nameHi: 'जयपुर',
        kmFromStart: 0,
        noteEn: 'Join NH 48 toward Kishangarh and Ajmer.',
        noteHi: 'किशनगढ़ और अजमेर के लिए NH 48 पर शुरुआत।',
      },
      {
        nameEn: 'Ajmer & Beawar',
        nameHi: 'अजमेर और ब्यावर',
        kmFromStart: 185,
        noteEn: 'Midway refreshment stop before crossing into Pali district.',
        noteHi: 'पाली ज़िले की ओर बढ़ते हुए मध्य पड़ाव।',
      },
      {
        nameEn: 'Pali & Sumerpur',
        nameHi: 'पाली और सुमेरपुर',
        kmFromStart: 380,
        noteEn: 'Final town stretch along NH 62.',
        noteHi: 'NH 62 पर अंतिम कस्बा पड़ाव।',
      },
      {
        nameEn: 'Jawai Dam',
        nameHi: 'जवाई बांध',
        kmFromStart: 390,
        noteEn: 'Arrive in the peaceful Jawai reservoir valley.',
        noteHi: 'शांत जवाई जलाशय क्षेत्र में आगमन।',
      },
    ],
  },
  {
    id: 'falna-rail',
    originEn: 'Falna / Jawai Bandh Rail',
    originHi: 'फालना / जवाई बांध स्टेशन',
    distanceKm: 24,
    driveTimeEn: '25 – 40 mins',
    driveTimeHi: '25 – 40 मिनट',
    highway: 'Falna (FA) / Jawai Bandh (JWB) / Mori Bera (MOI) → Jawai',
    summaryEn:
      'The easiest car-free way to reach Jawai from Mumbai, Delhi, Ahmedabad, or Jaipur via Western Railway’s main broad-gauge line.',
    summaryHi:
      'मुंबई, दिल्ली, अहमदाबाद और जयपुर से ट्रेन द्वारा जवाई पहुंचने का सबसे आसान और किफायती तरीका।',
    bestTipEn:
      'Falna Junction (FA) gets the most superfast express trains; Jawai Bandh (JWB) is just 4 km from the dam, and Mori Bera (MOI) sits right next to Bera.',
    bestTipHi:
      'फालना (FA) पर सबसे अधिक सुपरफास्ट ट्रेनें रुकती हैं, जबकि जवाई बांध (JWB) बांध से मात्र 4 किमी और मोरी बेरा (MOI) बेरा के पास है।',
    stops: [
      {
        nameEn: 'Falna Junction (FA)',
        nameHi: 'फालना जंक्शन (FA)',
        kmFromStart: 0,
        noteEn: 'Major express stop with local taxis available outside the station.',
        noteHi: 'प्रमुख एक्सप्रेस स्टेशन जहां बाहर लोकल टैक्सी आसानी से मिलती है।',
      },
      {
        nameEn: 'Jawai Bandh Station (JWB)',
        nameHi: 'जवाई बांध स्टेशन (JWB)',
        kmFromStart: 19,
        noteEn: 'Closest local railway stop to Jawai Dam embankment (~4 km).',
        noteHi: 'जवाई बांध के सबसे पास का लोकल स्टेशन (~4 किमी)।',
      },
      {
        nameEn: 'Jawai Dam & Bera Villages',
        nameHi: 'जवाई बांध और बेरा क्षेत्र',
        kmFromStart: 24,
        noteEn: 'Reach your stay or scenic dam overlook within minutes.',
        noteHi: 'कुछ ही मिनटों में जवाई बांध और आसपास के गांवों तक पहुंचें।',
      },
    ],
  },
];
