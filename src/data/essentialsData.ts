export type PackingSeason = 'winter' | 'summer' | 'monsoon';

export interface EmergencyContactItem {
  labelEn: string;
  labelHi: string;
  number: string;
  noteEn: string;
  noteHi: string;
}

export interface UtilityHub {
  townEn: string;
  townHi: string;
  distanceEn: string;
  distanceHi: string;
  servicesEn: string;
  servicesHi: string;
  tipEn: string;
  tipHi: string;
  lat: number;
  lng: number;
}

export interface PackingItem {
  id: string;
  textEn: string;
  textHi: string;
}

export interface CameraPresetRow {
  scenarioEn: string;
  scenarioHi: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
  noteEn: string;
  noteHi: string;
}

export const EMERGENCY_CONTACTS: EmergencyContactItem[] = [
  {
    labelEn: 'National All-in-One Emergency',
    labelHi: 'राष्ट्रीय आपातकालीन हेल्पलाइन',
    number: '112',
    noteEn: 'Police, medical & fire dispatch across Rajasthan',
    noteHi: 'राजस्थान में पुलिस, मेडिकल व फायर के लिए एकल नंबर',
  },
  {
    labelEn: 'Ambulance / Medical Emergency',
    labelHi: 'एम्बुलेंस / मेडिकल आपातकाल',
    number: '108',
    noteEn: '24×7 Rajasthan emergency ambulance service',
    noteHi: '24×7 राजस्थान इमरजेंसी एम्बुलेंस सेवा',
  },
  {
    labelEn: 'Police Control Room',
    labelHi: 'पुलिस कंट्रोल रूम',
    number: '100',
    noteEn: 'Nearest stations: Sumerpur, Nana & Bali (Pali district)',
    noteHi: 'नज़दीकी थाने: सुमेरपुर, नाना और बाली (पाली जिला)',
  },
  {
    labelEn: 'National Highway Assistance',
    labelHi: 'राष्ट्रीय राजमार्ग सहायता (NH-62)',
    number: '1033',
    noteEn: 'Roadside breakdown & ambulance along NH-62 / NH-27',
    noteHi: 'NH-62 / NH-27 पर वाहन खराबी व सड़क सहायता',
  },
  {
    labelEn: 'Indian Railways Enquiry',
    labelHi: 'भारतीय रेलवे पूछताछ',
    number: '139',
    noteEn: 'Live status for Falna (FA), Jawai Bandh (JWB) & Mori Bera',
    noteHi: 'फालना (FA), जवाई बांध (JWB) और मोरी बेरा ट्रेन जानकारी',
  },
  {
    labelEn: 'Women Safety Helpline',
    labelHi: 'महिला सुरक्षा हेल्पलाइन',
    number: '1090',
    noteEn: '24×7 Rajasthan Police women safety support',
    noteHi: '24×7 राजस्थान पुलिस महिला सहायता सेवा',
  },
  {
    labelEn: '24×7 International Tourist Helpline',
    labelHi: '24×7 अंतर्राष्ट्रीय पर्यटक हेल्पलाइन',
    number: '1363',
    noteEn: 'Ministry of Tourism multilingual 24×7 helpline (toll-free 1800-11-1363)',
    noteHi: 'पर्यटन मंत्रालय की 24×7 बहुभाषी पर्यटक सहायता सेवा',
  },
];

export const NEAREST_UTILITY_HUBS: UtilityHub[] = [
  {
    townEn: 'Sumerpur Town (Primary Hub)',
    townHi: 'सुमेरपुर कस्बा (मुख्य सुविधा केंद्र)',
    distanceEn: '10–14 km from Jawai Dam',
    distanceHi: 'जवाई बांध से 10–14 किमी',
    servicesEn: 'Multiple petrol & diesel pumps on NH-62, SBI/HDFC/ICICI/BoB ATMs, Government & private hospitals, 24×7 pharmacies, tyre & vehicle repair.',
    servicesHi: 'NH-62 पर कई पेट्रोल-डीजल पंप, SBI/HDFC/ICICI/BoB एटीएम, सरकारी व निजी अस्पताल, 24×7 मेडिकल स्टोर और कार मैकेनिक।',
    tipEn: 'Top up fuel and withdraw cash here before heading toward Bera or Sena camps.',
    tipHi: 'बेरा या सेना के कैंप में जाने से पहले यहीं से पेट्रोल भरवा लें और कैश निकाल लें।',
    lat: 25.1541,
    lng: 73.0811,
  },
  {
    townEn: 'Sheoganj (Twin Market Town)',
    townHi: 'शिवगंज (जुड़वां बाजार कस्बा)',
    distanceEn: '14–16 km from Jawai Dam',
    distanceHi: 'जवाई बांध से 14–16 किमी',
    servicesEn: 'Banks & ATMs, clinics, medical shops, highway fuel stations, and general travel supplies right across the Jawai river bridge from Sumerpur.',
    servicesHi: 'बैंक व एटीएम, क्लीनिक, मेडिकल स्टोर, हाईवे पेट्रोल पंप और यात्रा की सभी जरूरी सामग्री।',
    tipEn: 'Convenient stop if arriving from Sirohi, Mount Abu, or Ahmedabad side.',
    tipHi: 'सिरोही, माउंट आबू या अहमदाबाद की ओर से आते समय रुकने का आसान केंद्र।',
    lat: 25.1465,
    lng: 73.0637,
  },
  {
    townEn: 'Falna Junction Hub',
    townHi: 'फालना जंक्शन क्षेत्र',
    distanceEn: '22–28 km from Bera / Jawai Dam',
    distanceHi: 'बेरा / जवाई बांध से 22–28 किमी',
    servicesEn: 'Major express railway station, station-road ATMs, private hospitals, fuel pumps, taxi stands, and grocery stores.',
    servicesHi: 'प्रमुख एक्सप्रेस रेलवे स्टेशन, स्टेशन रोड एटीएम, निजी अस्पताल, पेट्रोल पंप, टैक्सी स्टैंड और जनरल स्टोर।',
    tipEn: 'Best arrival supply stop for train travelers heading directly to Bera or Perwa.',
    tipHi: 'ट्रेन से बेरा या परवा पहुंचने वाले यात्रियों के लिए सबसे सुविधाजनक पड़ाव।',
    lat: 25.2367,
    lng: 73.2414,
  },
  {
    townEn: 'Bera & Jawai Bandh Villages',
    townHi: 'बेरा और जवाई बांध गांव',
    distanceEn: '0–10 km (Safari Core Belt)',
    distanceHi: '0–10 किमी (मुख्य सफारी क्षेत्र)',
    servicesEn: 'Small village shops for drinking water, tea, and basic snacks. Very limited ATM availability; UPI works where Jio/Airtel 4G signal is steady.',
    servicesHi: 'पीने का पानी, चाय व सामान्य सामान की छोटी दुकानें। एटीएम सीमित हैं; जियो/एयरटेल नेटवर्क वाले हिस्सों में UPI चलता है।',
    tipEn: 'Carry ₹2,000–₹3,000 (~$25–$35 USD) in small INR notes for chai stops & tips; withdraw INR at Visa/Mastercard ATMs in Sumerpur or Udaipur/Jodhpur airports.',
    tipHi: 'स्थानीय चाय, मंदिर और छोटे खर्चों के लिए ₹2,000–₹3,000 नकद छोटे नोटों में रखें।',
    lat: 25.0528,
    lng: 73.1782,
  },
];

export const PACKING_CHECKLISTS: Record<PackingSeason, PackingItem[]> = {
  winter: [
    { id: 'w1', textEn: 'Warm windproof jacket + thermal layer (41–46°F / 5–8°C open-jeep mornings)', textHi: 'गर्म विंडप्रूफ जैकेट व इनर (सुबह खुली जीप में 5–8°C ठंड)' },
    { id: 'w2', textEn: 'Woollen cap, neck buff & light gloves for dawn drives', textHi: 'ऊनी टोपी, मफलर/नेक बफ और हल्के दस्ताने' },
    { id: 'w3', textEn: 'Earthy neutral clothes (olive, khaki, beige, brown — avoid bright neon)', textHi: 'मिट्टी/जंगल रंग के कपड़े (खाकी, ऑलिव, भूरा — चमकीले रंग से बचें)' },
    { id: 'w4', textEn: 'Closed walking shoes with grip for granite steps & temples', textHi: 'अच्छी ग्रिप वाले बंद जूते (चट्टानों व मंदिर सीढ़ियों के लिए)' },
    { id: 'w5', textEn: 'Polarized sunglasses, lip balm & SPF 50 sunscreen for bright afternoons', textHi: 'धूप का चश्मा, लिप बाम और SPF 50 सनस्क्रीन' },
    { id: 'w6', textEn: 'Binoculars (8×42 or 10×42) for spotting distant leopards & cranes', textHi: 'दूरबीन (8×42 या 10×42) — दूर पहाड़ी पर लेपर्ड व पक्षी देखने के लिए' },
    { id: 'w7', textEn: 'Power bank (10,000+ mAh) & offline map downloaded before arrival', textHi: 'पावर बैंक और पहले से डाउनलोड किया गया ऑफलाइन मैप' },
    { id: 'w8', textEn: 'Passport & India e-Visa printout (for international travelers) or Gov ID + small INR cash', textHi: 'पासपोर्ट / सरकारी पहचान पत्र (आधार) और छोटे नकद नोट' },
  ],
  summer: [
    { id: 's1', textEn: 'Breathable cotton/linen full-sleeve shirts in khaki or beige', textHi: 'हल्के सूती/लिनन फुल-स्लीव कपड़े (खाकी या बेज रंग)' },
    { id: 's2', textEn: 'Wide-brim safari hat & cotton scarf to shield from dry afternoon dust', textHi: 'चौड़ी किनारी वाली सफारी टोपी और सूती स्कार्फ' },
    { id: 's3', textEn: 'Insulated 1L steel water bottle + ORS electrolyte sachets', textHi: '1 लीटर थर्मल पानी की बोतल और ORS इलेक्ट्रोलाइट पैकेट' },
    { id: 's4', textEn: 'High-SPF sunscreen & UV-protection sunglasses', textHi: 'हाई-SPF सनस्क्रीन और UV प्रोटेक्शन धूप का चश्मा' },
    { id: 's5', textEn: 'Light cotton wrap for breezy late-evening jeep rides', textHi: 'शाम की हवादार जीप सफारी के लिए हल्का सूती जैकेट/शॉल' },
    { id: 's6', textEn: 'Dust-proof zip pouch for camera lenses and smartphone', textHi: 'कैमरा लेंस और फोन को धूल से बचाने के लिए ज़िप पाउच' },
    { id: 's7', textEn: 'Passport / Government photo ID, travel insurance & personal prescriptions', textHi: 'पासपोर्ट / सरकारी पहचान पत्र और व्यक्तिगत दवाइयाँ' },
  ],
  monsoon: [
    { id: 'm1', textEn: 'Compact rain poncho or breathable waterproof shell jacket', textHi: 'हल्का रेन पोंचो या वॉटरप्रूफ जैकेट' },
    { id: 'm2', textEn: 'Quick-dry trousers & anti-slip trekking/trail shoes (wet granite is slick)', textHi: 'जल्दी सूखने वाले कपड़े और एंटी-स्लिप जूते (भीगी चट्टानें फिसलन भरी होती हैं)' },
    { id: 'm3', textEn: 'Waterproof rain cover & silica gel packets for camera gear', textHi: 'कैमरे के लिए रेन कवर और नमी रोकने वाले सिलिका जेल पैकेट' },
    { id: 'm4', textEn: 'Mosquito & insect repellent cream for dusk around reservoir banks', textHi: 'शाम को बांध किनारे मच्छरों से बचाव की क्रीम/स्प्रे' },
    { id: 'm5', textEn: 'Microfiber lens cloths (high humidity causes quick lens fogging)', textHi: 'माइक्रोफाइबर लेंस क्लॉथ (नमी से लेंस पर भाप साफ करने के लिए)' },
    { id: 'm6', textEn: 'Spare pair of socks & dry zip-lock bag for phone/documents', textHi: 'अतिरिक्त मोजे और फोन/दस्तावेज़ों के लिए वॉटरप्रूफ ज़िप बैग' },
  ],
};

export const CAMERA_SETTINGS_TABLE: CameraPresetRow[] = [
  {
    scenarioEn: 'Granite Ridge Leopard (Dawn / Dusk)',
    scenarioHi: 'चट्टान पर तेंदुआ (सुबह / शाम)',
    lens: '200–500mm / 100–400mm',
    aperture: 'f/5.6 – f/6.3',
    shutter: '1/1000s – 1/1600s',
    iso: 'Auto (800–3200)',
    noteEn: 'Use beanbag on jeep rail; switch to Animal Eye-AF & silent burst.',
    noteHi: 'जीप रेल पर बीनबैग रखें; एनिमल आई-AF और साइलेंट बर्स्ट मोड चुनें।',
  },
  {
    scenarioEn: 'Jawai Dam Flamingos & Migratory Cranes',
    scenarioHi: 'जवाई बांध फ्लेमिंगो व प्रवासी पक्षी',
    lens: '300–600mm',
    aperture: 'f/6.3 – f/7.1',
    shutter: '1/2000s (in flight)',
    iso: 'Auto (400–1600)',
    noteEn: 'Underexpose by -0.3 EV to preserve crisp white feathers at sunrise.',
    noteHi: 'सफेद पंखों की डिटेल बचाने के लिए -0.3 EV कम एक्सपोज़र रखें।',
  },
  {
    scenarioEn: 'Granite Hills, Dam & Rabari Portraits',
    scenarioHi: 'ग्रेनाइट पहाड़ियां, बांध व रबारी संस्कृति',
    lens: '24–70mm / 35mm',
    aperture: 'f/4 – f/8',
    shutter: '1/250s – 1/500s',
    iso: '100 – 400',
    noteEn: 'Always ask polite permission before photographing local villagers.',
    noteHi: 'स्थानीय ग्रामीणों की तस्वीर लेने से पहले विनम्रता से अनुमति जरूर लें।',
  },
  {
    scenarioEn: 'Jawai Starry Night & Granite Silhouette',
    scenarioHi: 'जवाई तारों भरी रात और पहाड़ियां',
    lens: '14–24mm wide',
    aperture: 'f/1.8 – f/2.8',
    shutter: '15s – 20s',
    iso: '1600 – 3200',
    noteEn: 'Requires sturdy tripod on camp courtyard; best during New Moon weeks.',
    noteHi: 'मजबूत ट्राइपॉड आवश्यक; अमावस्या के आसपास सबसे साफ आकाश दिखता है।',
  },
];

export const PHOTO_ETHICS_EN = [
  'Never use camera flash or bright LED spotlights on leopards, owls, or nocturnal wildlife.',
  'Request your jeep driver to switch off the engine once positioned—both for wildlife calm and vibration-free telephoto sharpness.',
  'Maintain respectful distance from females with cubs and never encourage drivers to drive off established rocky tracks.',
  'Ask warm permission before taking portraits of Rabari shepherds or temple priests; share the preview screen with them.',
];

export const PHOTO_ETHICS_HI = [
  'तेंदुए, उल्लू या किसी भी वन्यजीव पर कभी कैमरा फ्लैश या तेज टॉर्च लाइट न डालें।',
  'सही जगह रुकने पर जीप का इंजन बंद करवाएं — इससे वन्यजीव शांत रहते हैं और टेलीफोटो शॉट बिना कंपन के शार्प आते हैं।',
  'शावकों वाली मादा तेंदुए से सुरक्षित दूरी रखें और ड्राइवर को तय रास्ते से बाहर जाने के लिए न कहें।',
  'रबारी चरवाहों या पुजारियों की फोटो लेने से पहले सम्मानपूर्वक अनुमति लें और उन्हें स्क्रीन पर फोटो दिखाएं।',
];
