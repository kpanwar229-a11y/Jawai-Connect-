export type DayTripCategory = 'all' | 'temples' | 'heritage' | 'scenic';

export interface DayTripSpot {
  id: string;
  category: Exclude<DayTripCategory, 'all'>;
  nameEn: string;
  nameHi: string;
  subtitleEn: string;
  subtitleHi: string;
  distanceKm: number;
  driveTimeEn: string;
  driveTimeHi: string;
  timingsEn: string;
  timingsHi: string;
  bestTimeEn: string;
  bestTimeHi: string;
  summaryEn: string;
  summaryHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
  lat: number;
  lng: number;
  imageKey: 'ranakpur' | 'kumbhalgarh' | 'devgiri' | 'kambeshwar' | 'parshuram' | 'narlai';
  imageAltEn: string;
  imageAltHi: string;
}

export interface DayCircuitPlan {
  num: string;
  titleEn: string;
  titleHi: string;
  durationEn: string;
  durationHi: string;
  totalKm: string;
  stopsEn: string[];
  stopsHi: string[];
  noteEn: string;
  noteHi: string;
}

export const NEARBY_DAY_TRIPS: DayTripSpot[] = [
  {
    id: 'ranakpur-jain-temple',
    category: 'temples',
    nameEn: 'Ranakpur Jain Temple',
    nameHi: 'रणकपुर जैन मंदिर',
    subtitleEn: '15th-century marble marvel with 1,444 carved pillars',
    subtitleHi: '15वीं सदी का संगमरमर अजूबा — 1,444 नक्काशीदार स्तंभ',
    distanceKm: 58,
    driveTimeEn: '1 hr 25 min via Sadri',
    driveTimeHi: '1 घंटा 25 मिनट (सादड़ी मार्ग)',
    timingsEn: '12:00 PM – 5:00 PM (General visitors) · 6:00 AM – 11:30 AM (Jain darshan)',
    timingsHi: 'दोपहर 12:00 – शाम 5:00 (सामान्य दर्शक) · सुबह 6:00 – 11:30 (जैन दर्शन)',
    bestTimeEn: 'Late morning to afternoon',
    bestTimeHi: 'दोपहर के आसपास (भीतर की रोशनी के लिए)',
    summaryEn:
      'Tucked inside a forested Aravalli valley, the Chaturmukha Adinath temple is celebrated across India for its 1,444 uniquely carved pale-marble pillars that shift from warm ivory to amber as sunlight moves across the courtyard.',
    summaryHi:
      'अरावली की हरी-भरी वादी में बसा चतुर्मुख आदिनाथ मंदिर अपने 1,444 अलग-अलग नक्काशी वाले संगमरमर स्तंभों के लिए विश्व प्रसिद्ध है। धूप के साथ इन स्तंभों का रंग हल्के सफेद से सुनहरा होता जाता है।',
    highlightsEn: [
      'Modest dress required; leather items are left safely at the entry cloakroom',
      'Audio guides are available at the entrance in Hindi, English, and foreign languages',
      'Pair easily with Surya Narayan Temple right across the valley road',
    ],
    highlightsHi: [
      'शालीन वस्त्र आवश्यक हैं; चमड़े की वस्तुएं प्रवेश द्वार पर सुरक्षित रखी जाती हैं',
      'प्रवेश द्वार पर हिन्दी और अंग्रेजी में ऑडियो गाइड उपलब्ध हैं',
      'पास ही स्थित ऐतिहासिक सूर्य नारायण मंदिर के दर्शन साथ में किए जा सकते हैं',
    ],
    lat: 25.1157,
    lng: 73.473,
    imageKey: 'ranakpur',
    imageAltEn: 'Intricately carved marble pillars inside Ranakpur Jain Temple courtyard',
    imageAltHi: 'रणकपुर जैन मंदिर के नक्काशीदार संगमरमर स्तंभ',
  },
  {
    id: 'kumbhalgarh-fort',
    category: 'heritage',
    nameEn: 'Kumbhalgarh Fort (UNESCO)',
    nameHi: 'कुंभलगढ़ किला (यूनेस्को विरासत)',
    subtitleEn: '36 km mountain ramparts across the Aravalli ridge',
    subtitleHi: 'अरावली पर्वतों पर फैली 36 किमी लंबी ऐतिहासिक दीवार',
    distanceKm: 92,
    driveTimeEn: '2 hr 20 min via Ranakpur ghat',
    driveTimeHi: '2 घंटे 20 मिनट (रणकपुर घाट मार्ग)',
    timingsEn: '9:00 AM – 6:00 PM daily · Evening Light & Sound show around 6:45 PM',
    timingsHi: 'प्रतिदिन सुबह 9:00 – शाम 6:00 · शाम को लाइट एंड साउंड शो',
    bestTimeEn: 'Afternoon till golden sunset',
    bestTimeHi: 'दोपहर से सूर्यास्त तक',
    summaryEn:
      'Built by Rana Kumbha and birthplace of Maharana Pratap, Kumbhalgarh boasts the second-longest continuous stone wall in the world. Climb up to Badal Mahal for sweeping views across Mewar and Marwar.',
    summaryHi:
      'राणा कुंभा द्वारा निर्मित और महाराणा प्रताप की जन्मस्थली कुंभलगढ़ किले की 36 किमी लंबी दीवार दुनिया की दूसरी सबसे लंबी दीवार मानी जाती है। बादल महल से पूरे अरावली का भव्य दृश्य दिखता है।',
    highlightsEn: [
      'Expect 30–45 minutes of gentle uphill stone walking inside the citadel',
      'Combine Ranakpur (12 PM) + Kumbhalgarh (3:30 PM) in one classic full-day loop',
      'Carry water and comfortable walking shoes for the rampart steps',
    ],
    highlightsHi: [
      'किले के भीतर बादल महल तक पहुंचने के लिए 30–45 मिनट की हल्की चढ़ाई है',
      'दोपहर में रणकपुर और शाम को कुंभलगढ़ एक ही दिन में आसानी से घूमे जा सकते हैं',
      'आरामदायक जूते और पानी की बोतल साथ रखें',
    ],
    lat: 25.1478,
    lng: 73.5881,
    imageKey: 'kumbhalgarh',
    imageAltEn: 'Stone ramparts of Kumbhalgarh Fort winding along Aravalli ridges at sunset',
    imageAltHi: 'सूर्यास्त के समय अरावली पहाड़ियों पर फैली कुंभलगढ़ किले की दीवार',
  },
  {
    id: 'devgiri-mata-temple',
    category: 'temples',
    nameEn: 'Devgiri Mata Hilltop Temple',
    nameHi: 'देवगिरी माता पहाड़ी मंदिर',
    subtitleEn: 'Sacred granite cave shrine amid Jawai leopard hills',
    subtitleHi: 'जवाई की ग्रेनाइट पहाड़ियों के बीच पवित्र गुफा मंदिर',
    distanceKm: 11,
    driveTimeEn: '20 min from Jawai Dam / Bera',
    driveTimeHi: 'जवाई बांध / बेरा से 20 मिनट',
    timingsEn: '6:00 AM – 7:00 PM (best visited during daylight hours)',
    timingsHi: 'सुबह 6:00 – शाम 7:00 (दिन के उजाले में दर्शन सर्वोत्तम)',
    bestTimeEn: 'Sunrise or late afternoon',
    bestTimeHi: 'सूर्योदय या शाम 4 से 6 बजे',
    summaryEn:
      'Perched on a rounded granite outcrop near Bera, Devgiri Mata Temple symbolizes the deep spiritual harmony between local Rabari villagers and the leopards that frequently rest quietly on the surrounding boulders.',
    summaryHi:
      'बेरा के पास ग्रेनाइट चट्टान पर स्थित देवगिरी माता मंदिर स्थानीय रबारी समुदाय और जवाई के तेंदुओं के शांतिपूर्ण सह-अस्तित्व का अद्भुत प्रतीक है। ऊपर से चारों ओर पहाड़ियों का मनोरम दृश्य दिखता है।',
    highlightsEn: [
      'Short climb up carved granite steps with panoramic countryside views',
      'Keep voices calm and respect the local temple customs and wildlife stillness',
      'Ideal to visit right after a morning Jawai safari before returning for breakfast',
    ],
    highlightsHi: [
      'ग्रेनाइट सीढ़ियों से छोटी चढ़ाई के बाद चारों तरफ शांत ग्रामीण दृश्य दिखता है',
      'मंदिर परिसर की मर्यादा और वन्यजीवों की शांति बनाए रखें',
      'सुबह की जवाई सफारी के बाद लौटते समय दर्शन के लिए बिल्कुल उपयुक्त',
    ],
    lat: 25.0672,
    lng: 73.1755,
    imageKey: 'devgiri',
    imageAltEn: 'Sunrise light over a hilltop stone shrine in the Jawai granite hills',
    imageAltHi: 'जवाई की ग्रेनाइट पहाड़ियों में सूर्योदय के समय पहाड़ी मंदिर',
  },
  {
    id: 'kambeshwar-mahadev',
    category: 'temples',
    nameEn: 'Kambeshwar Mahadev Temple',
    nameHi: 'कांबेश्वर महादेव मंदिर',
    subtitleEn: 'Forested Aravalli Shiva shrine & monsoon hill viewpoint',
    subtitleHi: 'अरावली की हरी पहाड़ियों में स्थित प्राचीन शिव मंदिर',
    distanceKm: 48,
    driveTimeEn: '1 hr 15 min via Sumerpur – Bali',
    driveTimeHi: '1 घंटा 15 मिनट (सुमेरपुर – बाली मार्ग)',
    timingsEn: '6:00 AM – 7:00 PM daily',
    timingsHi: 'प्रतिदिन सुबह 6:00 – शाम 7:00',
    bestTimeEn: 'Monsoon (Jul–Sep) & Winter mornings',
    bestTimeHi: 'मानसून (जुलाई–सितंबर) और सर्दियों की सुबह',
    summaryEn:
      'Nestled along the forested slopes of Pali district, Kambeshwar Mahadev is cherished by locals for its peaceful mountain air, shaded temple steps, and seasonal hill streams that come alive after monsoon rains.',
    summaryHi:
      'पाली जिले की हरी-भरी पहाड़ी ढलान पर स्थित कांबेश्वर महादेव मंदिर अपनी शांत पहाड़ी हवा, प्राचीन सीढ़ियों और मानसून में बहने वाले मौसमी झरनों के लिए जाना जाता है।',
    highlightsEn: [
      'Lush green canopy and cooler valley breeze from July through October',
      'Easy stopover when driving between Jawai, Falna, and Sadri',
      'Quiet local pilgrimage ambiance with minimal tourist crowds',
    ],
    highlightsHi: [
      'जुलाई से अक्टूबर के बीच चारों तरफ हरियाली और ठंडी वादी की हवा मिलती है',
      'जवाई, फालना और सादड़ी के बीच यात्रा करते समय आसानी से रुका जा सकता है',
      'भीड़-भाड़ से दूर शांत आध्यात्मिक वातावरण',
    ],
    lat: 25.1924,
    lng: 73.3212,
    imageKey: 'kambeshwar',
    imageAltEn: 'Emerald monsoon hills and forested valley around Pali Aravalli ridges',
    imageAltHi: 'पाली के अरावली पहाड़ों में मानसून की हरियाली और घाटी',
  },
  {
    id: 'parshuram-mahadev',
    category: 'temples',
    nameEn: 'Parshuram Mahadev Cave Temple',
    nameHi: 'परशुराम महादेव गुफा मंदिर',
    subtitleEn: 'Ancient rock-cut cave shrine along the Pali–Rajsamand ridge',
    subtitleHi: 'पाली–राजसमंद सीमा की पहाड़ियों में प्राचीन प्राकृतिक गुफा मंदिर',
    distanceKm: 76,
    driveTimeEn: '2 hr via Sadri – Desuri',
    driveTimeHi: '2 घंटे (सादड़ी – देसूरी मार्ग)',
    timingsEn: '6:30 AM – 6:30 PM daily',
    timingsHi: 'प्रतिदिन सुबह 6:30 – शाम 6:30',
    bestTimeEn: 'Morning hours (7:00 AM – 11:00 AM)',
    bestTimeHi: 'सुबह 7:00 से 11:00 बजे तक',
    summaryEn:
      'Believed in local lore to have been carved into the mountain rock by Sage Parshuram, this revered Shiva cave temple sits high inside an Aravalli gorge with over 500 scenic stone steps descending into the shrine.',
    summaryHi:
      'लोक मान्यता के अनुसार महर्षि परशुराम द्वारा चट्टान में निर्मित यह प्राचीन शिव गुफा मंदिर अरावली की ऊंची घाटी में स्थित है। यहां लगभग 500 सुंदर पत्थर की सीढ़ियों से नीचे गुफा तक पहुंचा जाता है।',
    highlightsEn: [
      'Allow 1.5–2 hours for the 500-step walk down and back up comfortably',
      'Panoramic gorge views make it a favorite monsoon and winter pilgrimage',
      'Can be linked with Ranakpur or Kumbhalgarh via the Sadri–Desuri hill road',
    ],
    highlightsHi: [
      '500 सीढ़ियां उतरने और चढ़ने के लिए 1.5 से 2 घंटे का आरामदायक समय रखें',
      'मानसून और सर्दियों में घाटी का दृश्य बेहद सुंदर होता है',
      'सादड़ी–देसूरी पहाड़ी मार्ग से रणकपुर या कुंभलगढ़ के साथ जोड़ा जा सकता है',
    ],
    lat: 25.2071,
    lng: 73.5974,
    imageKey: 'parshuram',
    imageAltEn: 'Natural rock cave formations along the granite and Aravalli hills of Pali',
    imageAltHi: 'पाली और अरावली की पहाड़ियों में प्राकृतिक चट्टानी गुफाएं',
  },
  {
    id: 'narlai-village-heritage',
    category: 'scenic',
    nameEn: 'Narlai Village & Elephant Hill',
    nameHi: 'नारलाई गांव और हाथी पहाड़ी',
    subtitleEn: 'Heritage Marwar stone lanes, stepwells & monolith views',
    subtitleHi: 'ऐतिहासिक मारवाड़ की गलियां, बावड़ियां और विशाल ग्रेनाइट पहाड़ी',
    distanceKm: 46,
    driveTimeEn: '1 hr 10 min via Falna – Sadri',
    driveTimeHi: '1 घंटा 10 मिनट (फालना – सादड़ी मार्ग)',
    timingsEn: 'Open all day · Best explored 8:00 AM – 11:00 AM or 4:00 PM – 6:30 PM',
    timingsHi: 'पूरे दिन खुला · सुबह 8–11 या शाम 4–6:30 बजे घूमने का श्रेष्ठ समय',
    bestTimeEn: 'October to March',
    bestTimeHi: 'अक्टूबर से मार्च',
    summaryEn:
      'Sitting quietly at the base of a giant granite monolith crowned by a white elephant statue, Narlai offers authentic Marwar village architecture, centuries-old Jain and Hindu temples, and serene rural lanes.',
    summaryHi:
      'विशाल ग्रेनाइट पहाड़ी (जिसके शिखर पर सफेद हाथी की प्रतिमा है) की तलहटी में बसा नारलाई गांव अपनी पारंपरिक मारवाड़ी वास्तुकला, प्राचीन जैन व हिंदू मंदिरों और शांत ग्रामीण गलियों के लिए प्रसिद्ध है।',
    highlightsEn: [
      'Scenic countryside route connecting Jawai Bera directly toward Ranakpur',
      'Walkable heritage village lanes ideal for cultural and architectural photography',
      'Explore traditional stepwells (baoris) and local craft workshops',
    ],
    highlightsHi: [
      'जवाई बेरा से रणकपुर जाते समय रास्ते में रुकने के लिए बेहतरीन ग्रामीण पड़ाव',
      'फोटोग्राफी और राजस्थानी संस्कृति देखने के लिए पैदल घूमने योग्य ऐतिहासिक गलियां',
      'पारंपरिक बावड़ियां और प्राचीन मंदिर एक ही गांव में देखने को मिलते हैं',
    ],
    lat: 25.2498,
    lng: 73.5326,
    imageKey: 'narlai',
    imageAltEn: 'Traditional stone village lanes and rustic Marwar heritage architecture',
    imageAltHi: 'मारवाड़ के पारंपरिक पत्थर वाले गांव की शांत गलियां',
  },
];

export const ONE_DAY_CIRCUITS: DayCircuitPlan[] = [
  {
    num: '01.',
    titleEn: 'Classic Aravalli Heritage Loop (Full Day)',
    titleHi: 'क्लासिक अरावली हेरिटेज लूप (पूरा दिन)',
    durationEn: '8:30 AM – 7:30 PM',
    durationHi: 'सुबह 8:30 – शाम 7:30',
    totalKm: '~195 km round trip',
    stopsEn: ['Jawai / Bera', 'Narlai Village Tea Stop', 'Ranakpur Jain Temple (12 PM)', 'Kumbhalgarh Fort Sunset', 'Return to Jawai'],
    stopsHi: ['जवाई / बेरा', 'नारलाई गांव पड़ाव', 'रणकपुर जैन मंदिर (12 बजे)', 'कुंभलगढ़ किला सूर्यास्त', 'जवाई वापसी'],
    noteEn:
      'Ideal on Day 2 or Day 3 between safaris. Reach Ranakpur just as non-Jain entry opens at 12:00 PM, then continue up the forested ghat road to Kumbhalgarh.',
    noteHi:
      'सफारी के बीच दूसरे या तीसरे दिन के लिए सबसे लोकप्रिय रूट। दोपहर 12 बजे रणकपुर दर्शन के बाद हरे-भरे घाट रोड से कुंभलगढ़ पहुंचें।',
  },
  {
    num: '02.',
    titleEn: 'Sacred Hills & Dam Half-Day Trail',
    titleHi: 'पवित्र पहाड़ियां और बांध हाफ-डे ट्रिप',
    durationEn: '9:30 AM – 2:30 PM',
    durationHi: 'सुबह 9:30 – दोपहर 2:30',
    totalKm: '~105 km round trip',
    stopsEn: ['Jawai Dam Embankment', 'Devgiri Mata Temple', 'Kambeshwar Mahadev Hills', 'Sumerpur Lunch & Return'],
    stopsHi: ['जवाई बांध पाल', 'देवगिरी माता मंदिर', 'कांबेश्वर महादेव पहाड़ियां', 'सुमेरपुर भोजन व वापसी'],
    noteEn:
      'Fits effortlessly between your morning leopard safari and evening crocodile/sunset drive without rushing.',
    noteHi:
      'सुबह की लेपर्ड सफारी और शाम की सनसेट ड्राइव के बीच बिना जल्दबाजी के आसानी से पूरा हो जाता है।',
  },
  {
    num: '03.',
    titleEn: 'Pilgrimage & Gorge Adventure Circuit',
    titleHi: 'तीर्थयात्रा और घाटी एडवेंचर सर्किट',
    durationEn: '7:30 AM – 5:30 PM',
    durationHi: 'सुबह 7:30 – शाम 5:30',
    totalKm: '~175 km round trip',
    stopsEn: ['Bera / Jawai Bandh', 'Parshuram Mahadev Cave (Morning)', 'Ranakpur Valley Lunch', 'Surya Narayan & Jain Temple', 'Return via Sadri'],
    stopsHi: ['बेरा / जवाई बांध', 'परशुराम महादेव गुफा (सुबह)', 'रणकपुर वादी भोजन', 'सूर्य नारायण व जैन मंदिर', 'सादड़ी से वापसी'],
    noteEn:
      'Start early to climb Parshuram Mahadev steps in cool morning shade, then relax in the Ranakpur valley before driving back.',
    noteHi:
      'सुबह की ठंडक में परशुराम महादेव की सीढ़ियां चढ़ने के लिए जल्दी निकलें, फिर रणकपुर वादी में विश्राम करके लौटें।',
  },
];
