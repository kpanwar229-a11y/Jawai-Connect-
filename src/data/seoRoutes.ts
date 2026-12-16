import { TOURISM_GUIDES, GENERIC_LANDSCAPE_IMAGES, getGuideBySlug } from './guides.ts';
import { getPublishedArticles, getArticleBySlug } from './articles.ts';
import { JAWAI_VILLAGES } from './villages.ts';
import { JAWAI_GALLERY_PHOTOS } from './gallery.ts';
import { COUNTRY_GUIDES, getCountryGuideBySlug } from './countryGuides.ts';
import { GUIDE_FAQS_BY_SLUG } from './guideFaqs.ts';

export interface RouteSeoData {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  ogLocale?: string;
  hreflangAlternates?: { hreflang: string; path: string }[];
  keywords: string;
  robots: string;
  lang: 'en' | 'hi';
  jsonLd: Record<string, unknown>;
}

export interface SitemapEntry {
  path: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  image?: string;
  imageTitle?: string;
  hreflangAlternates?: { hreflang: string; path: string }[];
}

export interface HomeFaqItem {
  questionEn: string;
  answerEn: string;
  questionHi: string;
  answerHi: string;
}

export const SITE_NAME = 'JAWAI CONNECT';
export const DEFAULT_PRODUCTION_ORIGIN = 'https://jawaiconnect.vercel.app';
export const DEFAULT_LOGO_IMAGE = '/logo.png';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';
export const DEFAULT_OG_IMAGE_ALT =
  'JAWAI CONNECT logo over sunrise view of Jawai Dam and granite hills in Pali, Rajasthan';
export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/jawaiconnect?fqnt=MXU3eGRyYW04NGRkOA==',
  facebook: 'https://www.facebook.com/share/14un8sqgvbQ/',
} as const;

export const JAWAI_CORE_KEYWORDS = [
  'Jawai Travel Guide',
  'Visit Jawai Rajasthan',
  'Jawai India Travel',
  'Jawai Rajasthan Tourism',
  'Jawai Wildlife Tourism',
  'Jawai Travel Experience',
  'Things to Do in Jawai',
  'Places to Visit in Jawai',
  'Jawai Holiday Guide',
  'Jawai Travel Tips',
  'Jawai Trip Planner',
  'Jawai Tourism Guide',
  'Jawai India Holiday',
  'Jawai Offbeat Travel',
  'Jawai Rajasthan Tour',
];

export const JAWAI_HASHTAGS: { tag: string; path: string }[] = [
  { tag: '#Jawai', path: '/guide/about-jawai' },
  { tag: '#JawaiDam', path: '/guide/jawai-dam-travel-guide' },
  { tag: '#JawaiDamWaterLevel', path: '/dam-status' },
  { tag: '#JawaiBandh', path: '/map?village=jawai-bandh' },
  { tag: '#JawaiLeopardSafari', path: '/guide/leopard-safari-guide' },
  { tag: '#BeraJawai', path: '/map?village=bera' },
  { tag: '#HowToReachJawai', path: '/guide/how-to-reach' },
  { tag: '#Jawai3DayItinerary', path: '/guide/jawai-3-day-itinerary' },
  { tag: '#JawaiInternationalTour', path: '/guide/international-travelers-jawai' },
  { tag: '#JawaiVsRanthambore', path: '/articles/jawai-vs-ranthambore-leopard-safari-rajasthan' },
  { tag: '#UdaipurToJodhpur', path: '/articles/udaipur-to-jodhpur-stopover-jawai-2-day-itinerary' },
  { tag: '#LuxuryTentedCampsRajasthan', path: '/articles/luxury-tented-camps-jawai-sujan-alternatives-boutique-stays' },
  { tag: '#OffbeatRajasthan', path: '/guide/international-travelers-jawai' },
  { tag: '#WhereToStayInJawai', path: '/trip-pass' },
  { tag: '#RabariHeritage', path: '/rabari-heritage' },
  { tag: '#JawaiHotels', path: '/guide/jawai-hotels-resorts-stay' },
  { tag: '#LuxuryResortsInJawai', path: '/guide/jawai-hotels-resorts-stay' },
  { tag: '#JawaiResorts', path: '/map?category=resorts' },
  { tag: '#JawaiSafariCamp', path: '/guide/jawai-safari-camps' },
  { tag: '#JawaiCamping', path: '/map?category=camping' },
  { tag: '#JawaiWildlifePhotography', path: '/guide/jawai-wildlife-guide' },
  { tag: '#JawaiRajasthan', path: '/guide/best-time-to-visit' },
  { tag: '#JawaiTourism', path: '/articles' },
  { tag: '#JawaiGallery', path: '/gallery' },
  { tag: '#JawaiTripPlanner', path: '/explore' },
  { tag: '#Rajasthan10DayItinerary', path: '/guide/rajasthan-10-day-itinerary-jawai' },
  { tag: '#UdaipurJawaiJodhpur', path: '/guide/udaipur-to-jawai-jodhpur-circuit' },
  { tag: '#RanthamboreAndJawai', path: '/guide/jaipur-ranthambore-jawai-wildlife-circuit' },
  { tag: '#RanakpurKumbhalgarh', path: '/guide/ranakpur-kumbhalgarh-jawai-heritage-route' },
  { tag: '#JaisalmerJodhpurJawai', path: '/guide/jodhpur-jaisalmer-jawai-desert-safari' },
  { tag: '#BestIndiaSafari', path: '/guide/jawai-vs-ranthambore-bandhavgarh-kabini' },
  { tag: '#India2WeekItinerary', path: '/guide/india-2-week-itinerary-golden-triangle-jawai' },
  { tag: '#SoloFemaleRajasthan', path: '/guide/solo-female-travel-rajasthan-jawai-safety' },
  { tag: '#LuxurySafariIndia', path: '/guide/luxury-safari-camps-india-jawai-alternatives' },
  { tag: '#ListYourHotelJawai', path: '/list-property' },
  { tag: '#PaliRajasthan', path: '/guide/nearby-villages' },
  { tag: '#JawaiConnect', path: '/' },
];

export const HOME_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Where is Jawai Dam located in Rajasthan?',
    answerEn:
      'Jawai Dam is located in Pali district of southern Rajasthan, India (25.0938° N, 73.1518° E), roughly 10 km from Sumerpur town, 145 km from Udaipur, and 165 km from Jodhpur.',
    questionHi: 'जवाई बांध राजस्थान में कहाँ स्थित है?',
    answerHi:
      'जवाई बांध दक्षिणी राजस्थान के पाली जिले में स्थित है (25.0938° N, 73.1518° E)। यह सुमेरपुर से लगभग 10 किमी, उदयपुर से 145 किमी और जोधपुर से 165 किमी दूर है।',
  },
  {
    questionEn: 'How can I find hotels, resorts, camps, or safari spots near Jawai?',
    answerEn:
      'Use the Live Map on JAWAI CONNECT to search by village name, category (Hotels, Resorts, Safari, Camping, Restaurants, Tourist Places), or click "Near Me" to discover publicly listed OpenStreetMap places around your location.',
    questionHi: 'जवाई के पास होटल, रिसॉर्ट, कैंप या सफारी स्थान कैसे खोजें?',
    answerHi:
      'JAWAI CONNECT के लाइव मैप पर गांव का नाम या श्रेणी (होटल, रिसॉर्ट, सफारी, कैंपिंग, रेस्टोरेंट, पर्यटन स्थल) चुनें, या "मेरे पास" बटन दबाकर OpenStreetMap पर उपलब्ध नज़दीकी स्थान देखें।',
  },
  {
    questionEn: 'What is the best time of year to visit Jawai?',
    answerEn:
      'October to March offers the most comfortable weather with cool mornings and mild afternoons, plus winter migratory birds at Jawai Dam from November to February. Monsoon (July–September) brings lush green hills.',
    questionHi: 'जवाई घूमने का सबसे अच्छा समय कौन सा है?',
    answerHi:
      'अक्टूबर से मार्च का समय सबसे आरामदायक होता है, जब सुबह ठंडी और दिन सुहावने रहते हैं। नवंबर से फरवरी के बीच जवाई बांध पर प्रवासी पक्षी भी देखे जा सकते हैं।',
  },
  {
    questionEn: 'Which railway station and airport are closest to Jawai?',
    answerEn:
      'Jawai Bandh (JWB) and Mori Bera (MOI) are the closest local stations, while Falna Junction (FA, ~20–30 km) is the main express train hub. The nearest airports are Udaipur (UDR) and Jodhpur (JDH).',
    questionHi: 'जवाई के सबसे नज़दीक कौन सा रेलवे स्टेशन और एयरपोर्ट है?',
    answerHi:
      'जवाई बांध (JWB) और मोरी बेरा (MOI) सबसे नज़दीकी स्टेशन हैं, जबकि फालना जंक्शन (FA, ~20–30 किमी) प्रमुख एक्सप्रेस हब है। निकटतम एयरपोर्ट उदयपुर (UDR) और जोधपुर (JDH) हैं।',
  },
  {
    questionEn: 'What is Jawai famous for — Jawai safari, leopard camps, Jawai station & wildlife?',
    answerEn:
      'Jawai (Jawai Bandh & Bera, Rajasthan) is renowned for granite-hill Jawai leopard sightings, open 4x4 Jawai safari drives, luxury Jawai safari camps, riverside Jawai hotels and resorts, and rich wildlife in Jawai including marsh crocodiles, striped hyenas, flamingos, and 100+ migratory bird species. Travelers arrive easily via Jawai station (Jawai Bandh JWB), Mori Bera, or Falna Junction from Udaipur, Jodhpur, Mount Abu, and Ahmedabad.',
    questionHi: 'जवाई किस लिए प्रसिद्ध है — जवाई सफारी, लेपर्ड कैंप, जवाई स्टेशन और वाइल्डलाइफ?',
    answerHi:
      'जवाई (जवाई बांध और बेरा, राजस्थान) ग्रेनाइट पहाड़ियों में जवाई लेपर्ड सफारी, लग्ज़री जवाई सफारी कैंप, जवाई होटल-रिसॉर्ट और समृद्ध वाइल्डलाइफ (तेंदुए, मगरमच्छ, प्रवासी फ्लेमिंगो व पक्षी) के लिए विश्व प्रसिद्ध है। यहाँ जवाई स्टेशन (JWB), मोरी बेरा या फालना जंक्शन से आसानी से पहुँचा जा सकता है।',
  },
  {
    questionEn: 'How can I check popular places near me, camping map, or railway station near me in Jawai?',
    answerEn:
      'Open the JAWAI CONNECT live Rajasthan travel map and tap "Near Me" to use your location and explore places nearby within a 10 km, 25 km, or 50 km radius—including the Bera village map, leopard camping map, nearest railway station (Jawai Bandh JWB, Mori Bera MOI, Falna FA), live map weather, and custom travel itinerary planner.',
    questionHi: 'जवाई में मेरे पास घूमने की जगहें, कैंपिंग मैप या नज़दीकी रेलवे स्टेशन कैसे देखें?',
    answerHi:
      'JAWAI CONNECT का लाइव राजस्थान ट्रैवल मैप खोलें और "मेरे पास" बटन दबाकर अपनी लाइव लोकेशन से 10 किमी, 25 किमी या 50 किमी के दायरे में गांव मैप, कैंपिंग मैप, नज़दीकी रेलवे स्टेशन (जवाई बांध, मोरी बेरा, फालना), लाइव मौसम और ट्रिप प्लानर देखें।',
  },
  {
    questionEn: 'What are Jawai leopard safari timings, cost structure & is Jawai safe for families?',
    answerEn:
      'Jawai leopard safaris run twice daily in 3-hour windows: roughly 5:30–9:00 AM (morning) and 3:30–6:30 PM (evening), shifting slightly by season. Unlike fenced tiger parks, there is no single central ticket gate—camps bundle private 4x4 Gypsy safaris or budget travelers hire authorized local drivers directly. Jawai is safe for families and children when staying inside vehicles during sightings and respecting wildlife distance.',
    questionHi: 'जवाई लेपर्ड सफारी का समय, खर्च और क्या यह परिवार के लिए सुरक्षित है?',
    answerHi:
      'जवाई लेपर्ड सफारी दिन में दो बार 3-3 घंटे चलती है: सुबह लगभग 5:30–9:00 बजे और शाम 3:30–6:30 बजे। यहाँ कोई एक केंद्रीय सरकारी गेट नहीं है—कैंप अपने पैकेज में 4x4 जिप्सी शामिल रखते हैं या बजट यात्री सीधे स्थानीय ऑपरेटर से जिप्सी बुक करते हैं। सफारी नियमों का पालन करने पर यह परिवार और बच्चों के लिए पूरी तरह सुरक्षित है।',
  },
  {
    questionEn: 'How can I check Jawai Dam water level today and spillway gate opening status?',
    answerEn:
      'Open the JAWAI CONNECT Dam Status & Live Safari Clock page (/dam-status) to see the 61.25 ft (7,327.5 MCFT) reservoir water gauge, live 13-gate spillway board, historical gate-opening years since 1957, and today’s golden hour & moon phase.',
    questionHi: 'जवाई बांध का आज का जलस्तर (फीट) और फाटक खुलने की जानकारी कैसे देखें?',
    answerHi:
      'JAWAI CONNECT के जवाई बांध जलस्तर पेज (/dam-status) पर 61.25 फीट (7,327.5 एमसीएफटी) क्षमता का गेज, 13 फाटकों का बोर्ड, 1957 से फाटक खुलने का इतिहास और आज का गोल्डन आवर व सफारी समय देखें।',
  },
  {
    questionEn: 'Where should I stay in Jawai — Bera vs Perwa vs Sena vs Sumerpur?',
    answerEn:
      'Bera and Perwa sit closest to core granite leopard hills and luxury tented camps; Sena offers peaceful heritage villages near Ranakpur; Bisalpur is ideal for reservoir birdwatching; and Jawai Bandh / Sumerpur along NH 62 offer the most practical budget hotels, homestays, ATMs, and railway access.',
    questionHi: 'जवाई में कहाँ रुकें — बेरा, पेरवा, सेणा, बिसलपुर या सुमेरपुर?',
    answerHi:
      'बेरा और पेरवा मुख्य लेपर्ड पहाड़ियों व लग्ज़री कैंप के सबसे पास हैं; सेणा शांत रबारी संस्कृति व रणकपुर मार्ग के लिए उत्तम है; बिसलपुर बांध व पक्षी-दर्शन के लिए श्रेष्ठ है; और जवाई बांध व सुमेरपुर (NH 62) बजट होटल, होमस्टे, एटीएम और रेलवे स्टेशन के लिए सबसे सुविधाजनक हैं।',
  },
  {
    questionEn: 'Jawai vs Ranthambore — where is the best place to see leopards in India?',
    answerEn:
      'While Ranthambore is famed for Bengal tigers in fenced forest zones, Jawai and Bera Leopard Hills in Rajasthan are widely considered the best place to see wild leopards in India. Open granite boulder ridges, uncrowded private 4x4 safaris, and peaceful coexistence with the Rabari tribe make Jawai a top choice for wildlife photography tours in Rajasthan.',
    questionHi: 'जवाई बनाम रणथंभौर — भारत में लेपर्ड सफारी के लिए कौन सा स्थान बेहतर है?',
    answerHi:
      'जहाँ रणथंभौर बाघों (टाइगर) के लिए प्रसिद्ध है, वहीं राजस्थान की जवाई और बेरा ग्रेनाइट पहाड़ियाँ खुले में तेंदुए (लेपर्ड) देखने और वाइल्डलाइफ फोटोग्राफी के लिए भारत के सर्वश्रेष्ठ स्थानों में गिनी जाती हैं।',
  },
  {
    questionEn: 'Can I visit Jawai as a stopover between Udaipur and Jodhpur on a Rajasthan itinerary?',
    answerEn:
      'Yes—Jawai sits midway between Udaipur (145 km / ~3–3.5 hrs via Ranakpur Jain Temple) and Jodhpur (165 km / ~3–3.5 hrs via NH 62), making a 2-night leopard safari and luxury tented camp stopover the easiest off-the-beaten-path addition to a 2-week Rajasthan itinerary.',
    questionHi: 'क्या उदयपुर से जोधपुर की यात्रा के बीच जवाई में रुकना आसान है?',
    answerHi:
      'हाँ — जवाई उदयपुर (रणकपुर होकर ~145 किमी / 3–3.5 घंटे) और जोधपुर (NH 62 होकर ~165 किमी / 3–3.5 घंटे) के ठीक बीच में स्थित है, जिससे 2 रात का सफारी स्टॉपओवर बेहद सुविधाजनक बन जाता है।',
  },
  {
    questionEn: 'Is Jawai safe for international & solo female travelers, and is Jawai open in monsoon?',
    answerEn:
      'Yes. Rural communities around Bera, Perwa, and Sena are welcoming and calm, and stays arrange private airport/rail transfers and guided 4x4 drives. Unlike fenced tiger parks that shut during rains, Jawai stays open in monsoon (July–September), while November to February offers cool winter weather (6–28°C), high leopard visibility, and migratory flamingos at Jawai Dam.',
    questionHi: 'क्या जवाई विदेशी व सोलो महिला यात्रियों के लिए सुरक्षित है, और क्या यह मानसून में खुला रहता है?',
    answerHi:
      'हाँ — बेरा, पेरवा और सेणा के ग्रामीण क्षेत्र सुरक्षित व शांत हैं, और कई टाइगर पार्कों के विपरीत जवाई मानसून (जुलाई–सितंबर) में भी खुला रहता है। नवंबर से फ़रवरी के बीच ठंडे मौसम में लेपर्ड और जवाई बांध पर प्रवासी फ्लेमिंगो दोनों देखे जा सकते हैं।',
  },
  {
    questionEn: 'Does JAWAI CONNECT process hotel or safari bookings?',
    answerEn:
      'No. JAWAI CONNECT is an independent informational tourism directory powered by public OpenStreetMap data. We do not accept online payments, quote room tariffs, or guarantee availability—always confirm details directly with the establishment.',
    questionHi: 'क्या JAWAI CONNECT पर होटल या सफारी की बुकिंग होती है?',
    answerHi:
      'नहीं। JAWAI CONNECT सार्वजनिक OpenStreetMap डेटा पर आधारित एक स्वतंत्र सूचनात्मक पर्यटन डायरेक्टरी है। हम ऑनलाइन भुगतान या बुकिंग नहीं लेते—कृपया जानकारी की पुष्टि सीधे संबंधित स्थान से करें।',
  },
];

export const DAM_STATUS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'What is the full water level capacity of Jawai Dam in feet and MCFT?',
    answerEn:
      'Jawai Dam’s full reservoir level (FRL) is 61.25 feet, which corresponds to a total storage capacity of approximately 7,327.5 million cubic feet (MCFT).',
    questionHi: 'जवाई बांध की पूर्ण भराव क्षमता कितने फीट और एमसीएफटी है?',
    answerHi:
      'जवाई बांध का पूर्ण जलस्तर (FRL) 61.25 फीट है, जिसमें लगभग 7,327.5 एमसीएफटी पानी की कुल भंडारण क्षमता है।',
  },
  {
    questionEn: 'How many gates does Jawai Dam have and when do they open?',
    answerEn:
      'Jawai Dam has 13 steel spillway gates. Irrigation Department engineers open them during heavy July–September monsoon seasons when inflow from the Aravalli hills and Sai Dam feeder tunnel pushes the level close to 60–61.25 feet.',
    questionHi: 'जवाई बांध में कितने फाटक हैं और वे कब खुलते हैं?',
    answerHi:
      'जवाई बांध में कुल 13 स्पिलवे फाटक हैं। जुलाई–सितंबर मानसून में अरावली कैचमेंट और सेई बांध सुरंग से लगातार पानी आने पर जब स्तर 60–61.25 फीट के करीब पहुँचता है, तब सिंचाई विभाग सुरक्षित निकासी के लिए फाटक खोलता है।',
  },
  {
    questionEn: 'What are today’s Jawai leopard safari timings and best golden hour?',
    answerEn:
      'Morning safaris start around 30 minutes before sunrise and run for ~3 hours, while evening drives start ~2.5 hours before sunset. The live Safari Clock above updates automatically for Jawai Dam’s exact GPS coordinates (25.0938° N, 73.1518° E).',
    questionHi: 'आज की जवाई लेपर्ड सफारी का समय और गोल्डन आवर क्या है?',
    answerHi:
      'सुबह की सफारी सूर्योदय से लगभग 30 मिनट पहले शुरू होकर ~3 घंटे चलती है, और शाम की सफारी सूर्यास्त से ~2.5 घंटे पहले शुरू होती है। ऊपर दी गई लाइव सफारी घड़ी जवाई बांध के सटीक जीपीएस के अनुसार प्रतिदिन अपडेट होती है।',
  },
  {
    questionEn: 'Which river is Jawai Dam built on, and what is the entry fee?',
    answerEn:
      'Jawai Dam is built across the Jawai River (a tributary of the Luni River) near Sumerpur in Pali district, Rajasthan. Public scenic viewpoints along the embankment are free to visit during daylight hours.',
    questionHi: 'जवाई बांध किस नदी पर बना है और क्या यहाँ कोई एंट्री फीस है?',
    answerHi:
      'जवाई बांध राजस्थान के पाली ज़िले में सुमेरपुर के पास जवाई नदी (लूनी की सहायक नदी) पर बना है। बांध के सार्वजनिक व्यूपॉइंट्स घूमने के लिए बिल्कुल मुफ़्त हैं।',
  },
  {
    questionEn: 'What is the distance to Jawai Dam from Udaipur, Jodhpur, and Ajmer?',
    answerEn:
      'Jawai Dam is ~10 km from Sumerpur, ~25 km from Falna Railway Station, ~145 km (3–3.5 hrs) from Udaipur, ~165 km (3–3.5 hrs) from Jodhpur, and ~240 km (4–4.5 hrs) from Ajmer via Pali on NH 62.',
    questionHi: 'उदयपुर, जोधपुर और अजमेर से जवाई बांध की दूरी कितनी है?',
    answerHi:
      'जवाई बांध सुमेरपुर से ~10 किमी, फालना स्टेशन से ~25 किमी, उदयपुर से ~145 किमी, जोधपुर से ~165 किमी और अजमेर से ~240 किमी (NH 62 होकर) दूर है।',
  },
];

export const TRIP_PASS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Which area is best to stay in Jawai: Bera, Perwa, Sena, Bisalpur, or Sumerpur?',
    answerEn:
      'Choose Bera for marquee luxury leopard camps right beside granite hills, Perwa for quieter photography drives, Sena for heritage village stays near Ranakpur, Bisalpur for dam birdwatching, and Jawai Bandh / Sumerpur for budget hotels and train access.',
    questionHi: 'जवाई में रुकने के लिए सबसे अच्छा ज़ोन कौन सा है: बेरा, पेरवा, सेणा, बिसलपुर या सुमेरपुर?',
    answerHi:
      'लग्ज़री लेपर्ड कैंप के लिए बेरा, शांत वाइल्डलाइफ फ़ोटोग्राफ़ी के लिए पेरवा, ग्रामीण विरासत व रणकपुर मार्ग के लिए सेणा, बांध व पक्षियों के लिए बिसलपुर, और बजट होटल व रेलवे सुविधा के लिए जवाई बांध/सुमेरपुर सबसे बेहतर हैं।',
  },
  {
    questionEn: 'Are there budget hotels and homestays near Jawai Dam?',
    answerEn:
      'Yes. Sumerpur (10 km from Jawai Dam on NH 62), Jawai Bandh village, and local homestays around Bera and Sena offer budget-friendly rooms with easy access to ATMs, fuel pumps, and 4x4 safari drivers.',
    questionHi: 'क्या जवाई बांध के पास बजट होटल और होमस्टे उपलब्ध हैं?',
    answerHi:
      'हाँ। जवाई बांध से 10 किमी दूर सुमेरपुर (NH 62), जवाई बांध गाँव और बेरा-सेणा के स्थानीय होमस्टे बजट यात्रियों के लिए किफ़ायती कमरे, एटीएम और सफारी सुविधा प्रदान करते हैं।',
  },
  {
    questionEn: 'Is the Jawai Safari Trip Pass PNG free to download and share?',
    answerEn:
      'Yes—you can customize your name, dates, stay zone, and highlights and download a crisp 1080×1920 Instagram Story or 1080×1350 Pinterest PNG card completely free, right in your browser.',
    questionHi: 'क्या जवाई सफारी ट्रिप पास PNG डाउनलोड करना बिल्कुल मुफ़्त है?',
    answerHi:
      'हाँ — आप अपना नाम, तारीख, स्टे ज़ोन और हाइलाइट्स चुनकर इंस्टाग्राम स्टोरी (1080×1920) या पिनटेरेस्ट (1080×1350) के लिए हाई-रेज़ॉल्यूशन PNG कार्ड बिल्कुल मुफ़्त डाउनलोड कर सकते हैं।',
  },
];

export const RABARI_HERITAGE_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Why don’t leopards attack the Rabari (Raika) people in Jawai?',
    answerEn:
      'For centuries, Jawai’s Rabari herders have revered leopards as guardians of local hill shrines like Devgiri Mata and never retaliate when stray livestock is lost. This non-hostile tolerance created one of the world’s rarest peaceful human-leopard coexistence landscapes.',
    questionHi: 'जवाई में तेंदुए रबारी (राइका) समाज के लोगों पर हमला क्यों नहीं करते?',
    answerHi:
      'सदियों से जवाई के रबारी पशुपालक तेंदुओं को देवगिरी माता जैसे पहाड़ी मंदिरों का रक्षक मानते आए हैं और कभी प्रतिशोध नहीं लेते। इसी सहिष्णुता ने दुनिया के सबसे दुर्लभ शांत मानव-लेपर्ड सह-अस्तित्व को जन्म दिया है।',
  },
  {
    questionEn: 'What local language is spoken in Jawai, Bera, and Pali district?',
    answerEn:
      'Residents around Jawai speak Marwari (specifically the Godwari dialect) alongside Hindi. Greeting locals with "Khamma Ghani" (खम्मा घणी) or "Ram Ram Sa" (राम राम सा) is warmly welcomed.',
    questionHi: 'जवाई, बेरा और पाली ज़िले में कौन सी स्थानीय भाषा बोली जाती है?',
    answerHi:
      'जवाई और पाली क्षेत्र में हिंदी के साथ मारवाड़ी (विशेष रूप से गोड़वाड़ी बोली) बोली जाती है। स्थानीय लोगों से "खम्मा घणी" या "राम राम सा" कहकर अभिवादन करना बहुत सम्मानजनक माना जाता है।',
  },
  {
    questionEn: 'What village etiquette should tourists follow when visiting Rabari settlements?',
    answerEn:
      'Drive slowly past sheep and camel herds to avoid dust, ask permission before taking portraits of Rabari elders or women, dress modestly near hillside temples, and avoid playing loud music.',
    questionHi: 'रबारी गाँवों में घूमते समय यात्रियों को किन बातों का ध्यान रखना चाहिए?',
    answerHi:
      'भेड़-बकरी व ऊँट के झुंड के पास गाड़ी धीमी चलाएँ, स्थानीय लोगों की फ़ोटो लेने से पहले अनुमति लें, पहाड़ी मंदिरों के पास शालीन वस्त्र पहनें और तेज़ संगीत न बजाएँ।',
  },
];

export const SIGHTINGS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Why does JAWAI CONNECT only show hill zones instead of exact leopard GPS locations?',
    answerEn:
      'Publishing exact den or rock coordinates attracts too many safari vehicles to one hill and stresses mothers with cubs. Sharing only broad hill zones (Bera, Perwa, Sena, Kambeshwar, Devgiri, Jawai Dam) helps travelers plan responsibly while keeping Jawai’s wildlife safe.',
    questionHi: 'JAWAI CONNECT पर सटीक लेपर्ड GPS लोकेशन की जगह केवल पहाड़ी ज़ोन क्यों दिखाए जाते हैं?',
    answerHi:
      'सटीक गुफा या चट्टान का GPS देने से एक ही स्थान पर ज़्यादा गाड़ियाँ जमा हो जाती हैं, जिससे तेंदुओं और शावकों को तनाव होता है। केवल बड़े ज़ोन (बेरा, पेरवा, सेणा, कांबेश्वर, देवगिरी, बांध किनारा) दिखाने से वन्यजीव सुरक्षित रहते हैं।',
  },
  {
    questionEn: 'Are Jawai leopard sightings better in the morning or evening safari?',
    answerEn:
      'Both sessions are productive: winter mornings (6:00–9:00 AM) often catch leopards basking on sunlit granite boulders, while evenings (3:30–6:30 PM) bring movement across hill ledges and dramatic golden-hour silhouettes.',
    questionHi: 'जवाई में लेपर्ड साइटिंग सुबह की सफारी में ज़्यादा होती है या शाम को?',
    answerHi:
      'दोनों समय अच्छे रहते हैं: सर्दियों की सुबह (6:00–9:00 बजे) तेंदुए धूप सेंकते हुए चट्टानों पर दिखते हैं, जबकि शाम (3:30–6:30 बजे) पहाड़ी रास्तों पर सक्रियता और गोल्डन-आवर के शानदार दृश्य मिलते हैं।',
  },
  {
    questionEn: 'Who can post a sighting on the Jawai Wildlife Sightings Board?',
    answerEn:
      'Any traveler, wildlife photographer, local Gypsy driver, or camp host can sign in with Google and submit a recent zone-wise observation. Entries are reviewed briefly by our admin to prevent spam before appearing publicly.',
    questionHi: 'जवाई वाइल्डलाइफ साइटिंग्स बोर्ड पर कौन रिपोर्ट दर्ज कर सकता है?',
    answerHi:
      'कोई भी यात्री, फ़ोटोग्राफ़र, स्थानीय जिप्सी ड्राइवर या कैंप होस्ट Google से साइन इन करके हालिया ज़ोन-वार साइटिंग भेज सकता है। स्पैम रोकने के लिए एडमिन जाँच के बाद यह लाइव होती है।',
  },
];

export const DRIVERS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Does JAWAI CONNECT charge any commission or booking fee for local Gypsy drivers?',
    answerEn:
      'No—0% commission always. You call or message the local driver or village naturalist directly on WhatsApp and agree on timings, pickup location, and fair local rates with no middlemen.',
    questionHi: 'क्या JAWAI CONNECT स्थानीय जिप्सी ड्राइवरों से कोई कमीशन या बुकिंग शुल्क लेता है?',
    answerHi:
      'नहीं — यह हमेशा 0% कमीशन है। आप सीधे ड्राइवर या ग्राम गाइड को कॉल या व्हाट्सऐप करके समय, पिकअप और किराया बिना किसी बिचौलिए के तय करते हैं।',
  },
  {
    questionEn: 'Can I book a private 4x4 Gypsy safari if I am staying in Sumerpur or a budget hotel?',
    answerEn:
      'Yes. Travelers staying at budget hotels in Sumerpur, Jawai Bandh, or local homestays regularly hire local 4x4 Gypsy drivers from Bera, Sena, or Jawai Bandh directly for morning and evening 3-hour safari drives.',
    questionHi: 'क्या सुमेरपुर या बजट होटल में रुकने वाले यात्री भी निजी 4x4 जिप्सी सफारी बुक कर सकते हैं?',
    answerHi:
      'हाँ। सुमेरपुर, जवाई बांध या स्थानीय होमस्टे में ठहरने वाले यात्री बेरा, सेणा या जवाई बांध के स्थानीय 4x4 जिप्सी ड्राइवरों से सीधे सुबह और शाम की 3-घंटे की सफारी बुक कर सकते हैं।',
  },
  {
    questionEn: 'How can a local Jawai Gypsy driver or naturalist register on this directory?',
    answerEn:
      'Sign in with Google on this page, fill in your village base, vehicle model, languages spoken, and mobile number, and submit free. Once verified by our admin, your direct Call & WhatsApp card appears publicly.',
    questionHi: 'स्थानीय जवाई जिप्सी ड्राइवर या ग्राम गाइड इस डायरेक्टरी में कैसे जुड़ सकते हैं?',
    answerHi:
      'इसी पेज पर Google से साइन इन करके अपना गाँव, वाहन मॉडल, भाषाएँ और मोबाइल नंबर भरें और मुफ़्त सबमिट करें। एडमिन सत्यापन के बाद आपका सीधा कॉल और व्हाट्सऐप कार्ड लाइव हो जाएगा।',
  },
];

export const EXPLORE_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How much does a 3-day Jawai leopard safari trip cost in USD, GBP, or AUD?',
    answerEn:
      'A 3-day Jawai trip typically averages $170–$265 USD (£135–£210 / ₹14,000–₹22,000) for budget stays plus private 4x4 drives, $385–$700 USD for boutique granite-hill lodges, or $1,150+ USD for all-inclusive luxury tented camps.',
    questionHi: '3 दिन की जवाई लेपर्ड सफारी यात्रा का खर्च रुपये और डॉलर में कितना आता है?',
    answerHi:
      'बजट होटल व लोकल सफारी के साथ 3 दिन का खर्च लगभग ₹14,000–₹22,000, बुटीक रिसॉर्ट के साथ ₹32,000–₹58,000, और ऑल-इनक्लूसिव लग्ज़री टेंट कैंप के लिए ₹95,000+ होता है।',
  },
  {
    questionEn: 'What is the ideal 3-day Jawai itinerary from Udaipur or Jodhpur?',
    answerEn:
      'Day 1: Arrive via Ranakpur Jain Temple or NH 62 and take a sunset granite-hill 4x4 safari. Day 2: Morning leopard tracking in Bera/Perwa plus afternoon Jawai Dam crocodile & flamingo spotting. Day 3: Sunrise hill viewpoint and Rabari village walk before departure.',
    questionHi: 'उदयपुर या जोधपुर से 3 दिन का सबसे अच्छा जवाई यात्रा कार्यक्रम क्या है?',
    answerHi:
      'पहला दिन: रणकपुर या NH 62 से पहुँचकर शाम की 4x4 लेपर्ड सफारी। दूसरा दिन: बेरा/पेरवा में सुबह की सफारी और दोपहर बाद जवाई बांध पर मगरमच्छ व पक्षी दर्शन। तीसरा दिन: सूर्योदय व्यूपॉइंट व रबारी गाँव की सैर।',
  },
  {
    questionEn: 'Which months offer the best leopard sightings and weather in Jawai?',
    answerEn:
      'October to March gives cool 8–28°C days, peak winter flamingos (Nov–Feb), and active morning leopard basking on granite boulders. Summer (Apr–Jun) brings higher waterhole sightings, while Jawai remains open during Monsoon (Jul–Sep).',
    questionHi: 'जवाई में लेपर्ड सफारी और मौसम के लिए कौन से महीने सबसे बेहतर हैं?',
    answerHi:
      'अक्टूबर से मार्च सबसे सुहावना मौसम (8–28°C) रहता है और नवंबर–फरवरी में फ्लेमिंगो पक्षी भी दिखते हैं। गर्मियों में जलस्रोतों के पास और मानसून (जुलाई–सितंबर) में भी जवाई सफारी खुली रहती है।',
  },
];

export const MAP_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How does the "Near Me" search work on the JAWAI CONNECT Live Map?',
    answerEn:
      'Tap "Near Me" to center the OpenStreetMap explorer on your current GPS location (or pick a village like Bera, Perwa, Sena, or Sumerpur) and filter publicly listed hotels, resorts, safari camps, restaurants, and railway stations within 10–50 km.',
    questionHi: 'JAWAI CONNECT लाइव मैप पर "मेरे पास" (Near Me) खोज कैसे काम करती है?',
    answerHi:
      '"मेरे पास" बटन दबाने पर मैप आपकी वर्तमान GPS लोकेशन (या चुने गए गाँव जैसे बेरा, पेरवा, सेणा, सुमेरपुर) से 10–50 किमी दायरे के होटल, रिसॉर्ट, कैंप, रेस्टोरेंट और स्टेशन दिखाता है।',
  },
  {
    questionEn: 'How far are Sumerpur and Falna Railway Station from Jawai Dam?',
    answerEn:
      'Sumerpur town (ATMs, fuel pumps, and budget stays) is ~10 km from Jawai Dam, Jawai Bandh station (JWB) is ~4 km, and Falna Junction (FA) express rail hub is ~25 km away.',
    questionHi: 'सुमेरपुर और फालना रेलवे स्टेशन जवाई बांध से कितनी दूर हैं?',
    answerHi:
      'जवाई बांध से सुमेरपुर (एटीएम व बजट होटल) लगभग 10 किमी, जवाई बांध स्टेशन (JWB) ~4 किमी और फालना जंक्शन (FA) एक्सप्रेस स्टेशन ~25 किमी दूर है।',
  },
  {
    questionEn: 'How can hotel or safari camp owners add their property to this map?',
    answerEn:
      'Use our free List Your Property form (/list-property) to submit verified location details or claim an existing OpenStreetMap entry and receive direct tourist calls and WhatsApp leads with 0% commission.',
    questionHi: 'होटल या सफारी कैंप मालिक इस मैप पर अपनी प्रॉपर्टी मुफ़्त कैसे जोड़ सकते हैं?',
    answerHi:
      'आप "प्रॉपर्टी लिस्ट करें" (/list-property) फ़ॉर्म से मुफ़्त लिस्टिंग सबमिट कर सकते हैं या अपनी मौजूदा OpenStreetMap एंट्री क्लेम करके 0% कमीशन पर सीधे कॉल/व्हाट्सऐप बुकिंग पा सकते हैं।',
  },
];

export const DAY_TRIPS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'How far is Ranakpur Jain Temple from Jawai Dam and Bera?',
    answerEn:
      'Ranakpur Chaumukha Jain Temple is roughly 45 km (1 hour by road) east of Jawai Dam through scenic Aravalli foothills—making it an ideal half-day excursion or en-route stop between Udaipur and Jawai.',
    questionHi: 'जवाई बांध और बेरा से रणकपुर जैन मंदिर कितनी दूर है?',
    answerHi:
      'रणकपुर चौमुखा जैन मंदिर जवाई बांध से लगभग 45 किमी (लगभग 1 घंटे की ड्राइव) दूर है और उदयपुर–जवाई मार्ग पर सबसे प्रमुख दर्शनीय स्थल है।',
  },
  {
    questionEn: 'Can you visit Kumbhalgarh Fort and Ranakpur in one day trip from Jawai?',
    answerEn:
      'Yes—leave Jawai around 8:00 AM, visit Ranakpur Jain Temple (45 km) in the morning, continue up the Aravalli ghat road to UNESCO-listed Kumbhalgarh Fort (80 km from Jawai), and return in time for an evening safari or sunset tea.',
    questionHi: 'क्या जवाई से एक दिन में रणकपुर मंदिर और कुंभलगढ़ किला दोनों घूमे जा सकते हैं?',
    answerHi:
      'हाँ — सुबह 8 बजे निकलकर पहले रणकपुर जैन मंदिर (45 किमी) और फिर अरावली घाटी होते हुए यूनेस्को कुंभलगढ़ किला (80 किमी) देखकर शाम तक जवाई लौटा जा सकता है।',
  },
  {
    questionEn: 'Which hill temples are closest to Bera and Jawai Bandh?',
    answerEn:
      'Devgiri Mata cave shrine (right inside the granite boulder hills), Kambeshwar Mahadev hill temple, and Abhinav Mahaveer Dham near Sumerpur are all within 15–30 minutes of Jawai Bandh.',
    questionHi: 'बेरा और जवाई बांध के सबसे पास कौन से पहाड़ी मंदिर स्थित हैं?',
    answerHi:
      'ग्रेनाइट चट्टानों में बसा देवगिरी माता मंदिर, कांबेश्वर महादेव पहाड़ी मंदिर और सुमेरपुर के पास अभिनव महावीर धाम जवाई बांध से 15–30 मिनट की दूरी पर हैं।',
  },
];

export const ESSENTIALS_FAQS: HomeFaqItem[] = [
  {
    questionEn: 'Where are the nearest ATMs, fuel stations, and hospitals to Jawai Dam?',
    answerEn:
      'Full ATM networks (SBI, HDFC, ICICI), petrol/diesel pumps, pharmacies, and clinics are located in Sumerpur (~10 km from Jawai Dam on NH 62) and Falna (~25 km). Carry modest cash INR for small village tea stalls and driver tips.',
    questionHi: 'जवाई बांध के सबसे नज़दीक एटीएम, पेट्रोल पंप और अस्पताल कहाँ हैं?',
    answerHi:
      'जवाई बांध से ~10 किमी दूर सुमेरपुर (NH 62) और ~25 किमी दूर फालना में बैंक एटीएम, पेट्रोल पंप, दवा दुकानें और अस्पताल उपलब्ध हैं। गाँवों के लिए थोड़ा नकद साथ रखें।',
  },
  {
    questionEn: 'What camera lens works best for Jawai leopard photography?',
    answerEn:
      'A 100–400mm or 150–600mm telephoto zoom is ideal for leopards perched on distant granite ridges, paired with a 24–70mm wide lens for Jawai Dam sunrises and Rabari pastoral scenes. Keep ISO flexible for pre-dawn golden light.',
    questionHi: 'जवाई में लेपर्ड फ़ोटोग्राफ़ी के लिए कौन सा कैमरा लेंस सबसे सही रहता है?',
    answerHi:
      'ग्रेनाइट पहाड़ियों पर दूर बैठे तेंदुओं के लिए 100–400mm या 150–600mm टेलीफ़ोटो लेंस और जवाई बांध के सूर्योदय के लिए 24–70mm वाइड लेंस सबसे उपयुक्त है।',
  },
  {
    questionEn: 'What clothes should I pack for a winter Jawai safari?',
    answerEn:
      'Winter open-top 4x4 Gypsy mornings (Dec–Feb) drop to 6–10°C with wind chill—pack a warm windproof jacket, fleece mid-layer, beanie, scarf, sunglasses, and neutral-toned comfortable walking shoes.',
    questionHi: 'सर्दियों की जवाई जिप्सी सफारी के लिए कौन से कपड़े पैक करने चाहिए?',
    answerHi:
      'दिसंबर–फरवरी में सुबह की ओपन जिप्सी सफारी के दौरान तापमान 6–10°C तक गिर जाता है—विंडप्रूफ जैकेट, गर्म स्वेटर, टोपी, स्कार्फ, धूप का चश्मा और आरामदायक जूते ज़रूर रखें।',
  },
];

function buildFaqPageNode(faqs: HomeFaqItem[], lang: 'en' | 'hi') {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: lang === 'hi' ? faq.questionHi : faq.questionEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: lang === 'hi' ? faq.answerHi : faq.answerEn,
      },
    })),
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildAbsoluteUrl(origin: string, pathOrUrl: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
}

const INTERNATIONAL_HREFLANGS = ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU', 'x-default'] as const;

const INTERNATIONAL_TARGET_COUNTRIES = [
  { '@type': 'Country', name: 'United States' },
  { '@type': 'Country', name: 'United Kingdom' },
  { '@type': 'Country', name: 'Canada' },
  { '@type': 'Country', name: 'Australia' },
  { '@type': 'Country', name: 'New Zealand' },
  { '@type': 'Country', name: 'Germany' },
  { '@type': 'Country', name: 'France' },
  { '@type': 'Country', name: 'Netherlands' },
];

const INTERNATIONAL_AUDIENCE_NODE = {
  '@type': 'Audience',
  audienceType: 'International Wildlife & Luxury Travelers (USA, UK, Canada, Australia & Europe)',
  geographicArea: INTERNATIONAL_TARGET_COUNTRIES,
};

function buildOrganizationNode(origin: string) {
  return {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    alternateName: ['Jawai Connect', 'Jawai Rajasthan International Travel Guide'],
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: buildAbsoluteUrl(origin, DEFAULT_LOGO_IMAGE),
      width: 512,
      height: 512,
    },
    image: buildAbsoluteUrl(origin, DEFAULT_OG_IMAGE),
    description:
      'Independent international English travel guide and live safari map for overseas travelers from the USA, UK, Canada, Australia, and Europe visiting Jawai, Rajasthan.',
    knowsLanguage: ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'],
    areaServed: INTERNATIONAL_TARGET_COUNTRIES,
    audience: INTERNATIONAL_AUDIENCE_NODE,
    sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook],
  };
}

function buildBreadcrumbList(origin: string, items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildAbsoluteUrl(origin, item.path),
    })),
  };
}

function countWords(blocks: { heading?: string; paragraphs: string[]; bullets?: string[] }[]): number {
  const text = blocks
    .map((b) => [b.heading || '', ...b.paragraphs, ...(b.bullets || [])].join(' '))
    .join(' ');
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function getRouteSeoData(
  pathname: string,
  origin: string,
  lang: 'en' | 'hi' = 'en',
  now: Date = new Date()
): RouteSeoData {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const normalized =
    !pathname || pathname === '/'
      ? '/'
      : pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;

  const orgNode = buildOrganizationNode(cleanOrigin);
  const inLanguage = 'en';
  const publishedArticles = getPublishedArticles(now);

  // 1. Home Page (Primary Keyword: Jawai Dam & Leopard Safari Guide)
  if (normalized === '/') {
    const title = 'Jawai Safari & Dam India (2026): Luxury Camps, Map & Costs';
    const description =
      'International guide to Jawai, Rajasthan (India): private 4x4 leopard safaris ($45+), luxury tented camps, Jawai Dam level, Udaipur–Jodhpur route & free map.';
    const combinedKeywords = JAWAI_CORE_KEYWORDS.join(', ');

    return {
      title,
      description,
      canonicalPath: '/',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: combinedKeywords,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebSite',
            '@id': `${cleanOrigin}/#website`,
            name: SITE_NAME,
            alternateName: ['Jawai Connect', 'jawaiconnect.vercel.app'],
            url: `${cleanOrigin}/`,
            description,
            keywords: combinedKeywords,
            inLanguage: ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'],
            audience: INTERNATIONAL_AUDIENCE_NODE,
            publisher: { '@id': `${cleanOrigin}/#organization` },
            potentialAction: {
              '@type': 'SearchAction',
              target: `${cleanOrigin}/map?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@type': 'TouristDestination',
            '@id': `${cleanOrigin}/#destination`,
            name: 'Jawai, Rajasthan',
            alternateName: [
              'Jawai',
              'Jawai Bandh',
              'Jawai Dam',
              'Bera Jawai',
              'Jawai Leopard Reserve',
              'Jawai Leopard Hills',
              'Jawai Wildlife Area',
              'Jawai Safari Rajasthan',
            ],
            description:
              'Granite hill landscape and Jawai Dam reservoir in Rajasthan, India, celebrated globally for private 4x4 leopard safaris, luxury tented camps, marsh crocodiles, winter migratory birds, and peaceful Rabari coexistence.',
            touristType: [
              'International Wildlife Travelers',
              'Luxury Safari Guests from USA, UK, Canada, Australia & Europe',
              'Wildlife Photographers',
            ],
            audience: INTERNATIONAL_AUDIENCE_NODE,
            keywords: JAWAI_CORE_KEYWORDS.join(', '),
            url: `${cleanOrigin}/`,
            image: buildAbsoluteUrl(cleanOrigin, GENERIC_LANDSCAPE_IMAGES.damHero),
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 25.0938,
              longitude: 73.1518,
            },
            containedInPlace: {
              '@type': 'AdministrativeArea',
              name: 'Pali District, Rajasthan, India',
            },
            containsPlace: JAWAI_VILLAGES.map((v) => ({
              '@type': 'Place',
              name: `${v.name}, Jawai, Rajasthan`,
              description: v.summary,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: v.lat,
                longitude: v.lng,
              },
            })),
          },
          {
            '@type': 'FAQPage',
            mainEntity: HOME_FAQS.map((faq) => ({
              '@type': 'Question',
              name: lang === 'hi' ? faq.questionHi : faq.questionEn,
              acceptedAnswer: {
                '@type': 'Answer',
                text: lang === 'hi' ? faq.answerHi : faq.answerEn,
              },
            })),
          },
        ],
      },
    };
  }

  // 2. Live Map Page
  if (normalized === '/map') {
    const title =
      lang === 'hi'
        ? 'जवाई लाइव मैप (2026): पास के होटल, लेपर्ड कैंप और बांध'
        : 'Jawai Live Map (2026): Hotels, Leopard Zones & Near Me';
    const description =
      lang === 'hi'
        ? 'जवाई बांध और बेरा के पास होटल, रिसॉर्ट, लेपर्ड कैंप, रेस्टोरेंट और रेलवे स्टेशन लाइव मैप पर देखें। 1-टैप "मेरे पास" से तुरंत दूरी जानें।'
        : 'Interactive Jawai Dam & Bera map: spot hotels, luxury camps, leopard hills, crocodiles & nearest railway stations with 1-tap Near Me & 0% booking fees.';

    return {
      title,
      description,
      canonicalPath: '/map',
      ogType: 'website',
      ogImage: '/gallery-images/flamingos-dawn-inlet.jpg',
      ogImageAlt: 'Flamingos and morning reflections along Jawai Dam reservoir map zone in Pali, Rajasthan',
      keywords:
        'Jawai live map, travel map, rajasthan map, live location, location map live, open map, camping map, village map, places nearby, popular places near me, map near me, your location, map in travel, railway station near me, near me railway station, train map, railway map, live map weather, 10 km, hotels near Jawai Dam, Bera resorts map, OpenStreetMap Jawai Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'JAWAI CONNECT Live Travel Map & Rajasthan Village Map',
            url: `${cleanOrigin}/map`,
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            description,
            featureList: [
              'Live location map near me with 10 km, 25 km, and 50 km radius filters',
              'Interactive Rajasthan map, Bera village map, and Jawai camping map',
              'Open map discovery for places nearby, popular places near me, and nearest railway stations',
              'Integrated travel planner, travel itinerary builder, and live map weather',
            ],
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          buildFaqPageNode(MAP_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Live Map', path: '/map' },
          ]),
        ],
      },
    };
  }

  // 2B. Jawai Photo Gallery Page
  if (normalized === '/gallery') {
    const title =
      lang === 'hi'
        ? '24 असली जवाई फ़ोटो (2026): लेपर्ड, बांध और पहाड़ियां'
        : '24 Stunning Jawai Photos (2026): Leopards, Dam & Hills';
    const description =
      lang === 'hi'
        ? 'जवाई आने से पहले देखें जवाई बांध के सूर्योदय, बेरा की ग्रेनाइट लेपर्ड पहाड़ियां, प्रवासी फ्लेमिंगो, रबारी संस्कृति और तारों भरी रातों की 24 तस्वीरें।'
        : 'Preview 24 original views of Jawai Dam sunrises, Bera granite leopard hills, winter flamingos, Rabari heritage & starry skies before you travel.';

    return {
      title,
      description,
      canonicalPath: '/gallery',
      ogType: 'website',
      ogImage: '/gallery-images/leopard-sunrise-ridge.jpg',
      ogImageAlt: 'Wild Indian leopard perched on a sunlit granite boulder ridge in Jawai, Rajasthan',
      keywords:
        'Jawai photos, Jawai gallery, Jawai Dam images, Bera leopard photos, Jawai wildlife photography, Rajasthan leopard hills pictures',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'ImageGallery',
            name: 'Jawai Photo Gallery – JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/gallery`,
            inLanguage,
            publisher: { '@id': `${cleanOrigin}/#organization` },
            associatedMedia: JAWAI_GALLERY_PHOTOS.slice(0, 12).map((photo) => ({
              '@type': 'ImageObject',
              name: photo.titleEn,
              caption: photo.captionEn,
              contentUrl: buildAbsoluteUrl(cleanOrigin, photo.src),
            })),
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Jawai Gallery', path: '/gallery' },
          ]),
        ],
      },
    };
  }

  // 2C. Interactive Jawai Trip Planner, Budget Estimator, Season Calendar, Train Finder, Weather, Wildlife, Quiz & Routes
  if (normalized === '/explore') {
    const title = 'Jawai Trip Cost & Itinerary (2026): Free Budget Tool';
    const description =
      'Free international Jawai planner: customize a 1–4 day safari itinerary, estimate costs in USD, GBP, CAD, AUD & EUR, live °F/°C weather & season calendar.';

    return {
      title,
      description,
      canonicalPath: '/explore',
      ogType: 'website',
      ogImage: '/gallery-images/granite-hills-panorama.jpg',
      ogImageAlt: 'Panoramic granite boulder hills and safari trail across Jawai, Rajasthan',
      keywords:
        'Jawai trip planner, Jawai 3 day itinerary, Jawai travel cost, Jawai Rajasthan travel budget, best time to visit Jawai, Udaipur to Jawai, Jodhpur to Jawai, Rajasthan travel route, India wildlife holiday planner',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'JAWAI CONNECT International Trip Planner, Multi-Currency Budget & Live Weather',
            url: `${cleanOrigin}/explore`,
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            description,
            featureList: [
              'Custom 1–4 day travel planner and downloadable travel itinerary',
              'Multi-currency Jawai safari & luxury camp budget calculator (USD, GBP, CAD, AUD, EUR)',
              'Live °F & °C weather, golden hour sunrise/sunset & 7-day Rajasthan forecast',
              'Udaipur & Jodhpur airport transfer planner and 12-month leopard & bird season calendar',
            ],
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          {
            '@type': 'HowTo',
            name: 'How to Plan a 3-Day Jawai Leopard Safari & Budget',
            description:
              'Step-by-step free toolkit to plan stays, 4x4 safaris, and airport transfers between Udaipur, Jawai Bandh, and Jodhpur.',
            totalTime: 'PT5M',
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Pick Your Travel Season & Stay Zone',
                text: 'Check the 12-month safari calendar and choose between Bera, Perwa, Sena, or budget-friendly Sumerpur.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Calculate Total Trip Budget in INR, USD, GBP, or AUD',
                text: 'Select stay tier, number of nights, 4x4 Gypsy safaris, and airport/rail transfers to get an instant cost range.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Download Your 3-Day Route & Weather Plan',
                text: 'Match Udaipur (UDR), Jodhpur (JDH), or Falna (FA) arrival times with sunrise and sunset golden hours.',
              },
            ],
          },
          buildFaqPageNode(EXPLORE_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Plan & Explore Jawai', path: '/explore' },
          ]),
        ],
      },
    };
  }

  // 2D. List Your Property / Hotel Partner Page
  if (normalized === '/list-property') {
    const title =
      lang === 'hi'
        ? 'जवाई होटल व कैंप फ्री लिस्ट करें (0% कमीशन, 2026)'
        : 'List Your Jawai Hotel or Camp Free (0% Commission)';
    const description =
      lang === 'hi'
        ? 'बेरा, जवाई बांध, सुमेरपुर या फालना में आपका होटल, रिसॉर्ट, होमस्टे या सफारी कैंप है? बिल्कुल फ्री लिस्ट करें और 0% कमीशन में सीधी बुकिंग पाएं।'
        : 'Own a hotel, resort, leopard camp or homestay near Jawai Dam or Bera? List free in 2 minutes and get direct tourist WhatsApp & phone leads at 0% fee.';

    return {
      title,
      description,
      canonicalPath: '/list-property',
      ogType: 'website',
      ogImage: '/gallery-images/wilderness-tents-dusk.jpg',
      ogImageAlt: 'Boutique wilderness tented camp illuminated at dusk in Jawai, Rajasthan',
      keywords:
        'List hotel in Jawai, Jawai resort listing, Bera leopard camp partner, Jawai boutique hotel directory, international tourism listing Rajasthan, 0% commission hotel leads Jawai',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'List Your Property on JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/list-property`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'List Your Property', path: '/list-property' },
          ]),
        ],
      },
    };
  }

  // 2E. Nearby Day-Trips & Temple Circuit Page
  if (normalized === '/day-trips') {
    const title =
      lang === 'hi'
        ? 'जवाई के पास घूमने की जगहें (2026): रणकपुर व कुंभलगढ़'
        : 'Best Day Trips from Jawai (2026): Ranakpur & Kumbhalgarh';
    const description =
      lang === 'hi'
        ? 'जवाई बांध से रणकपुर जैन मंदिर (45 किमी), कुंभलगढ़ किला (80 किमी), देवगिरी माता, कांबेश्वर व परशुराम महादेव की दूरी, समय और 1-दिन के रूट।'
        : 'Top 1-day loops from Jawai Dam: Ranakpur Jain Temple (45 km), UNESCO Kumbhalgarh Fort (80 km), Devgiri Mata, Kambeshwar Mahadev & Narlai village.';

    return {
      title,
      description,
      canonicalPath: '/day-trips',
      ogType: 'website',
      ogImage: '/gallery-images/ranakpur-aravalli-road.jpg',
      ogImageAlt: 'Scenic Aravalli foothill road connecting Jawai Dam to Ranakpur and Kumbhalgarh',
      keywords:
        'Ranakpur Jain Temple from Jawai, Kumbhalgarh Fort from Jawai, Devgiri temple Bera, Kambeshwar Mahadev Pali, Parshuram Mahadev temple, Narlai village Jawai, places to visit near Jawai',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Nearby Day-Trips & Temple Circuits From Jawai',
            description,
            url: `${cleanOrigin}/day-trips`,
            inLanguage,
          },
          buildFaqPageNode(DAY_TRIPS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Nearby Day-Trips & Temples', path: '/day-trips' },
          ]),
        ],
      },
    };
  }

  // 2F. Travel Essentials & Wildlife Photography Guide
  if (normalized === '/essentials') {
    const title =
      lang === 'hi'
        ? 'जवाई यात्रा टिप्स (2026): एटीएम, पैकिंग लिस्ट व कैमरा'
        : 'Jawai Packing List, ATMs & Camera Guide (2026 Tips)';
    const description =
      lang === 'hi'
        ? 'जवाई बांध व बेरा के नज़दीकी एटीएम, पेट्रोल पंप, अस्पताल (सुमेरपुर/फालना), मौसम के अनुसार पैकिंग लिस्ट और लेपर्ड फ़ोटोग्राफ़ी लेंस सेटिंग्स।'
        : 'Nearest ATMs, fuel pumps & hospitals around Jawai Dam (Sumerpur/Falna), seasonal safari packing checklist & exact telephoto settings for leopards.';

    return {
      title,
      description,
      canonicalPath: '/essentials',
      ogType: 'website',
      ogImage: '/gallery-images/milky-way-granite.jpg',
      ogImageAlt: 'Starry night sky above granite boulders in Jawai, Rajasthan',
      keywords:
        'Jawai packing list, Jawai travel checklist, Jawai leopard photography tips, nearest ATM petrol pump Jawai Dam, Sumerpur hospital Falna ATM, wildlife telephoto lens Jawai safari',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Jawai Travel Essentials & Wildlife Photography Guide',
            description,
            url: `${cleanOrigin}/essentials`,
            inLanguage,
          },
          buildFaqPageNode(ESSENTIALS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Travel Essentials & Photo Guide', path: '/essentials' },
          ]),
        ],
      },
    };
  }

  // 2G. Traveler Reviews & Real Photo Wall
  if (normalized === '/reviews') {
    const title =
      lang === 'hi'
        ? 'जवाई सफारी रिव्यूज (2026): असली यात्री अनुभव व फ़ोटो'
        : 'Jawai Safari Reviews (2026): Verified Stories & Photos';
    const description =
      lang === 'hi'
        ? 'जवाई बांध और बेरा लेपर्ड सफारी घूम चुके यात्रियों के सत्यापित अनुभव, सफारी टिप्स और असली फ़ोटो पढ़ें — या अपना अनुभव साझा करें।'
        : 'Read verified traveler reviews, honest Jawai leopard safari tips & real visitor photos from Bera and Jawai Dam—zero fake ratings, 100% real stories.';

    return {
      title,
      description,
      canonicalPath: '/reviews',
      ogType: 'website',
      ogImage: '/gallery-images/bonfire-courtyard-dusk.jpg',
      ogImageAlt: 'Evening stone courtyard bonfire at a heritage Jawai safari lodge',
      keywords:
        'Jawai traveler reviews, Bera leopard safari experience, Jawai real visitor photos, Jawai safari tips, Jawai Dam reviews Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Traveler Reviews & Photo Wall',
            description,
            url: `${cleanOrigin}/reviews`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Traveler Reviews & Photos', path: '/reviews' },
          ]),
        ],
      },
    };
  }

  // 2g-1. Zone-Wise Wildlife Sightings Board (/sightings)
  if (normalized === '/sightings') {
    const title =
      lang === 'hi'
        ? 'जवाई लेपर्ड साइटिंग्स ज़ोन (2026): बेरा, पेरवा व मैप'
        : 'Jawai Leopard Sighting Zones (2026): Bera, Perwa & Map';
    const description =
      lang === 'hi'
        ? 'बेरा, पेरवा, सेणा, कांबेश्वर, देवगिरी व जवाई बांध पर ताज़ा सत्यापित लेपर्ड, मगरमच्छ व पक्षी साइटिंग्स देखें — वन्यजीव सुरक्षा हेतु ज़ोन-वार लॉग।'
        : 'Track verified Jawai leopard, marsh crocodile & migratory bird sightings across Bera, Perwa, Sena, Devgiri & Jawai Dam—ethical zone-only reporting.';

    return {
      title,
      description,
      canonicalPath: '/sightings',
      ogType: 'website',
      ogImage: '/gallery-images/leopard-golden-boulder.jpg',
      ogImageAlt: 'Wild leopard resting on sunlit granite boulders in Bera, Jawai',
      keywords:
        'Jawai leopard sightings today, Bera leopard sighting report, Jawai safari wildlife log, Perwa Sena leopard zone, Jawai crocodile bird sightings',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Zone-Wise Wildlife Sightings Board',
            description,
            url: `${cleanOrigin}/sightings`,
            inLanguage,
          },
          buildFaqPageNode(SIGHTINGS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Wildlife Sightings Board', path: '/sightings' },
          ]),
        ],
      },
    };
  }

  // 2g-2. Verified Local Gypsy Drivers & Village Guides (/drivers)
  if (normalized === '/drivers') {
    const title =
      lang === 'hi'
        ? 'जवाई 4x4 जिप्सी सफारी ड्राइवर (2026): सीधा फोन, 0% फीस'
        : 'Jawai Gypsy Safari Drivers (2026): Direct Phone, 0% Fee';
    const description =
      lang === 'hi'
        ? 'बेरा, पेरवा, सेणा, जवाई बांध, सुमेरपुर व फालना के सत्यापित 4x4 जिप्सी ड्राइवरों से सीधे कॉल/व्हाट्सऐप पर सफारी बुक करें — 0% कमीशन।'
        : 'Call or WhatsApp verified local 4x4 Gypsy drivers & village guides in Bera, Perwa, Sena, Sumerpur & Falna directly—0% middleman commission always.';

    return {
      title,
      description,
      canonicalPath: '/drivers',
      ogType: 'website',
      ogImage: '/gallery-images/safari-track-boulders.jpg',
      ogImageAlt: '4x4 open-top safari track winding between granite hills in Jawai',
      keywords:
        'Jawai private jeep safari, Bera 4x4 Gypsy safari direct booking, local safari guide Jawai, private safari driver Bera Rajasthan',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Verified Local Jawai Gypsy Drivers & Village Guides Directory',
            description,
            url: `${cleanOrigin}/drivers`,
            inLanguage,
          },
          buildFaqPageNode(DRIVERS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Local Gypsy Drivers & Guides', path: '/drivers' },
          ]),
        ],
      },
    };
  }

  // 2h. Jawai Dam Water Level Tracker & Live Safari Clock (/dam-status)
  if (normalized === '/dam-status') {
    const title =
      lang === 'hi'
        ? 'जवाई बांध लाइव जलस्तर आज (61.25 फीट), 13 फाटक व समय'
        : 'Jawai Dam Water Level Today (61.25 ft), 13 Gates & Map';
    const description =
      lang === 'hi'
        ? 'आज जवाई बांध में कितना पानी है? लाइव 61.25 फीट गेज, 13 फाटक बोर्ड, 1957–2023 बाढ़ इतिहास, फ्री एंट्री, दूरी व आज की सफारी घड़ी देखें।'
        : 'See live Jawai Dam water level today (61.25 ft / 7,327.5 MCFT), 13 spillway gates, free entry timings, Udaipur/Jodhpur distances & today’s safari clock.';

    return {
      title,
      description,
      canonicalPath: '/dam-status',
      ogType: 'website',
      ogImage: '/gallery-images/jawai-dam-golden-hero.jpg',
      ogImageAlt: 'Golden sunrise over Jawai Dam reservoir and granite hills in Pali, Rajasthan',
      keywords:
        'Jawai Dam, Jawai Dam Rajasthan, Jawai Dam water level today, Jawai River, Jawai Dam distance, Jawai Bandh gauge feet, Jawai Dam 13 gates, Jawai Dam entry fee, Jawai Dam timings, Jawai safari timing today',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'TouristAttraction',
            name: 'Jawai Dam, Pali, Rajasthan',
            alternateName: ['Jawai Bandh', 'Jawai Reservoir', 'Jawai River Dam'],
            description:
              'Western Rajasthan’s largest reservoir built across the Jawai River (completed 1957, 61.25 ft / 7,327.5 MCFT full capacity, 13 spillway gates), famed for sunrise views, mugger crocodiles, and winter flamingos.',
            url: `${cleanOrigin}/dam-status`,
            image: buildAbsoluteUrl(cleanOrigin, GENERIC_LANDSCAPE_IMAGES.damHero),
            isAccessibleForFree: true,
            publicAccess: true,
            openingHours: 'Mo-Su 06:00-18:30',
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 25.0938,
              longitude: 73.1518,
            },
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Sumerpur / Jawai Bandh',
              addressRegion: 'Rajasthan',
              postalCode: '306126',
              addressCountry: 'IN',
            },
          },
          {
            '@type': 'WebApplication',
            name: 'Jawai Dam Water Level Gauge & Safari Clock',
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            description,
            url: `${cleanOrigin}/dam-status`,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          buildFaqPageNode(DAM_STATUS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Dam Water Level & Safari Clock', path: '/dam-status' },
          ]),
        ],
      },
    };
  }

  // 2i. Shareable Jawai Safari Trip Pass Maker & 5-Zone Stay Comparator (/trip-pass)
  if (normalized === '/trip-pass') {
    const title =
      lang === 'hi'
        ? 'जवाई में कहाँ रुकें (2026): 5 ज़ोन तुलना व फ्री ट्रिप पास'
        : 'Where to Stay in Jawai (2026): 5-Zone Guide & Trip Pass';
    const description =
      lang === 'hi'
        ? 'बेरा, पेरवा, सेणा, बीसलपुर और सुमेरपुर ज़ोन की तुलना करें और इंस्टाग्राम/पिनटेरेस्ट के लिए फ्री जवाई सफारी ट्रिप पास PNG डाउनलोड करें।'
        : 'Compare Jawai’s 5 stay zones (Bera, Perwa, Sena, Bisalpur & Sumerpur) by leopard proximity & budget, plus generate a free Jawai Safari Trip Pass PNG.';

    return {
      title,
      description,
      canonicalPath: '/trip-pass',
      ogType: 'website',
      ogImage: '/gallery-images/wilderness-tents-dusk.jpg',
      ogImageAlt: 'Luxury tented safari camps glowing at dusk in Bera, Jawai',
      keywords:
        'Jawai safari trip pass, best places to stay in Jawai, Bera vs Perwa vs Sena Jawai, Jawai luxury camps vs boutique resorts, Jawai accommodation guide',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebApplication',
            name: 'Jawai Safari Trip Pass Maker & Stay Zone Comparator',
            applicationCategory: 'TravelApplication',
            operatingSystem: 'All',
            description,
            url: `${cleanOrigin}/trip-pass`,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          buildFaqPageNode(TRIP_PASS_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Trip Pass & Zone Comparator', path: '/trip-pass' },
          ]),
        ],
      },
    };
  }

  // 2j. Rabari Coexistence Heritage & Marwari Voice Phrasebook (/rabari-heritage)
  if (normalized === '/rabari-heritage') {
    const title =
      lang === 'hi'
        ? 'रबारी समाज व जवाई लेपर्ड कहानी + मारवाड़ी वॉइस गाइड'
        : 'Rabari Tribe & Jawai Leopards: Coexistence + Marwari Audio';
    const description =
      lang === 'hi'
        ? 'जानें जवाई में रबारी पशुपालक और तेंदुए सदियों से बिना संघर्ष कैसे साथ रहते हैं, और 14 ऑडियो मारवाड़ी वाक्यों के साथ स्थानीय लोगों से जुड़ें।'
        : 'Discover why wild leopards never attack Jawai’s Rabari herders—plus a tap-to-listen Marwari & Godwari voice phrasebook for respectful village visits.';

    return {
      title,
      description,
      canonicalPath: '/rabari-heritage',
      ogType: 'article',
      ogImage: '/gallery-images/rabari-shepherd-heritage.jpg',
      ogImageAlt: 'Rabari shepherd heritage in granite boulder countryside of Jawai, Rajasthan',
      keywords:
        'Rabari village experience, Rabari tribe Jawai, Raika herders leopard coexistence, Bera Rabari culture, Jawai rural tourism, Jawai wildlife conservation',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: 'Rabari (Raika) Heritage & Leopard Coexistence in Jawai',
            description,
            inLanguage,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${cleanOrigin}/rabari-heritage`,
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          buildFaqPageNode(RABARI_HERITAGE_FAQS, lang),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Rabari Heritage & Marwari Voice', path: '/rabari-heritage' },
          ]),
        ],
      },
    };
  }

  // 2K. Dedicated Country-Intent Landing Pages (/from-usa, /from-uk, /from-canada, /from-australia)
  const COUNTRY_CLUSTER_HREFLANGS: { hreflang: string; path: string }[] = [
    { hreflang: 'en-US', path: '/from-usa' },
    { hreflang: 'en-GB', path: '/from-uk' },
    { hreflang: 'en-CA', path: '/from-canada' },
    { hreflang: 'en-AU', path: '/from-australia' },
    { hreflang: 'en', path: '/guide/international-travelers-jawai' },
    { hreflang: 'x-default', path: '/guide/international-travelers-jawai' },
  ];

  const matchedCountry = getCountryGuideBySlug(normalized.replace(/^\/+/, ''));
  if (matchedCountry) {
    const canonicalPath = `/${matchedCountry.slug}`;
    return {
      title: matchedCountry.seoTitle,
      description: matchedCountry.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: matchedCountry.heroImage || DEFAULT_OG_IMAGE,
      ogImageAlt: matchedCountry.heroCaption,
      ogLocale: matchedCountry.ogLocale,
      hreflangAlternates: COUNTRY_CLUSTER_HREFLANGS,
      keywords: matchedCountry.seoKeywords.join(', '),
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: matchedCountry.h1,
            description: matchedCountry.seoDescription,
            keywords: matchedCountry.seoKeywords.join(', '),
            inLanguage: matchedCountry.hreflang,
            audience: {
              '@type': 'Audience',
              audienceType: `Travelers from ${matchedCountry.countryName}`,
              geographicArea: {
                '@type': 'Country',
                name: matchedCountry.countryName,
              },
            },
            datePublished: '2026-12-15',
            dateModified: matchedCountry.updatedAt,
            image: buildAbsoluteUrl(cleanOrigin, matchedCountry.heroImage),
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
          },
          {
            '@type': 'TouristTrip',
            name: `${matchedCountry.countryName} to Jawai Leopard Safari & Rajasthan Wildlife Itinerary`,
            description: matchedCountry.heroSummary,
            touristType: `International Travelers from ${matchedCountry.countryName}`,
            itinerary: {
              '@type': 'ItemList',
              itemListElement: matchedCountry.sampleTenDayRoute.map((step, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: `${step.days}: ${step.stops}`,
                description: step.highlight,
              })),
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: matchedCountry.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'International Guide', path: '/guide/international-travelers-jawai' },
            { name: matchedCountry.shortLabel, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 3. Guide Pages (/guide or /guide/:slug)
  if (normalized === '/guide' || normalized.startsWith('/guide/')) {
    const rawSlug = normalized.startsWith('/guide/')
      ? normalized.slice('/guide/'.length)
      : 'about-jawai';
    const guide = getGuideBySlug(rawSlug) ?? TOURISM_GUIDES[0];
    const isValidSlug = normalized === '/guide' || Boolean(getGuideBySlug(rawSlug));
    const canonicalPath = `/guide/${guide.slug}`;
    const imagePath = guide.heroImage || DEFAULT_OG_IMAGE;
    const guideFaqs = GUIDE_FAQS_BY_SLUG[guide.slug];

    const guideKeywords = guide.seoKeywords?.length
      ? guide.seoKeywords.join(', ')
      : `${guide.title}, Jawai, Jawai Dam, Jawai Bandh, Jawai Rajasthan, Jawai travel guide, Bera Jawai, Pali Rajasthan, ${guide.eyebrow}`;

    return {
      title: guide.seoTitle,
      description: guide.seoDescription,
      canonicalPath,
      ogType: 'article',
      ogImage: imagePath,
      ogImageAlt: guide.heroCaption || DEFAULT_OG_IMAGE_ALT,
      hreflangAlternates:
        guide.slug === 'international-travelers-jawai' ? COUNTRY_CLUSTER_HREFLANGS : undefined,
      keywords: guideKeywords,
      robots: isValidSlug
        ? 'index, follow, max-image-preview:large, max-snippet:-1'
        : 'noindex, follow',
      lang: 'en',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'Article',
            headline: guide.title,
            description: guide.seoDescription,
            keywords: guideKeywords,
            inLanguage,
            audience: INTERNATIONAL_AUDIENCE_NODE,
            articleSection: guide.eyebrow,
            datePublished: '2026-10-15',
            dateModified: guide.updatedAt || '2026-12-15',
            wordCount: countWords(guide.sections),
            image: buildAbsoluteUrl(cleanOrigin, imagePath),
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
            },
            author: { '@id': `${cleanOrigin}/#organization` },
            publisher: { '@id': `${cleanOrigin}/#organization` },
            about: {
              '@type': 'TouristDestination',
              name: guide.mapFocus.label,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: guide.mapFocus.lat,
                longitude: guide.mapFocus.lng,
              },
            },
          },
          ...(guideFaqs
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: guideFaqs.map((faq) => ({
                    '@type': 'Question',
                    name: faq.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: faq.answer,
                    },
                  })),
                },
              ]
            : []),
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Tourism Guide', path: '/guide/about-jawai' },
            { name: guide.title, path: canonicalPath },
          ]),
        ],
      },
    };
  }

  // 4. Articles Index & Single Article (/articles, /articles/:slug)
  if (normalized === '/articles') {
    const title =
      lang === 'hi'
        ? 'जवाई ट्रैवल आर्टिकल्स (2026): सफारी, बांध और रूट गाइड'
        : 'Jawai Travel Articles (2026): Safari, Dam & Route Guides';
    const description =
      lang === 'hi'
        ? 'जवाई बांध, बेरा लेपर्ड सफारी, 2-दिवसीय यात्रा योजना, शीतकालीन प्रवासी पक्षियों और उदयपुर-जोधपुर रोड ट्रिप पर 20+ विस्तृत गाइड पढ़ें।'
        : 'Browse 20+ original field guides on Jawai Dam water levels, leopard safari costs, luxury tented camps, birdwatching & Rajasthan road trip itineraries.';

    return {
      title,
      description,
      canonicalPath: '/articles',
      ogType: 'website',
      ogImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
      ogImageAlt: 'Granite boulder hills and countryside trails in Jawai, Rajasthan',
      keywords:
        'Jawai travel articles, Jawai blog, Jawai itinerary, Jawai birdwatching, Udaipur to Jodhpur via Jawai, Rajasthan travel guide',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'CollectionPage',
            name: 'Jawai Travel Articles & Weekly Journal',
            description,
            url: `${cleanOrigin}/articles`,
            inLanguage,
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: publishedArticles.map((art, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: art.title,
                url: `${cleanOrigin}/articles/${art.slug}`,
              })),
            },
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Travel Articles', path: '/articles' },
          ]),
        ],
      },
    };
  }

  if (normalized.startsWith('/articles/')) {
    const slug = normalized.slice('/articles/'.length);
    const article = getArticleBySlug(slug, now);
    if (article) {
      const canonicalPath = `/articles/${article.slug}`;
      const imagePath = article.image || DEFAULT_OG_IMAGE;
      const keywordsStr = [
        ...(article.keywords || []),
        article.topic,
        'Jawai Rajasthan',
        'Pali district',
      ].join(', ');
      return {
        title: article.seoTitle,
        description: article.seoDescription,
        canonicalPath,
        ogType: 'article',
        ogImage: imagePath,
        ogImageAlt: article.imageCaption || DEFAULT_OG_IMAGE_ALT,
        keywords: `${keywordsStr}, #Jawai, #JawaiDam, #JawaiRajasthan`,
        robots: 'index, follow, max-image-preview:large, max-snippet:-1',
        lang,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'Article',
              headline: article.title,
              description: article.seoDescription,
              articleSection: article.topic,
              keywords: keywordsStr,
              datePublished: article.publishedAt,
              dateModified: article.updatedAt || article.publishedAt,
              wordCount: countWords(article.body),
              inLanguage,
              audience: INTERNATIONAL_AUDIENCE_NODE,
              image: buildAbsoluteUrl(cleanOrigin, imagePath),
              mainEntityOfPage: {
                '@type': 'WebPage',
                '@id': buildAbsoluteUrl(cleanOrigin, canonicalPath),
              },
              author: { '@id': `${cleanOrigin}/#organization` },
              publisher: { '@id': `${cleanOrigin}/#organization` },
            },
            buildBreadcrumbList(cleanOrigin, [
              { name: 'Home', path: '/' },
              { name: 'Travel Articles', path: '/articles' },
              { name: article.title, path: canonicalPath },
            ]),
          ],
        },
      };
    }
  }

  // 5. Contact & Listing Corrections
  if (normalized === '/contact') {
    const title =
      lang === 'hi'
        ? 'संपर्क और लिस्टिंग सुधार अनुरोध | JAWAI CONNECT'
        : 'Contact & Listing Corrections | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT पर किसी स्थान की जानकारी सुधारने या हटाने का अनुरोध भेजें, या OpenStreetMap पर सीधे डेटा अपडेट करना सीखें।'
        : 'Submit a listing correction, update, or removal request to JAWAI CONNECT, or learn how to update public OpenStreetMap records directly.';

    return {
      title,
      description,
      canonicalPath: '/contact',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords:
        'JAWAI CONNECT contact, listing correction, OpenStreetMap update Jawai, removal request',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'ContactPage',
            name: 'Contact, Corrections & Removal Requests',
            description,
            url: `${cleanOrigin}/contact`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Contact & Corrections', path: '/contact' },
          ]),
        ],
      },
    };
  }

  // 6. About Page
  if (normalized === '/about') {
    const title =
      lang === 'hi'
        ? 'JAWAI CONNECT के बारे में – जवाई पर्यटन डायरेक्टरी'
        : 'About JAWAI CONNECT – Open Jawai Tourism Guide';
    const description =
      lang === 'hi'
        ? 'जानें कि JAWAI CONNECT जवाई बांध और पाली, राजस्थान के लिए पारदर्शी OpenStreetMap पर्यटन खोज और मौलिक ट्रैवल गाइड कैसे प्रदान करता है।'
        : 'Learn how JAWAI CONNECT delivers transparent OpenStreetMap-powered tourism discovery and original travel guides for Jawai Dam and Pali, Rajasthan.';

    return {
      title,
      description,
      canonicalPath: '/about',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'About JAWAI CONNECT, open tourism directory Rajasthan, OpenStreetMap Jawai',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'AboutPage',
            name: 'About JAWAI CONNECT',
            description,
            url: `${cleanOrigin}/about`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]),
        ],
      },
    };
  }

  // 7. Privacy Page
  if (normalized === '/privacy') {
    const title =
      lang === 'hi' ? 'गोपनीयता नीति | JAWAI CONNECT' : 'Privacy Policy | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT की गोपनीयता नीति: ब्राउज़र लोकेशन अनुमति, OpenStreetMap अनुरोध, लोकल कैशिंग और संपर्क फ़ॉर्म की जानकारी।'
        : 'Privacy policy for JAWAI CONNECT explaining browser geolocation handling, OpenStreetMap API queries, local caching, and contact form requests.';

    return {
      title,
      description,
      canonicalPath: '/privacy',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT privacy policy, geolocation privacy, OpenStreetMap privacy',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Privacy Policy',
            description,
            url: `${cleanOrigin}/privacy`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Privacy Policy', path: '/privacy' },
          ]),
        ],
      },
    };
  }

  // 8. Disclaimer Page
  if (normalized === '/disclaimer') {
    const title =
      lang === 'hi'
        ? 'अस्वीकरण और OpenStreetMap श्रेय | JAWAI CONNECT'
        : 'Disclaimer & OSM Attribution | JAWAI CONNECT';
    const description =
      lang === 'hi'
        ? 'JAWAI CONNECT अस्वीकरण: केवल सूचनात्मक डायरेक्टरी, OpenStreetMap ODbL डेटा सूचना, और कोई बुकिंग या मूल्य गारंटी नहीं।'
        : 'Important disclaimer for JAWAI CONNECT: informational tourism directory only, OpenStreetMap ODbL attribution, and no booking or rate guarantees.';

    return {
      title,
      description,
      canonicalPath: '/disclaimer',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      keywords: 'JAWAI CONNECT disclaimer, OpenStreetMap ODbL attribution, non-booking directory',
      robots: 'index, follow',
      lang,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': 'WebPage',
            name: 'Disclaimer & OpenStreetMap Attribution',
            description,
            url: `${cleanOrigin}/disclaimer`,
            inLanguage,
          },
          buildBreadcrumbList(cleanOrigin, [
            { name: 'Home', path: '/' },
            { name: 'Disclaimer', path: '/disclaimer' },
          ]),
        ],
      },
    };
  }

  // Fallback for unrecognized paths: canonical to '/', noindex to prevent soft-404 indexing
  return {
    ...getRouteSeoData('/', cleanOrigin, lang, now),
    robots: 'noindex, follow',
  };
}

export function getSitemapEntries(now: Date = new Date()): SitemapEntry[] {
  const safeToday = now.toISOString().split('T')[0];
  const publishedArticles = getPublishedArticles(now);
  const latestArticleDate = publishedArticles[0]?.publishedAt || safeToday;

  const countryClusterAlternates: { hreflang: string; path: string }[] = [
    { hreflang: 'en-US', path: '/from-usa' },
    { hreflang: 'en-GB', path: '/from-uk' },
    { hreflang: 'en-CA', path: '/from-canada' },
    { hreflang: 'en-AU', path: '/from-australia' },
    { hreflang: 'en', path: '/guide/international-travelers-jawai' },
    { hreflang: 'x-default', path: '/guide/international-travelers-jawai' },
  ];

  const entries: SitemapEntry[] = [
    {
      path: '/',
      lastmod: latestArticleDate,
      changefreq: 'weekly',
      priority: '1.0',
      image: GENERIC_LANDSCAPE_IMAGES.damHero,
      imageTitle: 'Jawai Dam and Granite Leopard Hills, Rajasthan, India',
    },
    ...COUNTRY_GUIDES.map((c) => ({
      path: `/${c.slug}`,
      lastmod: c.updatedAt,
      changefreq: 'weekly' as const,
      priority: '0.95',
      image: c.heroImage,
      imageTitle: c.h1,
      hreflangAlternates: countryClusterAlternates,
    })),
    {
      path: '/map',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.9',
      image: '/gallery-images/flamingos-dawn-inlet.jpg',
      imageTitle: 'Interactive Jawai Live Travel Map, Hotels & Near Me Zones',
    },
    {
      path: '/gallery',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/leopard-sunrise-ridge.jpg',
      imageTitle: '24 Original Jawai Leopard Hills & Wildlife Photos',
    },
    {
      path: '/explore',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/granite-hills-panorama.jpg',
      imageTitle: 'Jawai Trip Planner, Budget Calculator & Weather',
    },
    {
      path: '/dam-status',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.95',
      image: '/gallery-images/jawai-dam-golden-hero.jpg',
      imageTitle: 'Jawai Dam Live Water Level Gauge & 13 Spillway Gates',
    },
    {
      path: '/trip-pass',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/wilderness-tents-dusk.jpg',
      imageTitle: 'Jawai 5-Zone Stay Comparator & Free Safari Trip Pass',
    },
    {
      path: '/rabari-heritage',
      lastmod: safeToday,
      changefreq: 'monthly',
      priority: '0.9',
      image: '/gallery-images/rabari-shepherd-heritage.jpg',
      imageTitle: 'Rabari Shepherd Heritage & Leopard Coexistence in Jawai',
    },
    {
      path: '/day-trips',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/ranakpur-aravalli-road.jpg',
      imageTitle: 'Ranakpur Temple & Kumbhalgarh Day Trips from Jawai',
    },
    {
      path: '/essentials',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.85',
      image: '/gallery-images/milky-way-granite.jpg',
      imageTitle: 'Jawai Packing List, ATMs & Wildlife Photography Settings',
    },
    {
      path: '/reviews',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.85',
      image: '/gallery-images/bonfire-courtyard-dusk.jpg',
      imageTitle: 'Verified Jawai Safari Traveler Reviews & Photos',
    },
    {
      path: '/sightings',
      lastmod: safeToday,
      changefreq: 'daily',
      priority: '0.9',
      image: '/gallery-images/leopard-golden-boulder.jpg',
      imageTitle: 'Jawai Leopard & Wildlife Sighting Zones (Bera, Perwa, Sena)',
    },
    {
      path: '/drivers',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.9',
      image: '/gallery-images/safari-track-boulders.jpg',
      imageTitle: 'Direct Jawai 4x4 Gypsy Safari Drivers (0% Commission)',
    },
    {
      path: '/list-property',
      lastmod: safeToday,
      changefreq: 'weekly',
      priority: '0.85',
      image: '/gallery-images/wilderness-tents-dusk.jpg',
      imageTitle: 'List Your Jawai Hotel, Resort or Camp Free',
    },
  ];

  const PILLAR_GUIDE_SLUGS = new Set([
    'leopard-safari-guide',
    'how-to-reach',
    'jawai-hotels-resorts-stay',
    'international-travelers-jawai',
    'jawai-3-day-itinerary',
    'jawai-wildlife-guide',
  ]);

  for (const guide of TOURISM_GUIDES) {
    entries.push({
      path: `/guide/${guide.slug}`,
      lastmod: guide.updatedAt || '2026-12-15',
      changefreq: 'weekly',
      priority: PILLAR_GUIDE_SLUGS.has(guide.slug) ? '0.95' : '0.85',
      image: guide.heroImage || DEFAULT_OG_IMAGE,
      imageTitle: guide.title,
      hreflangAlternates:
        guide.slug === 'international-travelers-jawai' ? countryClusterAlternates : undefined,
    });
  }

  entries.push({
    path: '/articles',
    lastmod: latestArticleDate,
    changefreq: 'weekly',
    priority: '0.85',
  });

  for (const article of publishedArticles) {
    entries.push({
      path: `/articles/${article.slug}`,
      lastmod: article.updatedAt || article.publishedAt,
      changefreq: 'monthly',
      priority: '0.8',
      image: article.image || DEFAULT_OG_IMAGE,
      imageTitle: article.title,
    });
  }

  entries.push(
    { path: '/about', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.6' },
    { path: '/contact', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.6' },
    { path: '/privacy', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.4' },
    { path: '/disclaimer', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.4' }
  );

  return entries;
}

export function buildSitemapXml(origin: string, now: Date = new Date()): string {
  const entries = getSitemapEntries(now);
  const urlBlocks = entries
    .map((entry) => {
      const loc = escapeXml(buildAbsoluteUrl(origin, entry.path));
      const alternates = entry.hreflangAlternates
        ? entry.hreflangAlternates.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(
                buildAbsoluteUrl(origin, alt.path)
              )}" />`
          )
        : INTERNATIONAL_HREFLANGS.map(
            (hl) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${loc}" />`
          );

      const imageBlock = entry.image
        ? `\n    <image:image>\n      <image:loc>${escapeXml(
            buildAbsoluteUrl(origin, entry.image)
          )}</image:loc>${
            entry.imageTitle
              ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>`
              : ''
          }\n    </image:image>`
        : '';

      return `  <url>\n    <loc>${loc}</loc>\n${alternates.join('\n')}${imageBlock}\n    <lastmod>${escapeXml(
        entry.lastmod
      )}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${
        entry.priority
      }</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlBlocks}\n</urlset>\n`;
}

export function buildRssFeedXml(origin: string, now: Date = new Date()): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const publishedArticles = getPublishedArticles(now);

  const itemsXml = publishedArticles
    .map((article) => {
      const link = escapeXml(`${cleanOrigin}/articles/${article.slug}`);
      const pubDate = new Date(`${article.publishedAt}T03:00:00Z`).toUTCString();
      return [
        '    <item>',
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <category>${escapeXml(article.topic)}</category>`,
        `      <description>${escapeXml(article.seoDescription)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${SITE_NAME} – International Jawai Wildlife Travel Journal`)}</title>`,
    `    <link>${escapeXml(`${cleanOrigin}/articles`)}</link>`,
    `    <atom:link href="${escapeXml(`${cleanOrigin}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml('Original English wildlife safari guides, 3-day itineraries, luxury camp comparisons, and route planning for international travelers from the USA, UK, Canada, Australia, and Europe visiting Jawai, Rajasthan.')}</description>`,
    '    <language>en</language>',
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export function buildSeoHeadHtml(
  pathname: string,
  origin: string,
  _lang: 'en' | 'hi' = 'en',
  gscToken?: string,
  now: Date = new Date()
): string {
  const seo = getRouteSeoData(pathname, origin, 'en', now);
  const canonicalUrl = buildAbsoluteUrl(origin, seo.canonicalPath);
  const imageUrl = buildAbsoluteUrl(origin, seo.ogImage);
  const logoUrl = buildAbsoluteUrl(origin, DEFAULT_LOGO_IMAGE);
  const safeJsonLd = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');

  const articleTags =
    seo.ogType === 'article'
      ? ['Jawai', 'Jawai Dam', 'Jawai Rajasthan', 'Jawai Leopard Safari', 'Bera Jawai', 'India Wildlife Holiday'].map(
          (tag) => `<meta property="article:tag" content="${escapeHtml(tag)}" />`
        )
      : [];

  const hreflangTags = seo.hreflangAlternates
    ? seo.hreflangAlternates.map(
        (alt) =>
          `<link rel="alternate" hreflang="${alt.hreflang}" href="${escapeHtml(
            buildAbsoluteUrl(origin, alt.path)
          )}" />`
      )
    : INTERNATIONAL_HREFLANGS.map(
        (hl) => `<link rel="alternate" hreflang="${hl}" href="${escapeHtml(canonicalUrl)}" />`
      );

  const primaryLocale = seo.ogLocale || 'en_US';
  const alternateLocales = ['en_US', 'en_GB', 'en_CA', 'en_AU', 'en_NZ'].filter(
    (loc) => loc !== primaryLocale
  );

  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<meta name="distribution" content="global" />`,
    ...(gscToken
      ? [`<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`]
      : []),
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...hreflangTags,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${escapeHtml(primaryLocale)}" />`,
    ...alternateLocales.map(
      (loc) => `<meta property="og:locale:alternate" content="${loc}" />`
    ),
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:logo" content="${escapeHtml(logoUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    ...articleTags,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    `<script id="jawai-dynamic-jsonld" type="application/ld+json">${safeJsonLd}</script>`,
  ];

  return tags.join('\n    ');
}

/**
 * Generates clean semantic pre-rendered HTML placed inside <div id="root">
 * during static Vite builds for Vercel so zero-JS crawlers immediately read
 * real page headings, paragraphs, FAQs, and internal links on every route.
 * React replaces this container seamlessly on client mount.
 */
export function buildStaticPreRenderBodyHtml(pathname: string, now: Date = new Date()): string {
  const normalized =
    !pathname || pathname === '/'
      ? '/'
      : pathname.endsWith('/')
        ? pathname.slice(0, -1)
        : pathname;

  const navLinks = [
    '<a href="/">Home</a>',
    '<a href="/from-usa">From USA</a>',
    '<a href="/from-uk">From UK</a>',
    '<a href="/from-canada">From Canada</a>',
    '<a href="/from-australia">From Australia</a>',
    '<a href="/map">Live Map</a>',
    '<a href="/gallery">Gallery</a>',
    '<a href="/explore">Trip Planner</a>',
    '<a href="/dam-status">Dam Water Level</a>',
    '<a href="/trip-pass">Trip Pass &amp; Zones</a>',
    '<a href="/rabari-heritage">Rabari Heritage</a>',
    '<a href="/day-trips">Day Trips &amp; Temples</a>',
    '<a href="/essentials">Travel Essentials</a>',
    '<a href="/reviews">Traveler Reviews</a>',
    '<a href="/sightings">Wildlife Sightings</a>',
    '<a href="/drivers">Local Gypsy Drivers</a>',
    '<a href="/guide/about-jawai">Travel Guide</a>',
    '<a href="/guide/rajasthan-10-day-itinerary-jawai">Rajasthan 10-Day Itinerary</a>',
    '<a href="/guide/udaipur-to-jawai-jodhpur-circuit">Udaipur–Jawai–Jodhpur</a>',
    '<a href="/guide/jaipur-ranthambore-jawai-wildlife-circuit">Jaipur &amp; Ranthambore Safari</a>',
    '<a href="/guide/ranakpur-kumbhalgarh-jawai-heritage-route">Ranakpur &amp; Kumbhalgarh</a>',
    '<a href="/guide/jodhpur-jaisalmer-jawai-desert-safari">Jodhpur &amp; Jaisalmer Circuit</a>',
    '<a href="/guide/jawai-vs-ranthambore-bandhavgarh-kabini">India Safari Comparison</a>',
    '<a href="/guide/india-2-week-itinerary-golden-triangle-jawai">India 2-Week Itinerary</a>',
    '<a href="/guide/solo-female-travel-rajasthan-jawai-safety">Solo Female Rajasthan Safety</a>',
    '<a href="/guide/luxury-safari-camps-india-jawai-alternatives">Luxury Safari Camps India</a>',
    '<a href="/articles">Travel Articles</a>',
    '<a href="/list-property">List Your Property</a>',
    '<a href="/about">About</a>',
    '<a href="/contact">Contact</a>',
  ].join(' · ');

  let innerHtml = '';

  if (normalized === '/') {
    const guidesList = TOURISM_GUIDES.map(
      (g) => `<li><a href="/guide/${escapeHtml(g.slug)}">${escapeHtml(g.title)}</a> — ${escapeHtml(g.summary)}</li>`
    ).join('');
    const articlesList = getPublishedArticles(now)
      .map(
        (a) =>
          `<li><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a> — ${escapeHtml(a.excerpt)}</li>`
      )
      .join('');
    const villagesList = JAWAI_VILLAGES.map(
      (v) => `<li>${escapeHtml(v.name)} (${escapeHtml(v.distanceFromDam)}): ${escapeHtml(v.summary)}</li>`
    ).join('');
    const faqList = HOME_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');

    innerHtml = `
      <h1>Jawai Travel Guide – India Leopard Safari, Luxury Tented Camps &amp; Live Map</h1>
      <p>Independent English travel guide to Jawai, Rajasthan built for international travelers from the USA, UK, Canada, Australia, and Europe. Plan private 4x4 leopard safaris in Bera granite hills, compare luxury tented camps and boutique resorts, estimate your trip budget in USD, GBP, CAD, AUD, or EUR, check live °F/°C weather, and map an effortless Udaipur-to-Jodhpur Rajasthan wildlife holiday.</p>
      <h2>International Jawai Travel Guide Chapters</h2><ul>${guidesList}</ul>
      <h2>Villages &amp; Safari Zones Around Jawai Dam</h2><ul>${villagesList}</ul>
      <h2>International Wildlife &amp; Itinerary Articles</h2><ul>${articlesList}</ul>
      <h2>Frequently Asked Questions for International Visitors</h2><dl>${faqList}</dl>
    `;
  } else if (normalized === '/map') {
    const faqHtml = MAP_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Live Travel Map – Jawai Hotels, Jawai Safari Camp, Village Map &amp; Places Nearby</h1>
      <p>Explore the live Rajasthan map around Jawai Bandh, Jawai Dam, Bera leopard hills, Sena, Perwa, Bisalpur, Sumerpur (10 km from Jawai Dam), and Falna. Use live location (your location) as a map near me to find popular places near me, Jawai hotels, Jawai camp &amp; safari camps, wildlife Jawai viewpoints, and Jawai station / railway station near me on our open map in travel.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/gallery') {
    const galleryItems = JAWAI_GALLERY_PHOTOS.map(
      (p) => `<li><strong>${escapeHtml(p.titleEn)}</strong> (${escapeHtml(p.locationEn)}): ${escapeHtml(p.captionEn)}</li>`
    ).join('');
    innerHtml = `
      <h1>Experience Jawai in Frames – Photo Gallery</h1>
      <p>Browse ${JAWAI_GALLERY_PHOTOS.length} original, copyright-free visuals of Jawai Dam, Bera leopard granite hills, migratory birds, Rabari pastoral heritage, and Rajasthan starry nights.</p>
      <ul>${galleryItems}</ul>
    `;
  } else if (normalized === '/explore') {
    const faqHtml = EXPLORE_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Travel Planner, 3-Day Itinerary, USD/GBP Budget &amp; Live Weather</h1>
      <p>Free international trip planning toolkit for Jawai, Rajasthan: customize a 1 to 4 day wildlife itinerary, estimate stay, private 4x4 safari, and airport transfer budgets in USD, GBP, CAD, AUD, or EUR, view the 12-month safari calendar, explore Udaipur/Jodhpur flight and express rail connections, check live °F/°C weather and golden hour, and track 12 wildlife species.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/list-property') {
    innerHtml = `
      <h1>List Your Jawai Hotel, Resort, Leopard Camp or Safari Free – 0% Commission</h1>
      <p>Own a hotel, boutique resort, homestay, leopard camp, restaurant, or safari service in Bera, Jawai Bandh, Sena, Perwa, Bisalpur, Sumerpur, Falna, or Bijapur? Submit your property free on JAWAI CONNECT or claim your existing OpenStreetMap listing to receive direct tourist calls and WhatsApp inquiries with zero commission.</p>
    `;
  } else if (normalized === '/dam-status') {
    const faqHtml = DAM_STATUS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Dam Live Water Level Today (61.25 ft Gauge), 13 Spillway Gates &amp; Distance Guide</h1>
      <p>Monitor Jawai Dam reservoir gauge (max 61.25 ft / 7,327.5 MCFT) across the Jawai River in Pali, Rajasthan: 13 spillway gates status, 1957–2023 flood history, free public entry timings, road distances from Udaipur, Jodhpur, and Ajmer, plus today’s safari golden hour &amp; moon phase.</p>
      <h2>Jawai Dam Quick Facts &amp; City Distances</h2>
      <table>
        <tbody>
          <tr><th>River &amp; District</th><td>Jawai River (Luni tributary), Pali District, Rajasthan</td></tr>
          <tr><th>Built / Completed</th><td>1946 – 1957 (Maharaja Umaid Singh of Jodhpur)</td></tr>
          <tr><th>Full Water Level &amp; Capacity</th><td>61.25 ft · 7,327.5 MCFT · 13 Spillway Gates</td></tr>
          <tr><th>Entry Fee &amp; Best Timings</th><td>Free ($0 / ₹0) · 6:00–9:00 AM &amp; 4:00–6:30 PM</td></tr>
          <tr><th>Distance from Sumerpur / Falna</th><td>10 km from Sumerpur · 25 km from Falna Railway Station</td></tr>
          <tr><th>Nearest Airports &amp; Cities</th><td>Udaipur Airport (UDR) 145 km (3 hrs) · Jodhpur Airport (JDH) 165 km (3 hrs) · Jaipur 365 km</td></tr>
        </tbody>
      </table>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/trip-pass') {
    const faqHtml = TRIP_PASS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Safari Trip Pass PNG Maker &amp; 5-Zone Stay Comparator (Bera vs Perwa vs Sena)</h1>
      <p>Generate a free vintage Jawai Safari Trip Pass PNG for Instagram Stories and Pinterest, and compare where to stay across Bera, Perwa, Sena, Bisalpur, and Jawai Bandh / Sumerpur by leopard hill proximity, budget band, and rail access.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/rabari-heritage') {
    const faqHtml = RABARI_HERITAGE_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Rabari (Raika) Heritage, Leopard Coexistence &amp; Spoken Marwari Voice Phrasebook</h1>
      <p>Read four archival chapters on the centuries-old peaceful coexistence between Rabari pastoralists and Jawai’s granite-hill leopards, and practice 14 tap-to-listen Marwari and Godwari traveler greetings with native audio playback.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/sightings') {
    const faqHtml = SIGHTINGS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Leopard &amp; Wildlife Sightings Board by Hill Zone (Bera, Perwa, Sena)</h1>
      <p>View admin-verified zone-wise Jawai wildlife sightings across Bera granite hills, Perwa ridge, Sena hills, Kambeshwar, Devgiri hill, and Jawai Dam banks—with zero exact GPS coordinates to protect leopards and cubs.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/drivers') {
    const faqHtml = DRIVERS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Verified Local 4x4 Gypsy Drivers &amp; Village Guides in Jawai (0% Commission)</h1>
      <p>Connect directly by phone or WhatsApp with local 4x4 Gypsy drivers, Thar operators, and village naturalists across Bera, Perwa, Sena, Jawai Bandh, Sumerpur, and Falna—zero commission, no middlemen.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/day-trips') {
    const faqHtml = DAY_TRIPS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Ranakpur Jain Temple, Kumbhalgarh Fort &amp; Day Trips From Jawai, Rajasthan</h1>
      <p>Plan scenic 1-day heritage excursions from Jawai Leopard Hills and Bera: visit the 15th-century marble Ranakpur Jain Temple (~45 km / 1 hr), UNESCO-listed Kumbhalgarh Fort (~80 km / 2 hrs), Devgiri Mata hill cave shrine, Kambeshwar Mahadev, Parshuram Mahadev, and Narlai heritage village.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/essentials') {
    const faqHtml = ESSENTIALS_FAQS.map(
      (f) => `<dt>${escapeHtml(f.questionEn)}</dt><dd>${escapeHtml(f.answerEn)}</dd>`
    ).join('');
    innerHtml = `
      <h1>Jawai Travel Essentials: Packing Checklist, ATMs, Fuel &amp; Wildlife Photography Settings</h1>
      <p>Practical preparation guide for international travelers visiting Jawai, Rajasthan: nearest ATMs, pharmacies, hospitals, and fuel stations in Sumerpur (~10 km) and Falna, seasonal winter/summer safari packing checklist, and telephoto camera lens settings for wild leopard photography.</p>
      <h2>Frequently Asked Questions</h2><dl>${faqHtml}</dl>
    `;
  } else if (normalized === '/reviews') {
    innerHtml = `
      <h1>Jawai Traveler Reviews, Leopard Safari Experiences &amp; Verified Visitor Photos</h1>
      <p>Read verified visitor stories, honest Jawai leopard safari tips, luxury camp reflections, and real traveler photographs from Jawai Dam and Bera granite hills in Rajasthan, India.</p>
    `;
  } else if (getCountryGuideBySlug(normalized.replace(/^\/+/, ''))) {
    const country = getCountryGuideBySlug(normalized.replace(/^\/+/, ''))!;
    const routeList = country.sampleTenDayRoute
      .map((r) => `<li><strong>${escapeHtml(r.days)} — ${escapeHtml(r.stops)}:</strong> ${escapeHtml(r.highlight)}</li>`)
      .join('');
    const budgetList = country.budgetBands
      .map((b) => `<li><strong>${escapeHtml(b.tier)}:</strong> ${escapeHtml(b.threeDayTotal)} (${escapeHtml(b.nightlyRange)})</li>`)
      .join('');
    const faqHtml = country.faqs
      .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
      .join('');
    innerHtml = `
      <article>
        <h1>${escapeHtml(country.h1)}</h1>
        <p>${escapeHtml(country.heroSummary)}</p>
        <h2>Flights &amp; Airport Transfers from ${escapeHtml(country.countryName)}</h2>
        <p>${escapeHtml(country.flightHubs.departureCities)} → ${escapeHtml(country.flightHubs.internationalHubs)} → ${escapeHtml(country.flightHubs.domesticHop)}. ${escapeHtml(country.flightHubs.privateTransfer)}.</p>
        <h2>Trip Budgets in ${escapeHtml(country.currencyCode)}</h2>
        <ul>${budgetList}</ul>
        <h2>Recommended Rajasthan &amp; Jawai Itinerary</h2>
        <ul>${routeList}</ul>
        <h2>Frequently Asked Questions (${escapeHtml(country.countryName)} Travelers)</h2>
        <dl>${faqHtml}</dl>
      </article>
    `;
  } else if (normalized.startsWith('/guide/')) {
    const slug = normalized.slice('/guide/'.length);
    const guide = getGuideBySlug(slug) ?? TOURISM_GUIDES[0];
    const sectionsHtml = guide.sections
      .map(
        (s) =>
          `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('')}${
            s.bullets ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''
          }</section>`
      )
      .join('');
    const guideFaqs = GUIDE_FAQS_BY_SLUG[guide.slug];
    const faqHtml = guideFaqs
      ? `<section><h2>Frequently Asked Questions</h2><dl>${guideFaqs
          .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
          .join('')}</dl></section>`
      : '';
    innerHtml = `<article><h1>${escapeHtml(guide.title)}</h1><p>${escapeHtml(guide.summary)}</p>${sectionsHtml}${faqHtml}</article>`;
  } else if (normalized === '/articles') {
    const listHtml = getPublishedArticles(now)
      .map(
        (a) =>
          `<article><h2><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a></h2><p>${escapeHtml(a.excerpt)}</p></article>`
      )
      .join('');
    innerHtml = `<h1>Jawai Travel Articles &amp; Weekly Journal</h1><p>Original weekly tourism stories, itineraries, birdwatching notes, and open-data guides for Jawai, Rajasthan.</p>${listHtml}`;
  } else if (normalized.startsWith('/articles/')) {
    const slug = normalized.slice('/articles/'.length);
    const article = getArticleBySlug(slug, now);
    if (article) {
      const sectionsHtml = article.body
        .map(
          (b) =>
            `<section>${b.heading ? `<h2>${escapeHtml(b.heading)}</h2>` : ''}${b.paragraphs
              .map((p) => `<p>${escapeHtml(p)}</p>`)
              .join('')}</section>`
        )
        .join('');
      const relatedLinks = getPublishedArticles(now)
        .filter((a) => a.slug !== article.slug)
        .slice(0, 4)
        .map((a) => `<li><a href="/articles/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a></li>`)
        .join('');
      const guideLink = article.relatedGuideSlug
        ? `<p><a href="/guide/${escapeHtml(article.relatedGuideSlug)}">Read the full related Jawai regional guide</a></p>`
        : '';
      innerHtml = `<article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt)}</p>${sectionsHtml}</article><aside>${guideLink}<h2>More Jawai Guides</h2><ul>${relatedLinks}</ul></aside>`;
    }
  } else if (normalized === '/about') {
    innerHtml = `<h1>About JAWAI CONNECT</h1><p>An independent, open-data tourism discovery directory and original travel guide for Jawai Dam, Bera, and Pali district, Rajasthan powered by OpenStreetMap.</p>`;
  } else if (normalized === '/contact') {
    innerHtml = `<h1>Contact, Listing Corrections &amp; Removal Requests</h1><p>Submit a correction or removal request for a Jawai OpenStreetMap listing, or learn how to update records directly on OpenStreetMap.org.</p>`;
  } else if (normalized === '/privacy') {
    innerHtml = `<h1>Privacy Policy – JAWAI CONNECT</h1><p>Details on how JAWAI CONNECT handles browser geolocation, OpenStreetMap API queries, local caching, and contact requests.</p>`;
  } else if (normalized === '/disclaimer') {
    innerHtml = `<h1>Disclaimer &amp; OpenStreetMap Attribution</h1><p>JAWAI CONNECT is an informational directory only, powered by OpenStreetMap contributors under ODbL, with no hotel booking or commercial pricing claims.</p>`;
  }

  return `<header><nav>${navLinks}</nav></header><main>${innerHtml}</main>`;
}
