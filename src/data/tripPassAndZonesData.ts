export interface StayZoneProfile {
  id: 'bera' | 'perwa' | 'sena' | 'bisalpur' | 'jawai-bandh';
  nameEn: string;
  nameHi: string;
  taglineEn: string;
  taglineHi: string;
  lat: number;
  lng: number;
  damDistanceKm: number;
  nearestStationEn: string;
  nearestStationHi: string;
  leopardProximityEn: string;
  leopardProximityHi: string;
  damViewEn: string;
  damViewHi: string;
  roadAccessEn: string;
  roadAccessHi: string;
  crowdVibeEn: string;
  crowdVibeHi: string;
  bestForEn: string;
  bestForHi: string;
}

export const JAWAI_STAY_ZONES: StayZoneProfile[] = [
  {
    id: 'bera',
    nameEn: 'Bera',
    nameHi: 'बेरा',
    taglineEn: 'Classic leopard hill heartland & safari hub',
    taglineHi: 'प्रमुख लेपर्ड पहाड़ियाँ व सफारी केंद्र',
    lat: 25.0258,
    lng: 73.1782,
    damDistanceKm: 12,
    nearestStationEn: 'Jawai Bandh (11 km) · Mori Bera (7 km)',
    nearestStationHi: 'जवाई बांध (11 किमी) · मोरी बेरा (7 किमी)',
    leopardProximityEn: 'Very High — immediate granite hills & caves',
    leopardProximityHi: 'अत्यधिक निकट — पास ही प्रमुख ग्रेनाइट पहाड़ियाँ',
    damViewEn: '15–20 min drive to reservoir shore',
    damViewHi: 'जवाई बांध तट 15–20 मिनट की दूरी पर',
    roadAccessEn: 'Paved village link road; easy for sedans & SUVs',
    roadAccessHi: 'पक्की ग्रामीण सड़क; सेडान व एसयूवी दोनों के लिए सुगम',
    crowdVibeEn: 'Active safari belt with boutique camps & local guides',
    crowdVibeHi: 'सक्रिय सफारी क्षेत्र, प्रमुख कैंप व अनुभवी गाइड उपलब्ध',
    bestForEn: 'First-time visitors, wildlife photographers & boutique camps',
    bestForHi: 'पहली बार आने वाले यात्री, वाइल्डलाइफ फ़ोटोग्राफ़र व कैंप स्टे',
  },
  {
    id: 'perwa',
    nameEn: 'Perwa',
    nameHi: 'पेरवा',
    taglineEn: 'Secluded granite monoliths & quiet hillside camps',
    taglineHi: 'शांत ग्रेनाइट चट्टानें और एकांत पहाड़ी कैंप',
    lat: 25.0042,
    lng: 73.2265,
    damDistanceKm: 15,
    nearestStationEn: 'Falna Jn (24 km) · Mori Bera (10 km)',
    nearestStationHi: 'फालना जंक्शन (24 किमी) · मोरी बेरा (10 किमी)',
    leopardProximityEn: 'Very High — dramatic perched boulder sightings',
    leopardProximityHi: 'अत्यधिक निकट — ऊँची चट्टानों पर लेपर्ड दिखने के श्रेष्ठ स्पॉट',
    damViewEn: '20–25 min drive to dam embankment',
    damViewHi: 'बांध तट लगभग 20–25 मिनट की दूरी पर',
    roadAccessEn: 'Countryside tarmac + short unpaved camp tracks',
    roadAccessHi: 'ग्रामीण पक्की सड़क + कैंप तक छोटे कच्चे मार्ग',
    crowdVibeEn: 'Quiet, low-density wilderness atmosphere',
    crowdVibeHi: 'बेहद शांत और कम भीड़ वाला प्राकृतिक परिवेश',
    bestForEn: 'Serious wildlife photography, couples & peaceful retreats',
    bestForHi: 'गंभीर वाइल्डलाइफ फ़ोटोग्राफ़ी, कपल्स व एकांत पसंद यात्री',
  },
  {
    id: 'sena',
    nameEn: 'Sena',
    nameHi: 'सेना',
    taglineEn: 'Scenic Aravalli backdrop midway to Ranakpur',
    taglineHi: 'अरावली पृष्ठभूमि व रणकपुर मार्ग के करीब',
    lat: 25.1065,
    lng: 73.2238,
    damDistanceKm: 9,
    nearestStationEn: 'Falna Jn (18 km) · Jawai Bandh (14 km)',
    nearestStationHi: 'फालना जंक्शन (18 किमी) · जवाई बांध (14 किमी)',
    leopardProximityEn: 'High — open hill ridges & Devgiri approach',
    leopardProximityHi: 'उच्च — देवगिरी पहाड़ी व खुली चट्टान श्रृंखला के पास',
    damViewEn: '12–15 min to northern dam viewpoints',
    damViewHi: 'उत्तरी जवाई बांध व्यूपॉइंट 12–15 मिनट दूर',
    roadAccessEn: 'Good tarred rural roads connecting toward Falna & Ranakpur',
    roadAccessHi: 'फालना व रणकपुर की ओर जाने वाली अच्छी पक्की सड़कें',
    crowdVibeEn: 'Balanced rural serenity with sweeping sunsets',
    crowdVibeHi: 'संतुलित ग्रामीण शांति और खुला सूर्यास्त दृश्य',
    bestForEn: 'Families combining Jawai safari with Ranakpur / Kumbhalgarh',
    bestForHi: 'जवाई के साथ रणकपुर व कुंभलगढ़ घूमने वाले परिवार',
  },
  {
    id: 'bisalpur',
    nameEn: 'Bisalpur',
    nameHi: 'बिसलपुर',
    taglineEn: 'Reservoir shoreline, birding marshes & rural charm',
    taglineHi: 'जलाशय किनारा, प्रवासी पक्षी और शांत ग्रामीण जीवन',
    lat: 25.1341,
    lng: 73.1774,
    damDistanceKm: 11,
    nearestStationEn: 'Jawai Bandh (10 km) · Falna Jn (16 km)',
    nearestStationHi: 'जवाई बांध (10 किमी) · फालना जंक्शन (16 किमी)',
    leopardProximityEn: 'Moderate–High — 15–20 min drive to core hills',
    leopardProximityHi: 'मध्यम–उच्च — मुख्य पहाड़ियों तक 15–20 मिनट ड्राइव',
    damViewEn: 'Very Close — excellent winter migratory bird shore',
    damViewHi: 'बेहद करीब — सर्दियों में प्रवासी पक्षियों का प्रमुख तट',
    roadAccessEn: 'Easy paved access from Sumerpur–Falna corridor',
    roadAccessHi: 'सुमेरपुर–फालना मार्ग से आसान पक्की सड़क',
    crowdVibeEn: 'Calm village belt, fewer safari vehicles',
    crowdVibeHi: 'शांत गांव क्षेत्र, सफारी वाहनों की भीड़ कम',
    bestForEn: 'Birdwatchers, slow travelers & quiet farmstay families',
    bestForHi: 'पक्षी प्रेमी, स्लो ट्रैवलर्स व शांत फ़ार्मस्टे परिवार',
  },
  {
    id: 'jawai-bandh',
    nameEn: 'Jawai Bandh & Sumerpur',
    nameHi: 'जवाई बांध व सुमेरपुर',
    taglineEn: 'Direct rail hub, highway access, ATMs & budget stays',
    taglineHi: 'सीधा रेलवे स्टेशन, हाईवे, एटीएम और बजट होटल',
    lat: 25.1098,
    lng: 73.1282,
    damDistanceKm: 3,
    nearestStationEn: 'Jawai Bandh (1–3 km) · NH-62 Highway (7 km)',
    nearestStationHi: 'जवाई बांध स्टेशन (1–3 किमी) · NH-62 (7 किमी)',
    leopardProximityEn: 'Moderate — 15–20 min gypsy pick-up to Bera hills',
    leopardProximityHi: 'मध्यम — बेरा पहाड़ियों के लिए 15–20 मिनट जिप्सी पिकअप',
    damViewEn: 'Closest to main dam embankment & spillway gates',
    damViewHi: 'मुख्य बांध दीवार और 13 फाटकों के सबसे पास',
    roadAccessEn: 'Direct 4-lane NH-62 highway & railway connectivity',
    roadAccessHi: 'सीधा NH-62 हाईवे और रेलवे स्टेशन कनेक्टिविटी',
    crowdVibeEn: 'Town conveniences — fuel pumps, medical stores & dining',
    crowdVibeHi: 'सभी शहरी सुविधाएं — पेट्रोल पंप, मेडिकल व रेस्टोरेंट',
    bestForEn: 'Budget travelers, train arrivals & 1-day road-trippers',
    bestForHi: 'बजट यात्री, ट्रेन से आने वाले व 1-दिन रोड-ट्रिपर्स',
  },
];

export interface PassHighlightOption {
  id: string;
  en: string;
  hi: string;
}

export const TRIP_PASS_HIGHLIGHTS: PassHighlightOption[] = [
  { id: 'leopard-drive', en: 'Dawn Leopard Safari', hi: 'सुबह की लेपर्ड सफारी' },
  { id: 'dam-crocs', en: 'Jawai Dam Crocodile Shore', hi: 'जवाई बांध मगरमच्छ तट' },
  { id: 'devgiri', en: 'Devgiri Mata Hilltop Sunrise', hi: 'देवगिरी माता सूर्योदय' },
  { id: 'rabari-tea', en: 'Rabari Village Heritage Trail', hi: 'रबारी ग्रामीण विरासत' },
  { id: 'ranakpur', en: 'Ranakpur Marble Temple Loop', hi: 'रणकपुर जैन मंदिर यात्रा' },
  { id: 'stargazing', en: 'Bera Granite Night Sky', hi: 'बेरा रात्रि स्टारगेज़िंग' },
];
