import { GENERIC_LANDSCAPE_IMAGES } from './guides.ts';

export type CountryGuideSlug = 'from-usa' | 'from-uk' | 'from-canada' | 'from-australia';

export interface CountryFaqItem {
  question: string;
  answer: string;
}

export interface CountryGuideData {
  slug: CountryGuideSlug;
  countryName: string;
  shortLabel: string;
  hreflang: 'en-US' | 'en-GB' | 'en-CA' | 'en-AU';
  ogLocale: 'en_US' | 'en_GB' | 'en_CA' | 'en_AU';
  currencyCode: 'USD' | 'GBP' | 'CAD' | 'AUD';
  currencySymbol: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  h1: string;
  eyebrow: string;
  heroSummary: string;
  heroImage: string;
  heroCaption: string;
  quickFacts: { label: string; value: string }[];
  flightHubs: {
    departureCities: string;
    internationalHubs: string;
    domesticHop: string;
    privateTransfer: string;
    totalDoorToCamp: string;
  };
  budgetBands: {
    tier: string;
    nightlyRange: string;
    threeDayTotal: string;
    includes: string;
  }[];
  visaSummary: {
    visaType: string;
    processingTime: string;
    officialPortal: string;
    keyNotes: string[];
  };
  bestWindows: {
    season: string;
    weather: string;
    whyItFits: string;
  }[];
  sampleTenDayRoute: {
    days: string;
    stops: string;
    highlight: string;
  }[];
  faqs: CountryFaqItem[];
  updatedAt: string;
}

export const COUNTRY_GUIDES: CountryGuideData[] = [
  {
    slug: 'from-usa',
    countryName: 'United States',
    shortLabel: 'From USA',
    hreflang: 'en-US',
    ogLocale: 'en_US',
    currencyCode: 'USD',
    currencySymbol: '$',
    seoTitle: 'Rajasthan Holiday from USA – Jawai Leopard Safari | JAWAI CONNECT',
    seoDescription:
      'Plan a Jawai Rajasthan leopard safari from the USA: NYC/SFO/ORD flights to Udaipur, US passport e-Visa, USD luxury tented camp budgets & 10-day itinerary.',
    seoKeywords: [
      'Rajasthan holiday from USA',
      'Jawai leopard safari from USA',
      'India luxury wildlife tour from USA',
      'Jawai India tour for foreigners',
      'India leopard safari tour',
      'Rajasthan private tour',
      'Udaipur Jodhpur Jawai tour',
      'luxury wildlife stay India',
      'Rajasthan 10 day itinerary',
    ],
    h1: 'Rajasthan Holiday from USA: Complete Jawai Leopard Safari Guide',
    eyebrow: 'USA Traveler Edition · Prices in USD ($) & Weather in °F',
    heroSummary:
      'Everything American travelers need to add 2 or 3 unforgettable nights in Jawai Leopard Hills to a Rajasthan holiday—covering non-stop US flights to Delhi/Mumbai, Udaipur & Jodhpur private transfers, US e-Tourist Visa rules, and honest USD budgets.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.damHero,
    heroCaption:
      'Sunrise granite outcrops and reservoir waters in Jawai, Rajasthan—located midway between Udaipur and Jodhpur.',
    quickFacts: [
      { label: 'Best US Flight Gateways', value: 'JFK / EWR / SFO / ORD → Delhi (DEL) or Mumbai (BOM)' },
      { label: 'Nearest Domestic Airports', value: 'Udaipur (UDR, 3 hr drive) · Jodhpur (JDH, 3 hr drive)' },
      { label: 'Typical 3-Night Budget', value: '$780–$1,350 (Boutique) · $2,400–$4,500+ (Luxury Camp)' },
      { label: 'Peak Winter Weather', value: '45°F–80°F (Nov–Feb) · Crisp dawn drives, sunny afternoons' },
    ],
    flightHubs: {
      departureCities: 'New York (JFK/EWR), San Francisco (SFO), Chicago (ORD), Washington D.C. (IAD), Dallas (DFW)',
      internationalHubs: 'Non-stop to Delhi (DEL) or Mumbai (BOM) on United, Air India, or one-stop via Doha/Dubai/London',
      domesticHop: '1 hr 20 min daily flights from Delhi or Mumbai to Udaipur (UDR) or Jodhpur (JDH)',
      privateTransfer: '3 to 3.5 hrs in a private chauffeur-driven Toyota Innova Crysta (approx. $65–$85 one-way)',
      totalDoorToCamp: 'Plan 1 recovery night in Delhi or Udaipur before driving to Jawai via Ranakpur Jain Temple',
    },
    budgetBands: [
      {
        tier: 'Boutique Heritage & Eco-Lodge',
        nightlyRange: '$160 – $320 / night (couple)',
        threeDayTotal: '$780 – $1,350 (3 nights + 3 private safaris)',
        includes: 'Air-conditioned stone cottage, full board meals, 3 private 4x4 Gypsy drives & transfers',
      },
      {
        tier: 'Luxury Tented Safari Camp (Relais & Châteaux / Flagship)',
        nightlyRange: '$650 – $1,350+ / night (couple)',
        threeDayTotal: '$2,400 – $4,500+ (all-inclusive)',
        includes: 'Heated luxury canvas suite, twice-daily private naturalist drives, sundowners & gourmet dining',
      },
      {
        tier: 'Independent Mid-Range Stay + Direct Gypsy',
        nightlyRange: '$70 – $140 / night',
        threeDayTotal: '$420 – $680 (3 nights + 3 private safaris)',
        includes: 'Clean rural resort or homestay near Bera/Sena plus direct-hire local 4x4 Gypsy (~$45–$60/drive)',
      },
    ],
    visaSummary: {
      visaType: 'Indian e-Tourist Visa (30-Day, 1-Year, or 5-Year Multiple Entry)',
      processingTime: 'Usually approved in 48–72 hours online; apply at least 7–14 days before departure',
      officialPortal: 'indianvisaonline.gov.in (avoid third-party agencies charging extra fees)',
      keyNotes: [
        'US passports must have at least 6 months validity from arrival date and 2 blank visa pages.',
        'Print a paper copy of your Electronic Travel Authorization (ETA) before boarding your US departure flight.',
        'Carry $100–$200 in clean USD bills or withdraw Indian Rupees at Delhi/Mumbai/Udaipur airport ATMs.',
      ],
    },
    bestWindows: [
      {
        season: 'Thanksgiving & December Holidays (Nov – Jan)',
        weather: '45°F–77°F (7°C–25°C) · Dry, clear skies',
        whyItFits:
          'Peak leopard basking on sunlit granite boulders plus migratory flamingos and cranes at Jawai Dam. Book luxury camps 4–6 months ahead for Christmas/New Year.',
      },
      {
        season: 'Late Winter & Spring Break (Feb – Mar)',
        weather: '54°F–88°F (12°C–31°C) · Mild mornings, warm days',
        whyItFits:
          'Ideal for combining Jawai with Udaipur, Jodhpur, Jaipur, and Agra (Taj Mahal) with fewer holiday crowds and golden photography light.',
      },
      {
        season: 'Monsoon Green Escape (Jul – Sep)',
        weather: '75°F–93°F (24°C–34°C) · Dramatic emerald hills',
        whyItFits:
          'Unlike Ranthambore and Bandhavgarh which close for monsoon, Jawai stays open year-round with lush hills and dramatic reservoir views.',
      },
    ],
    sampleTenDayRoute: [
      { days: 'Days 1–2', stops: 'Delhi & Agra (Taj Mahal)', highlight: 'Arrive from USA, recover from jet lag, sunrise at the Taj Mahal' },
      { days: 'Days 3–4', stops: 'Jaipur (Pink City)', highlight: 'Amber Fort, Hawa Mahal, block-printing & heritage palace stay' },
      { days: 'Days 5–6', stops: 'Udaipur (City of Lakes)', highlight: 'Lake Pichola sunset cruise, City Palace, direct flight from Jaipur or Delhi' },
      { days: 'Days 7–8', stops: 'Jawai Leopard Hills (via Ranakpur)', highlight: '3–4 private 4x4 leopard safaris, Jawai Dam crocodiles & Rabari village walk' },
      { days: 'Days 9–10', stops: 'Jodhpur (Blue City) → Delhi → USA', highlight: 'Mehrangarh Fort, direct flight Jodhpur (JDH) to Delhi for your evening US return flight' },
    ],
    faqs: [
      {
        question: 'How do US travelers get to Jawai Rajasthan from New York, San Francisco, or Chicago?',
        answer:
          'Fly internationally from JFK, EWR, SFO, or ORD into Delhi (DEL) or Mumbai (BOM), take a 1 hr 20 min domestic flight to Udaipur (UDR) or Jodhpur (JDH), and finish with a scenic 3-hour private chauffeur transfer directly to your Jawai camp.',
      },
      {
        question: 'How much does a Jawai leopard safari holiday cost in USD?',
        answer:
          'A 3-night Jawai stay with 3 private 4x4 leopard safaris typically ranges from $780–$1,350 per couple at boutique lodges, or $2,400–$4,500+ all-inclusive at ultra-luxury tented camps. Private airport transfers cost around $65–$85 each way.',
      },
      {
        question: 'Is Jawai better than Ranthambore for American wildlife travelers?',
        answer:
          'They complement each other: Ranthambore is famed for Bengal tigers in fenced zones that require months-ahead permit lotteries, while Jawai offers uncrowded, open-countryside private 4x4 safaris with some of the highest wild leopard sighting consistency in India—and stays open even during monsoon.',
      },
      {
        question: 'Is Jawai safe for US families and solo travelers?',
        answer:
          'Yes. Jawai is one of the calmest, most welcoming rural areas in Rajasthan. Stays arrange vetted private airport drivers, English-speaking naturalists, and private open 4x4 vehicles suitable for couples, photographers, and families with children.',
      },
    ],
    updatedAt: '2026-12-15',
  },
  {
    slug: 'from-uk',
    countryName: 'United Kingdom',
    shortLabel: 'From UK',
    hreflang: 'en-GB',
    ogLocale: 'en_GB',
    currencyCode: 'GBP',
    currencySymbol: '£',
    seoTitle: 'Rajasthan Tour from UK – Jawai Leopard Safari | JAWAI CONNECT',
    seoDescription:
      'Plan a Jawai Rajasthan leopard safari holiday from the UK: London Heathrow flights to Udaipur/Jodhpur, UK e-Visa tips, GBP (£) budgets & 10-day itinerary.',
    seoKeywords: [
      'Rajasthan tour from UK',
      'Jawai leopard safari from UK',
      'India wildlife holiday from UK',
      'Jawai India tour for foreigners',
      'Rajasthan luxury wildlife tour',
      'India leopard safari tour',
      'Udaipur Jodhpur Jawai tour',
      'offbeat Rajasthan itinerary',
    ],
    h1: 'Rajasthan Tour from UK: Complete Jawai Leopard Safari Guide',
    eyebrow: 'UK Traveler Edition · Prices in GBP (£) & Winter Sun Guide',
    heroSummary:
      'A practical British traveler’s blueprint for combining Jawai’s wild granite leopard hills with Udaipur, Jodhpur, and Jaipur—covering direct London Heathrow (LHR) flights, UK passport e-Visa guidance, honest GBP (£) safari budgets, and half-term / winter sun timing.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
    heroCaption:
      'Ancient granite boulder hills in Bera and Jawai—the premier private leopard safari stopover between Udaipur and Jodhpur.',
    quickFacts: [
      { label: 'Best UK Flight Gateways', value: 'London Heathrow (LHR) / Gatwick / Manchester → DEL or BOM' },
      { label: 'Nearest Domestic Airports', value: 'Udaipur (UDR, 3 hrs) · Jodhpur (JDH, 3 hrs)' },
      { label: 'Typical 3-Night Budget', value: '£620–£1,080 (Boutique) · £1,900–£3,600+ (Luxury Camp)' },
      { label: 'Peak Winter Sun Weather', value: '8°C–27°C (Nov–Feb) · Crisp mornings, blue-sky afternoons' },
    ],
    flightHubs: {
      departureCities: 'London Heathrow (LHR), London Gatwick (LGW), Manchester (MAN), Birmingham (BHX), Edinburgh (EDI)',
      internationalHubs: 'Direct 9-hour overnight flights to Delhi (DEL) or Mumbai (BOM) on British Airways, Virgin Atlantic, or Air India',
      domesticHop: 'Frequent 1 hr 20 min Indigo / Air India flights from Delhi or Mumbai to Udaipur (UDR) or Jodhpur (JDH)',
      privateTransfer: '3 to 3.5 hrs via private air-conditioned car (~£50–£68 one-way) through the Aravalli hills',
      totalDoorToCamp: 'Overnight UK flights land early morning in Delhi/Mumbai, allowing a same-day hop to Udaipur or Jodhpur',
    },
    budgetBands: [
      {
        tier: 'Boutique Safari Lodge & Heritage Stay',
        nightlyRange: '£130 – £260 / night (couple)',
        threeDayTotal: '£620 – £1,080 (3 nights + 3 private safaris)',
        includes: 'Private suite or cottage, breakfast & dinner, 3 private 4x4 Gypsy drives & transfers',
      },
      {
        tier: 'Luxury Tented Safari Camp',
        nightlyRange: '£520 – £1,100+ / night (couple)',
        threeDayTotal: '£1,900 – £3,600+ (all-inclusive)',
        includes: 'Designer heated canvas tent, private naturalist, twice-daily 4x4 safaris & bush sundowners',
      },
      {
        tier: 'Independent Mid-Range + Local Gypsy',
        nightlyRange: '£55 – £115 / night',
        threeDayTotal: '£340 – £550 (3 nights + 3 private safaris)',
        includes: 'Comfortable countryside stay plus direct-hire local 4x4 Gypsy (~£38–£48 per 3-hour drive)',
      },
    ],
    visaSummary: {
      visaType: 'Indian e-Tourist Visa (30-Day, 1-Year, or 5-Year for British Citizens)',
      processingTime: 'Typically 2–4 working days online; apply at least 10 days before travel',
      officialPortal: 'indianvisaonline.gov.in (official Government of India portal)',
      keyNotes: [
        'UK passports require at least 6 months validity from arrival and two blank pages for entry stamps.',
        'British citizens qualify for the online e-Visa—no London High Commission visit is needed for standard tourism.',
        'Notify your UK bank (Monzo, Starling, Chase UK work smoothly for fee-free INR ATM withdrawals at airports).',
      ],
    },
    bestWindows: [
      {
        season: 'Autumn Half-Term & Pre-Christmas (Oct – Dec)',
        weather: '10°C–28°C · Warm sunshine, lush post-monsoon hills',
        whyItFits:
          'Escape grey UK autumn skies for crisp sunrise safaris, golden granite light, and peaceful pre-peak village roads.',
      },
      {
        season: 'January Winter Sun & February Half-Term (Jan – Feb)',
        weather: '7°C–26°C · Peak birding & boulder-basking leopards',
        whyItFits:
          'Jawai Dam fills with flamingos, bar-headed geese, and cranes while leopards sunbathe in full view on morning rock ledges.',
      },
      {
        season: 'Easter Holidays (Late Mar – Apr)',
        weather: '18°C–36°C · Dry terrain, active waterhole sightings',
        whyItFits:
          'Mornings and evenings remain pleasant in open 4x4s, and dry foliage creates clear wildlife sightlines.',
      },
    ],
    sampleTenDayRoute: [
      { days: 'Days 1–2', stops: 'Delhi & Jaipur', highlight: 'Arrive from London, explore Old Delhi or transfer to Jaipur palaces' },
      { days: 'Days 3–4', stops: 'Jodhpur (Blue City)', highlight: 'Mehrangarh Fort, stepwells, spice markets & blue-washed lanes' },
      { days: 'Days 5–7', stops: 'Jawai Leopard Hills (Bera)', highlight: '3–4 private 4x4 leopard drives, Jawai Dam crocodiles & Rabari cultural walk' },
      { days: 'Days 8–9', stops: 'Ranakpur Temple → Udaipur', highlight: '15th-century marble Jain temples en route to Lake Pichola' },
      { days: 'Day 10', stops: 'Udaipur (UDR) → Delhi/Mumbai → UK', highlight: 'Short domestic hop connecting smoothly to daytime/evening UK flights' },
    ],
    faqs: [
      {
        question: 'Do UK citizens need a visa for Jawai and Rajasthan?',
        answer:
          'Yes—British passport holders need an Indian e-Tourist Visa (30-day, 1-year, or 5-year), applied online at indianvisaonline.gov.in at least 4–10 days before flying. Print your approval notice before checking in at Heathrow or Manchester.',
      },
      {
        question: 'How much does a Jawai leopard safari cost in GBP (£)?',
        answer:
          'Expect £620–£1,080 per couple for a 3-night boutique lodge stay with 3 private safaris, or £1,900–£3,600+ all-inclusive for flagship luxury tented camps. Private 4x4 Gypsy drives booked independently cost around £38–£48 per session.',
      },
      {
        question: 'Can I reach Jawai easily between Udaipur and Jodhpur on a UK tour of Rajasthan?',
        answer:
          'Yes—Jawai sits almost exactly halfway between Udaipur (145 km / ~3 hrs via Ranakpur Jain Temple) and Jodhpur (165 km / ~3 hrs), making it the most natural 2- or 3-night wildlife break on a classic British Rajasthan itinerary.',
      },
      {
        question: 'What should UK travelers pack for winter safaris in Jawai?',
        answer:
          'From November to February, open 4x4 dawn drives drop to 6°C–10°C (43°F–50°F) before warming to 26°C by midday. Pack a warm fleece or light down jacket, beanie, earthy/neutral colors (olive, khaki, tan), sunglasses, and binoculars.',
      },
    ],
    updatedAt: '2026-12-15',
  },
  {
    slug: 'from-canada',
    countryName: 'Canada',
    shortLabel: 'From Canada',
    hreflang: 'en-CA',
    ogLocale: 'en_CA',
    currencyCode: 'CAD',
    currencySymbol: 'C$',
    seoTitle: 'India Wildlife Tour from Canada – Jawai Safari | JAWAI CONNECT',
    seoDescription:
      'Plan an India wildlife & Jawai leopard safari tour from Canada: Toronto/Vancouver flights to Delhi & Udaipur, Canadian e-Visa, CAD (C$) budgets & itinerary.',
    seoKeywords: [
      'India wildlife tour from Canada',
      'Rajasthan tour from Canada',
      'Jawai leopard safari from Canada',
      'Jawai India tour for foreigners',
      'India leopard safari tour',
      'India nature holiday',
      'Rajasthan 10 day itinerary',
    ],
    h1: 'India Wildlife Tour from Canada: Complete Jawai Leopard Safari Guide',
    eyebrow: 'Canadian Traveler Edition · Prices in CAD (C$) & Winter Escape Guide',
    heroSummary:
      'Trade Canadian winter snow for sunlit Aravalli granite hills and wild leopards in Rajasthan. Discover Toronto & Vancouver flight connections to Udaipur/Jodhpur, Canadian passport e-Visa guidance, transparent CAD (C$) budgets, and a balanced 12-day route.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.countrysideDusk,
    heroCaption:
      'Golden hour over the rural Jawai valley and granite boulders—an uncrowded wildlife sanctuary in southern Rajasthan.',
    quickFacts: [
      { label: 'Best Canadian Gateways', value: 'Toronto (YYZ) / Vancouver (YVR) / Montreal (YUL) → Delhi (DEL)' },
      { label: 'Nearest Domestic Airports', value: 'Udaipur (UDR, 3 hrs) · Jodhpur (JDH, 3 hrs)' },
      { label: 'Typical 3-Night Budget', value: 'C$1,080–C$1,850 (Boutique) · C$3,300–C$6,200+ (Luxury)' },
      { label: 'Peak Canadian Winter Escape', value: 'Nov – Mar · Warm 22°C–29°C sunlit afternoons' },
    ],
    flightHubs: {
      departureCities: 'Toronto Pearson (YYZ), Vancouver (YVR), Montreal (YUL), Calgary (YYC)',
      internationalHubs: 'Direct Air Canada / Air India flights YYZ/YVR → Delhi (DEL), or 1-stop via London, Frankfurt, Doha, or Dubai',
      domesticHop: 'Daily 1 hr 20 min flights from Delhi (DEL) to Udaipur (UDR) or Jodhpur (JDH)',
      privateTransfer: '3 to 3.5 hrs private chauffeur SUV from Udaipur or Jodhpur airport (approx. C$90–C$115 one-way)',
      totalDoorToCamp: 'Rest 1 night in Delhi or Udaipur after the long-haul flight before heading into Jawai',
    },
    budgetBands: [
      {
        tier: 'Boutique Safari Lodge & Heritage Retreat',
        nightlyRange: 'C$220 – C$440 / night (couple)',
        threeDayTotal: 'C$1,080 – C$1,850 (3 nights + 3 private safaris)',
        includes: 'Boutique room or stone cottage, all meals, 3 private 4x4 leopard drives & village walk',
      },
      {
        tier: 'Ultra-Luxury Tented Camp',
        nightlyRange: 'C$900 – C$1,850+ / night (couple)',
        threeDayTotal: 'C$3,300 – C$6,200+ (all-inclusive)',
        includes: 'Heated luxury tented suite, private naturalist, twice-daily private safaris & sundowners',
      },
      {
        tier: 'Independent Mid-Range + Local Gypsy',
        nightlyRange: 'C$95 – C$190 / night',
        threeDayTotal: 'C$580 – C$940 (3 nights + 3 private safaris)',
        includes: 'Countryside hotel/homestay near Bera or Sumerpur plus local 4x4 Gypsy (~C$65–C$85/drive)',
      },
    ],
    visaSummary: {
      visaType: 'Indian e-Tourist Visa (30-Day, 1-Year, or 5-Year for Canadian Citizens)',
      processingTime: 'Apply online 10–14 days before departure for stress-free approval',
      officialPortal: 'indianvisaonline.gov.in (official Government of India e-Visa portal)',
      keyNotes: [
        'Canadian passports must have at least 6 months validity from arrival in India and 2 blank visa pages.',
        'Check latest e-Visa availability before booking flights and print your ETA approval letter.',
        'No-FX-fee Canadian cards (Wealthsimple Cash, EQ Bank, Scotiabank Passport Visa) save 2.5% on hotel and ATM transactions.',
      ],
    },
    bestWindows: [
      {
        season: 'Canadian Winter Escape (Dec – Feb)',
        weather: '7°C–27°C · Sunny days, crisp desert-edge mornings',
        whyItFits:
          'Swap -15°C Canadian winters for bright Rajasthan sunshine, basking wild leopards, and thousands of migratory waterfowl at Jawai Dam.',
      },
      {
        season: 'March Break & Early Spring (Mar)',
        weather: '14°C–33°C · Warm, dry, crystal-clear skies',
        whyItFits:
          'Great visibility across dry granite ridges and effortless driving between Jaipur, Udaipur, Jawai, and Jodhpur.',
      },
      {
        season: 'Post-Monsoon Autumn (Oct – Nov)',
        weather: '14°C–31°C · Green Aravalli valleys & full reservoir',
        whyItFits:
          'Lush photography backdrops right after the rains, before December peak luxury-camp pricing begins.',
      },
    ],
    sampleTenDayRoute: [
      { days: 'Days 1–2', stops: 'Delhi & Agra', highlight: 'Arrive from Toronto/Vancouver, unwind, and visit the Taj Mahal at dawn' },
      { days: 'Days 3–4', stops: 'Jaipur', highlight: 'Hilltop forts, astronomy observatory & Rajasthani heritage dining' },
      { days: 'Days 5–6', stops: 'Udaipur', highlight: 'Romantic lakeside palaces, boat rides & Aravalli countryside' },
      { days: 'Days 7–9', stops: 'Jawai Leopard Hills (Bera)', highlight: '4 private 4x4 leopard safaris, crocodiles, flamingos & Rabari village visit' },
      { days: 'Days 10–12', stops: 'Jodhpur → Delhi → Canada', highlight: 'Mehrangarh Fort, spice bazaars & smooth domestic flight to Delhi for your return' },
    ],
    faqs: [
      {
        question: 'What is the easiest way to reach Jawai Rajasthan from Toronto or Vancouver?',
        answer:
          'Fly direct from Toronto (YYZ) or Vancouver (YVR) to Delhi (DEL), connect on a 1 hr 20 min domestic flight to Udaipur (UDR) or Jodhpur (JDH), and take a comfortable 3-hour private car transfer straight to your Jawai lodge.',
      },
      {
        question: 'How much does a Jawai leopard safari trip cost in Canadian Dollars (CAD)?',
        answer:
          'A 3-night boutique lodge stay with 3 private 4x4 leopard safaris averages C$1,080–C$1,850 per couple, while ultra-luxury tented camps run C$3,300–C$6,200+ all-inclusive.',
      },
      {
        question: 'How many days should Canadian visitors spend in Jawai?',
        answer:
          'Plan 2 to 3 nights (which allows 3 to 5 private sunrise and sunset safari drives). Three nights is ideal for wildlife photographers who also want a relaxed afternoon at Jawai Dam and a Rabari pastoral village walk.',
      },
      {
        question: 'Is Jawai suitable for combining with a classic Rajasthan heritage tour?',
        answer:
          'Absolutely. Because Jawai lies right between Udaipur and Jodhpur (near Ranakpur Jain Temple), it adds authentic wild nature and quiet luxury without any long detours.',
      },
    ],
    updatedAt: '2026-12-15',
  },
  {
    slug: 'from-australia',
    countryName: 'Australia',
    shortLabel: 'From Australia',
    hreflang: 'en-AU',
    ogLocale: 'en_AU',
    currencyCode: 'AUD',
    currencySymbol: 'A$',
    seoTitle: 'India Holiday from Australia – Jawai Leopard Safari | JAWAI CONNECT',
    seoDescription:
      'Plan an India wildlife & Jawai leopard safari holiday from Australia: Sydney/Melbourne flights to Udaipur/Jodhpur, Australian e-Visa, AUD (A$) budgets & itinerary.',
    seoKeywords: [
      'India holiday from Australia',
      'Rajasthan tour from Australia',
      'Jawai leopard safari from Australia',
      'Jawai India tour for foreigners',
      'India luxury wildlife tour',
      'India safari travel guide',
      'Udaipur Jodhpur Jawai tour',
    ],
    h1: 'India Holiday from Australia: Complete Jawai Leopard Safari Guide',
    eyebrow: 'Australian Traveler Edition · Prices in AUD (A$) & Seasonal Guide',
    heroSummary:
      'Plan an effortless Rajasthan wildlife escape from Sydney, Melbourne, Brisbane, or Perth—featuring direct and 1-stop flight paths into Udaipur & Jodhpur, Australian e-Visa essentials, realistic AUD (A$) luxury & boutique safari budgets, and summer-holiday timing.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.damHero,
    heroCaption:
      'Jawai Dam shoreline and ancient granite leopard hills—an extraordinary offbeat highlight on any Australian holiday to India.',
    quickFacts: [
      { label: 'Best Australian Gateways', value: 'Sydney (SYD) / Melbourne (MEL) / Perth (PER) → DEL or BOM' },
      { label: 'Nearest Domestic Airports', value: 'Udaipur (UDR, 3 hrs) · Jodhpur (JDH, 3 hrs)' },
      { label: 'Typical 3-Night Budget', value: 'A$1,200–A$2,080 (Boutique) · A$3,700–A$6,950+ (Luxury)' },
      { label: 'Peak Australian Holiday Fit', value: 'Dec–Jan Summer School Holidays & Oct–Mar dry season' },
    ],
    flightHubs: {
      departureCities: 'Sydney (SYD), Melbourne (MEL), Brisbane (BNE), Perth (PER), Adelaide (ADL)',
      internationalHubs: 'Direct Air India / Qantas flights to Delhi (DEL) or Bengaluru, or smooth 1-stop via Singapore (SQ) / Kuala Lumpur / Bangkok to Mumbai or Delhi',
      domesticHop: '1 hr 20 min daily flights from Delhi or Mumbai into Udaipur (UDR) or Jodhpur (JDH)',
      privateTransfer: '3 to 3.5 hrs private chauffeur SUV from Udaipur or Jodhpur (~A$100–A$130 one-way)',
      totalDoorToCamp: 'Minimal jet lag from Australia (+4.5 to +5.5 hr difference from AEST/AEDT) makes jumping straight into Rajasthan easy',
    },
    budgetBands: [
      {
        tier: 'Boutique Safari Lodge & Heritage Stay',
        nightlyRange: 'A$245 – A$495 / night (couple)',
        threeDayTotal: 'A$1,200 – A$2,080 (3 nights + 3 private safaris)',
        includes: 'Boutique cottage/tent, full-board meals, 3 private 4x4 leopard drives & village walk',
      },
      {
        tier: 'Luxury Tented Safari Camp',
        nightlyRange: 'A$1,000 – A$2,080+ / night (couple)',
        threeDayTotal: 'A$3,700 – A$6,950+ (all-inclusive)',
        includes: 'Designer tented suite, private naturalist, twice-daily 4x4 safaris, sundowners & fine dining',
      },
      {
        tier: 'Independent Mid-Range + Direct Gypsy',
        nightlyRange: 'A$110 – A$215 / night',
        threeDayTotal: 'A$650 – A$1,050 (3 nights + 3 private safaris)',
        includes: 'Clean rural stay near Bera/Sena plus direct local 4x4 Gypsy hire (~A$70–A$95 per safari)',
      },
    ],
    visaSummary: {
      visaType: 'Indian e-Tourist Visa (30-Day, 1-Year, or 5-Year for Australian Citizens)',
      processingTime: 'Generally approved within 48–72 hours online; apply 10+ days before travel',
      officialPortal: 'indianvisaonline.gov.in (official Government of India site)',
      keyNotes: [
        'Australian passports must have at least 6 months validity beyond your arrival date in India.',
        'Print a copy of your approved ETA letter to show at Sydney/Melbourne/Singapore check-in desks.',
        'Wise, Up Bank, or Macquarie debit cards offer zero international transaction fees for INR ATM withdrawals.',
      ],
    },
    bestWindows: [
      {
        season: 'Australian Summer Holidays (Dec – Jan)',
        weather: '7°C–26°C · Cool, dry Rajasthan winter perfection',
        whyItFits:
          'The #1 season in Jawai aligns directly with Australian Christmas & January summer school holidays—clear blue skies, active leopards, and winter flamingos.',
      },
      {
        season: 'Autumn / Easter School Break (Mar – Apr)',
        weather: '16°C–35°C · Warm, dry wildlife viewing',
        whyItFits:
          'Dry granite terrain makes spotting leopards on rocky ledges and crocodiles near shrinking water inlets easy during morning and evening drives.',
      },
      {
        season: 'Spring Escape (Oct – Nov)',
        weather: '14°C–31°C · Post-monsoon greenery & mild warmth',
        whyItFits:
          'Gorgeous green landscapes around Jawai Dam and fewer international crowds before December peak rates.',
      },
    ],
    sampleTenDayRoute: [
      { days: 'Days 1–2', stops: 'Delhi & Agra (Taj Mahal)', highlight: 'Easy time-zone transition from Australia, sunrise Taj Mahal visit' },
      { days: 'Days 3–4', stops: 'Jaipur', highlight: 'Amber Fort, pink sandstone architecture, textile ateliers & palaces' },
      { days: 'Days 5–6', stops: 'Udaipur', highlight: 'Lake Pichola sunset cruise, City Palace & Aravalli foothills' },
      { days: 'Days 7–8', stops: 'Jawai Leopard Hills (via Ranakpur)', highlight: '3–4 private 4x4 leopard safaris, Jawai Dam birds & Rabari heritage walk' },
      { days: 'Days 9–10', stops: 'Jodhpur → Delhi/Mumbai → Australia', highlight: 'Mehrangarh Fort & smooth evening connection back to Sydney/Melbourne/Singapore' },
    ],
    faqs: [
      {
        question: 'How do Australians travel to Jawai Rajasthan from Sydney or Melbourne?',
        answer:
          'Fly from Sydney, Melbourne, or Perth to Delhi or Mumbai (direct or via Singapore), take a 1 hr 20 min domestic flight to Udaipur (UDR) or Jodhpur (JDH), and enjoy a scenic 3-hour private chauffeur transfer straight to your Jawai safari camp.',
      },
      {
        question: 'How much does a Jawai leopard safari cost in Australian Dollars (AUD)?',
        answer:
          'A 3-night boutique lodge package with 3 private 4x4 leopard drives typically costs A$1,200–A$2,080 per couple, while ultra-luxury tented camps range from A$3,700–A$6,950+ all-inclusive.',
      },
      {
        question: 'Is December–January (Australian summer holidays) a good time to visit Jawai?',
        answer:
          'It is the very best time of year. December and January bring crisp, sunny Rajasthan winter weather (7°C–26°C), peak leopard visibility on sun-warmed granite boulders, and migratory flamingos at Jawai Dam. Book camps 4–6 months ahead for Christmas/New Year.',
      },
      {
        question: 'Is Jawai safe for Australian families and older travelers?',
        answer:
          'Yes. Rural communities around Bera and Sena are warm and peaceful, private 4x4 vehicles keep your group comfortable at your own pace, and boutique camps cater easily to Western dietary preferences and family schedules.',
      },
    ],
    updatedAt: '2026-12-15',
  },
];

export function getCountryGuideBySlug(slug: string): CountryGuideData | undefined {
  return COUNTRY_GUIDES.find((c) => c.slug === slug);
}
