import { JAWAI_VILLAGES } from './villages.ts';

export interface VillageFaqItem {
  question: string;
  answer: string;
}

export interface VillageLandingProfile {
  slug: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  eyebrow: string;
  heroImage: string;
  heroAlt: string;
  heroCaption: string;
  introSummary: string;
  nearestStation: string;
  nearestAirport: string;
  stayStyle: string;
  bestFor: string;
  typicalSafariAccess: string;
  essentialsAccess: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  highlights: string[];
  practicalTips: string[];
  nearbySlugs: string[];
  relatedGuideSlugs: string[];
  keywords: string[];
  faqs: VillageFaqItem[];
  updatedAt: string;
}

export const VILLAGE_LANDING_PROFILES: VillageLandingProfile[] = [
  {
    slug: 'jawai-bandh',
    name: 'Jawai Bandh',
    seoTitle: 'Jawai Bandh Stays, Dam Viewpoints & Train Guide | JAWAI CONNECT',
    seoDescription:
      'Plan your stay near Jawai Bandh dam and JWB railway station. Compare viewpoints, sunrise birding, safari access, distance to Bera hills, and local tips.',
    h1: 'Jawai Bandh: Reservoir Stays, Dam Viewpoints & Rail Gateway',
    eyebrow: 'At the Reservoir · JWB Station Belt',
    heroImage: '/gallery-images/jawai-dam-golden-hero.jpg',
    heroAlt: 'Golden sunrise view across Jawai Dam reservoir and granite hills near Jawai Bandh',
    heroCaption: 'Jawai Dam shoreline and granite embankments at sunrise near Jawai Bandh station',
    introSummary:
      'Sitting directly beside Western Rajasthan’s largest reservoir and the Jawai Bandh (JWB) railway station, this settlement is the most convenient arrival point for train travelers, birders, and visitors wanting quick sunset access to the dam wall.',
    nearestStation: 'Jawai Bandh (JWB) — ~3 km (5–10 min)',
    nearestAirport: 'Udaipur (UDR) ~140 km / Jodhpur (JDH) ~165 km',
    stayStyle: 'Riverside lodges, practical hotels & mid-range resorts',
    bestFor: 'Rail arrivals, dam sunsets, migratory birders & short stopovers',
    typicalSafariAccess: 'Morning 5:30–8:30 AM & Evening 4:00–7:00 PM drives to dam & Bera tracks',
    essentialsAccess: 'Basic shops at station; ATMs, fuel & pharmacy in Sumerpur (~10 km)',
    overviewHeading: 'Why Stay Right Beside Jawai Bandh',
    overviewParagraphs: [
      'Jawai Bandh offers the shortest commute between an express rail platform and the water. Built along the Luni tributary between 1946 and 1957, the reservoir draws marsh crocodiles to its sunlit masonry banks and thousands of migratory flamingos, pelicans, and demoiselle cranes from October to March.',
      'Unlike the deeper granite-hill belt around Bera and Perwa, properties near Jawai Bandh feel more open and connected to main approach roads toward NH 62. Many travelers base themselves here for 1–2 nights when arriving late by train, combining dawn birding on the dam with private 4×4 Gypsy leopard safaris southward into the hills.',
    ],
    highlights: [
      'Direct access to the 61.25 ft Jawai Dam embankment and 13 spillway gates.',
      'Fastest transfer from Jawai Bandh (JWB) railway station — ideal for zero-stress arrivals.',
      'Prime sunrise and sunset light for marsh crocodiles and winter migratory bird photography.',
      'Easy 15–20 minute hop into Bera’s prime leopard boulder corridors for evening drives.',
    ],
    practicalTips: [
      'Confirm pickup in advance if your train reaches Jawai Bandh (JWB) after sunset, as local autos are limited.',
      'Public entry to the Jawai Dam embankment is free ($0 / ₹0); always follow posted guardrails near spillway zones.',
      'Withdraw cash and top up fuel in Sumerpur (~10 km northwest on NH 62) before heading onto evening tracks.',
    ],
    nearbySlugs: ['sena', 'sumerpur', 'bera'],
    relatedGuideSlugs: ['jawai-dam-travel-guide', 'how-to-reach', 'best-time-to-visit'],
    keywords: [
      'Jawai Bandh hotels',
      'Jawai Bandh stay',
      'Jawai Bandh railway station JWB',
      'places to stay near Jawai Dam',
      'Jawai Dam viewpoint guide',
    ],
    faqs: [
      {
        question: 'How far is Jawai Dam from Jawai Bandh railway station?',
        answer:
          'Jawai Dam embankment sits roughly 3 km from Jawai Bandh (JWB) railway station, usually a 5–10 minute drive by jeep or station cab.',
      },
      {
        question: 'Is there an entry fee to visit Jawai Dam at Jawai Bandh?',
        answer:
          'No. Public viewing along the Jawai Dam embankment is free. Only private 4×4 Gypsy safari drives into the surrounding hills carry a vehicle fee.',
      },
      {
        question: 'Can I spot leopards while staying at Jawai Bandh?',
        answer:
          'Yes. Local 4×4 Gypsy drivers pick up guests directly from Jawai Bandh stays and drive 15–20 minutes south into the granite hills of Bera, Sena, and Perwa for morning and evening leopard safaris.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'bera',
    name: 'Bera',
    seoTitle: 'Bera Leopard Camps, Luxury Stays & Safari Guide | JAWAI CONNECT',
    seoDescription:
      'Discover why Bera is the heart of Jawai leopard country. Compare luxury tented camps, boutique lodges, granite hill safari drives, and Falna/UDR transfers.',
    h1: 'Bera: Heart of Jawai’s Free-Roaming Leopard Hills',
    eyebrow: '10 km South of Dam · Premier Safari Belt',
    heroImage: '/gallery-images/leopard-golden-boulder.jpg',
    heroAlt: 'Wild Indian leopard resting atop warm granite boulders in Bera hills, Jawai',
    heroCaption: 'Ancient granite outcrops surrounding Bera village — core habitat for free-roaming leopards',
    introSummary:
      'Bera is the iconic centerpiece of Jawai wildlife tourism—a rural hamlet ringed by billion-year-old granite domes where 55+ free-roaming leopards live peacefully alongside local Rabari shepherds with no fenced lottery gates.',
    nearestStation: 'Mori Bera (MOI) ~4 km / Jawai Bandh (JWB) ~12 km / Falna (FA) ~26 km',
    nearestAirport: 'Udaipur (UDR) ~135 km (~2.5–3 hrs) / Jodhpur (JDH) ~175 km (~3 hrs)',
    stayStyle: 'Luxury tented camps, heritage lodges & boutique wildlife retreats',
    bestFor: 'Photographers, luxury safari seekers, couples & dedicated leopard tracking',
    typicalSafariAccess: 'Immediate hill access — 5:30–8:30 AM & 4:00–7:00 PM open 4×4 Gypsy drives',
    essentialsAccess: 'Limited village shops; nearest ATMs, hospital & fuel in Sumerpur (~20 km)',
    overviewHeading: 'Why Bera Is Jawai’s Most Sought-After Base',
    overviewParagraphs: [
      'When international wildlife magazines talk about Jawai’s extraordinary human-leopard coexistence, they are usually picturing Bera. Steep caves stacked inside sun-warmed granite hills shelter generations of leopards just minutes from village courtyards and pastoral cattle tracks.',
      'Staying inside the Bera belt minimizes transfer time before dawn: your open 4×4 Gypsy climbs onto rocky ridgelines within minutes of leaving camp. The village also anchors Rajasthan’s boutique safari hospitality scene, from lantern-lit canvas suites to family-run stone bungalows.',
    ],
    highlights: [
      'Closest village base to the highest density of granite caves and leopard boulders.',
      'Rich Rabari cultural landscape with sunrise chai rituals and traditional herding lanes.',
      'Unobstructed golden-hour photography backdrops framed by raw Aravalli rock formations.',
      'No single government safari gate — flexible private 4×4 tracking routes every drive.',
    ],
    practicalTips: [
      'Book luxury tented camps well ahead for October to March peak winter dates.',
      'Pack warm fleece layers and a windbreaker for early-morning open Gypsy drives between November and February.',
      'Keep a safe distance during sightings, stay seated in the vehicle, and never use flash photography.',
    ],
    nearbySlugs: ['perwa', 'sena', 'jawai-bandh'],
    relatedGuideSlugs: ['leopard-safari-guide', 'jawai-safari-camps', 'jawai-hotels-resorts-stay'],
    keywords: [
      'Bera leopard camp',
      'Bera Rajasthan hotels',
      'Bera safari guide',
      'luxury tented camps Bera',
      'best place to stay in Jawai',
    ],
    faqs: [
      {
        question: 'Is Bera better than Jawai Bandh for leopard safaris?',
        answer:
          'Bera places you directly beside the core granite hills and luxury tented camps, saving 15–20 minutes on dawn drives. Jawai Bandh is closer to the dam wall and railway station.',
      },
      {
        question: 'What is the typical price of a private 4×4 Gypsy safari in Bera?',
        answer:
          'A private 3-hour open 4×4 Gypsy safari around Bera typically costs around $45–$75 USD (confirm exact inclusions and pickup directly with your camp or local driver).',
      },
      {
        question: 'Which railway station is closest to Bera?',
        answer:
          'Mori Bera (MOI) is closest for select regional trains, while Jawai Bandh (JWB, ~12 km) and Falna Junction (FA, ~26 km) offer better long-distance express connections from Mumbai, Delhi, and Ahmedabad.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'sena',
    name: 'Sena',
    seoTitle: 'Sena Village Stays & Quiet Safari Camps Near Jawai | JAWAI CONNECT',
    seoDescription:
      'Explore Sena village between Jawai Dam and Bera granite hills. Discover peaceful boutique camps, bouldered landscapes, drive times, and local safari tips.',
    h1: 'Sena: Quiet Boulder Valley Between Jawai Dam & Bera',
    eyebrow: '5 km Southeast of Dam · Scenic Valley Belt',
    heroImage: '/gallery-images/wilderness-tents-dusk.jpg',
    heroAlt: 'Lantern-lit canvas safari tents nestled beneath granite hills in Sena valley, Jawai',
    heroCaption: 'Lantern-lit luxury tents tucked inside quiet granite valleys around Sena',
    introSummary:
      'Tucked neatly between Jawai Dam and the Bera leopard hills, Sena is a serene pastoral valley framed by seasonal streams, granite hillocks, and low-density boutique camps.',
    nearestStation: 'Jawai Bandh (JWB) ~7 km / Falna (FA) ~22 km',
    nearestAirport: 'Udaipur (UDR) ~140 km / Jodhpur (JDH) ~168 km',
    stayStyle: 'Boutique tented camps, eco-retreats & mid-range safari resorts',
    bestFor: 'Quiet retreats, stargazing, balanced dam + leopard access',
    typicalSafariAccess: 'Quick 10–15 min reach to both dam shoreline and eastern granite tracks',
    essentialsAccess: 'Minimal local shops; use Sumerpur (~15 km) or Falna (~22 km) for ATMs & fuel',
    overviewHeading: 'The Best-Positioned Quiet Corridor in Jawai',
    overviewParagraphs: [
      'Sena sits right in the geographic sweet spot of the Jawai ecosystem: far enough south of the highway corridor to enjoy dark night skies and quiet mornings, yet just 5 km from the southern rim of Jawai Dam. Travelers staying here avoid backtracking between the reservoir and the granite caves.',
      'Seasonal rain channels weave past Sena’s farmland and scrub hills, attracting peacocks, spotted owlets, Indian hares, and patrolling leopards around dusk. It has quickly become a favorite base for travelers who want scenic calm without paying ultra-luxury lodge tariffs.',
    ],
    highlights: [
      'Balanced location — roughly 10–15 minutes to both Jawai Dam and Bera granite tracks.',
      'Exceptionally dark rural skies ideal for Milky Way astrophotography in winter.',
      'Peaceful village lanes bordered by rocky ridges and seasonal streams.',
      'Strong mix of boutique mid-range and upscale tented camps with direct road access.',
    ],
    practicalTips: [
      'Ask your camp host to arrange sunset viewpoints facing both the western granite ridge and the dam basin.',
      'Mobile data can dip near rocky hill bases — save offline Google Maps or the Jawai Pocket Card beforehand.',
      'Sena works brilliantly for a 2-night stay combining one dam-birding dawn and two hill leopard drives.',
    ],
    nearbySlugs: ['jawai-bandh', 'bera', 'bisalpur'],
    relatedGuideSlugs: ['jawai-3-day-itinerary', 'jawai-safari-camps', 'jawai-wildlife-guide'],
    keywords: [
      'Sena Jawai camps',
      'Sena village hotels Rajasthan',
      'quiet safari stay Jawai',
      'stays between Jawai Dam and Bera',
    ],
    faqs: [
      {
        question: 'How far is Sena from Jawai Dam and Bera?',
        answer:
          'Sena lies roughly 5 km southeast of Jawai Dam and around 8–10 km northeast of Bera village, giving easy access to both zones.',
      },
      {
        question: 'Is Sena good for families and stargazing?',
        answer:
          'Yes. Its low light pollution and calm countryside setting make Sena ideal for relaxed family stays, birding walks, and clear winter night skies.',
      },
      {
        question: 'Which months are best to stay in Sena?',
        answer:
          'October to March offers mild daytime weather, lush post-monsoon greenery in early winter, and optimal sunrise/sunset light for photography.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'perwa',
    name: 'Perwa',
    seoTitle: 'Perwa Hills Jawai: Offbeat Leopard Camps & Stay Guide | JAWAI CONNECT',
    seoDescription:
      'Discover Perwa village in Jawai — raw granite ridges, quiet offbeat safari tracks, boutique stays, and direct access to leopard hills away from crowds.',
    h1: 'Perwa: Offbeat Granite Ridges & Uncrowded Safari Tracks',
    eyebrow: '8 km Southeast of Dam · Quiet Hill Hamlet',
    heroImage: '/gallery-images/ancient-granite-caves.jpg',
    heroAlt: 'Dramatic sunlit granite caves and boulder ridges near Perwa village, Jawai',
    heroCaption: 'Sunlit granite crevices and ridgelines across the quiet Perwa safari belt',
    introSummary:
      'Perwa is a quiet agricultural hamlet nestled directly against Jawai’s dramatic eastern rock ridges—loved by repeat wildlife photographers and slow travelers looking for fewer safari vehicles.',
    nearestStation: 'Jawai Bandh (JWB) ~11 km / Falna (FA) ~25 km',
    nearestAirport: 'Udaipur (UDR) ~132 km (~2.5–3 hrs) / Jodhpur (JDH) ~175 km',
    stayStyle: 'Boutique wildlife camps, farmstays & private heritage lodges',
    bestFor: 'Photographers, offbeat travelers, uncrowded dawn safaris & nature walks',
    typicalSafariAccess: 'Immediate boulder tracks with lower vehicle density than main Bera hills',
    essentialsAccess: 'Rural area — complete fuel, ATM & pharmacy errands in Sumerpur or Falna',
    overviewHeading: 'Why Photographers Favor Perwa’s Granite Belt',
    overviewParagraphs: [
      'Sitting southeast of Jawai Dam and slightly east of Bera, Perwa blends working farmland with bold granite outcrops that catch first light beautifully. Because fewer day-trippers pass through these lanes, morning drives often feel remarkably private.',
      'Beyond leopard tracking, Perwa shines for early countryside walks alongside stone walls, peacocks calling at daybreak, blue bulls (nilgai), and Rabari shepherds herding sheep and goats between rock shelters.',
    ],
    highlights: [
      'Dramatic eastern granite ridges catching clean sunrise backlight for wildlife frames.',
      'Noticeably calmer safari tracks with fewer competing jeeps during peak season.',
      'Direct countryside feel combining boulder wilderness with living Marwar farmland.',
      'Short cross-link road east toward Bisalpur, Bijapur, and the Ranakpur foothills.',
    ],
    practicalTips: [
      'Choose a lodge that provides an experienced local tracker familiar with Perwa’s rocky back-tracks.',
      'Respect local farm boundaries during village walks and always ask permission before photographing residents.',
      'Combine a morning drive in Perwa hills with a sunset stop overlooking Jawai Dam (~15–20 minutes away).',
    ],
    nearbySlugs: ['bera', 'sena', 'bisalpur'],
    relatedGuideSlugs: ['leopard-safari-guide', 'jawai-wildlife-guide', 'nearby-villages'],
    keywords: [
      'Perwa Jawai camps',
      'Perwa leopard hills',
      'offbeat Jawai safari stay',
      'Perwa village Rajasthan',
    ],
    faqs: [
      {
        question: 'Is Perwa part of the main Jawai leopard zone?',
        answer:
          'Yes. Perwa sits directly inside the connected granite hill ecosystem just east of Bera and 8 km southeast of Jawai Dam.',
      },
      {
        question: 'Are there fewer safari jeeps in Perwa compared to Bera?',
        answer:
          'Generally yes. While sightings are shared across connected hills, Perwa’s back tracks tend to feel quieter and less crowded during peak winter weekends.',
      },
      {
        question: 'How do travelers reach Perwa from Udaipur Airport?',
        answer:
          'A pre-booked private transfer from Udaipur Maharana Pratap Airport (UDR) takes roughly 2.5–3 hours (~132 km) via the scenic Aravalli corridor toward Ranakpur and Bijapur.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'bisalpur',
    name: 'Bisalpur',
    seoTitle: 'Bisalpur Jawai: Eastern Aravalli Stays & Heritage Guide | JAWAI CONNECT',
    seoDescription:
      'Guide to Bisalpur village on the eastern flank of Jawai Dam. Explore quiet heritage stays, countryside tracks, distance to Ranakpur, and travel tips.',
    h1: 'Bisalpur: Eastern Catchment Village Toward the Aravallis',
    eyebrow: '6 km East of Dam · Rural Heritage Belt',
    heroImage: '/gallery-images/village-stone-lanes.jpg',
    heroAlt: 'Quiet sunlit stone lanes and rustic walls in Bisalpur village near Jawai',
    heroCaption: 'Traditional stone lanes and pastoral stillness along Jawai’s eastern catchment belt',
    introSummary:
      'Lying 6 km east of Jawai Dam along the corridor linking Jawai to Bijapur and Ranakpur, Bisalpur delivers authentic rural Rajasthan calm framed by rocky foothills and farmland.',
    nearestStation: 'Jawai Bandh (JWB) ~9 km / Falna (FA) ~18 km',
    nearestAirport: 'Udaipur (UDR) ~130 km / Jodhpur (JDH) ~170 km',
    stayStyle: 'Countryside farmstays, heritage homes & boutique retreats',
    bestFor: 'Slow travel, cultural heritage, cycling & Ranakpur day-trip combos',
    typicalSafariAccess: '15–20 min drive to Jawai Dam shoreline & Sena/Bera hill zones',
    essentialsAccess: 'Village market basics; major supplies in Falna (~18 km) or Sumerpur (~16 km)',
    overviewHeading: 'An Authentic Slow-Travel Base East of the Dam',
    overviewParagraphs: [
      'Bisalpur sits at the natural transition where Jawai’s flat reservoir plains rise gradually into the forested Aravalli foothills. Travelers who enjoy heritage architecture, quiet morning chai in stone lanes, and uncluttered countryside views find Bisalpur refreshingly grounded.',
      'Its eastern road link cuts travel time when pairing Jawai with Ranakpur Jain Temple (~35–40 km away), making it a smart stopover for guests driving between Udaipur and Jodhpur.',
    ],
    highlights: [
      'Direct eastern corridor positioning toward Bijapur and Ranakpur Jain Temple.',
      'Authentic village life far removed from busy highway traffic.',
      'Scenic countryside tracks popular for morning cycling and birdwatching walks.',
      'Shorter run to Falna Junction (FA) compared to deeper southern villages.',
    ],
    practicalTips: [
      'Use Bisalpur as a peaceful base if planning a half-day heritage excursion to Ranakpur Jain Temple.',
      'Confirm whether your stay includes safari transfers in an open 4×4 Gypsy into the Bera/Sena hills.',
      'Carry small INR notes for tea stalls and local craft markets.',
    ],
    nearbySlugs: ['bijapur', 'sena', 'jawai-bandh'],
    relatedGuideSlugs: ['ranakpur-kumbhalgarh-jawai-heritage-route', 'nearby-villages', 'about-jawai'],
    keywords: [
      'Bisalpur Jawai stay',
      'Bisalpur Pali Rajasthan',
      'rural farmstay near Jawai Dam',
      'stays near Ranakpur and Jawai',
    ],
    faqs: [
      {
        question: 'How far is Bisalpur from Jawai Dam?',
        answer:
          'Bisalpur sits roughly 6 km east of Jawai Dam, about a 10–15 minute drive along rural paved roads.',
      },
      {
        question: 'Can I easily visit Ranakpur Jain Temple from Bisalpur?',
        answer:
          'Yes. Heading east through Bijapur puts Ranakpur Jain Temple within roughly an hour’s scenic drive along the Aravalli foothills.',
      },
      {
        question: 'Which railway station serves Bisalpur best?',
        answer:
          'Jawai Bandh (JWB, ~9 km) is closest for regional trains, while Falna Junction (FA, ~18 km) has frequent express trains from major Indian cities.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'sumerpur',
    name: 'Sumerpur',
    seoTitle: 'Sumerpur Hotels, ATMs, Fuel & NH 62 Gateway to Jawai | JAWAI CONNECT',
    seoDescription:
      'Complete traveler guide to Sumerpur, the main town on NH 62 near Jawai Dam (10 km). Find practical hotels, ATMs, fuel pumps, pharmacies, and highway routes.',
    h1: 'Sumerpur: Practical NH 62 Gateway, Hotels & Essential Hub',
    eyebrow: '10 km Northwest of Dam · Highway & Utility Hub',
    heroImage: '/gallery-images/marwar-countryside-dusk.jpg',
    heroAlt: 'Evening highway landscape near Sumerpur looking across the Marwar plains toward Jawai',
    heroCaption: 'Open Marwar plains along National Highway 62 connecting Sumerpur to Jawai Dam',
    introSummary:
      'Sitting on National Highway 62 just 10 km northwest of Jawai Dam, Sumerpur is the primary market and utility town serving every safari belt—offering budget hotels, ATMs, fuel stations, pharmacies, clinics, and local eateries.',
    nearestStation: 'Jawai Bandh (JWB) ~11 km / Falna (FA) ~26 km',
    nearestAirport: 'Jodhpur (JDH) ~150 km (~2.5–3 hrs) / Udaipur (UDR) ~155 km',
    stayStyle: 'Budget highway hotels, business stays & family guesthouses',
    bestFor: 'Budget travelers, road-trippers on NH 62, ATM/fuel stops & late arrivals',
    typicalSafariAccess: '20–30 min drive into Jawai Dam viewpoints & Bera safari zones',
    essentialsAccess: 'Full hub: 24/7 fuel stations, ATMs, banks, hospitals, pharmacies & mechanics',
    overviewHeading: 'Why Every Jawai Road-Tripper Passes Through Sumerpur',
    overviewParagraphs: [
      'While luxury canvas camps hide deep among the boulders of Bera and Perwa, Sumerpur is where real logistics happen. Whether you are renting a car from Jodhpur, withdrawing cash for local safari fees, buying camera batteries, or needing a reliable pharmacy, Sumerpur has the region’s widest services.',
      'For budget-conscious travelers or late-night highway arrivals along NH 62, staying in Sumerpur keeps accommodation costs low while keeping Jawai Dam within a straightforward 15–20 minute drive.',
    ],
    highlights: [
      'Main hub on NH 62 linking Jodhpur, Pali, Sirohi, Abu Road, and Ahmedabad.',
      'Best availability of ATMs, petrol/diesel pumps, hospitals, and pharmacies near Jawai.',
      'Most practical selection of affordable hotels and local Rajasthani dining.',
      'Convenient refueling checkpoint before heading into remote granite-hill villages.',
    ],
    practicalTips: [
      'Fill your fuel tank and withdraw needed cash in Sumerpur before driving south into Bera or Perwa.',
      'If arriving late at night from Jodhpur Airport (JDH), staying one night in Sumerpur avoids dark rural tracks.',
      'Start early (by 5:00 AM) from Sumerpur if booking a morning leopard safari around Bera (~25–30 minutes away).',
    ],
    nearbySlugs: ['jawai-bandh', 'bera', 'falna'],
    relatedGuideSlugs: ['how-to-reach', 'travel-safety-tips', 'best-time-to-visit'],
    keywords: [
      'Sumerpur hotels near Jawai Dam',
      'ATMs near Jawai Bandh',
      'petrol pump near Jawai',
      'NH 62 Jawai route',
      'budget hotels Jawai Rajasthan',
    ],
    faqs: [
      {
        question: 'How far is Sumerpur from Jawai Dam?',
        answer:
          'Sumerpur is about 10 km northwest of Jawai Dam along a smooth paved road connecting to NH 62 (roughly 15–20 minutes by car).',
      },
      {
        question: 'Where are the nearest ATMs, hospitals, and petrol pumps to Jawai?',
        answer:
          'Sumerpur (10 km from Jawai Dam) and Falna (19 km) are the main hubs for ATMs, fuel stations, pharmacies, clinics, and grocery supplies.',
      },
      {
        question: 'Is Sumerpur a good budget base for a Jawai safari?',
        answer:
          'Yes. Sumerpur offers affordable hotels and easy dining while allowing you to join morning or evening 4×4 Gypsy safaris with local Jawai drivers.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'falna',
    name: 'Falna',
    seoTitle: 'Falna Junction (FA) Hotels & Rail Transfer to Jawai | JAWAI CONNECT',
    seoDescription:
      'Complete guide to Falna Junction (FA) — the best major railway station for Jawai Leopard Safari, Ranakpur & Kumbhalgarh. Check distance, hotels & transfers.',
    h1: 'Falna Junction (FA): Major Rail Hub for Jawai & Ranakpur',
    eyebrow: '19 km Northeast of Dam · Broad-Gauge Express Hub',
    heroImage: '/gallery-images/ranakpur-aravalli-road.jpg',
    heroAlt: 'Tree-lined Aravalli corridor road connecting Falna Junction to Ranakpur and Jawai',
    heroCaption: 'Main paved approach linking Falna Junction (FA) to Jawai Dam and Ranakpur hills',
    introSummary:
      'Falna Junction (FA) is the most reliable major express railway station serving Jawai, connecting directly with Mumbai, Delhi, Ahmedabad, Jaipur, and Jodhpur—with smooth paved transfers to Bera camps and Ranakpur Temple.',
    nearestStation: 'Falna Junction (FA) — In town (major express halt)',
    nearestAirport: 'Udaipur (UDR) ~125 km / Jodhpur (JDH) ~150 km',
    stayStyle: 'Transit hotels, family lodges & heritage guesthouses',
    bestFor: 'Overnight train travelers, Ranakpur combos & easy highway transit',
    typicalSafariAccess: '25–35 min private cab transfer to Jawai Dam & Bera safari camps',
    essentialsAccess: 'Full rail town: ATMs, taxis, pharmacies, restaurants & fuel stations',
    overviewHeading: 'Best Railway Station for Direct Trains to Jawai',
    overviewParagraphs: [
      'While Jawai Bandh (JWB) is physically closer to the reservoir, far more long-distance superfast trains halt at Falna Junction (FA). Travelers arriving overnight from Mumbai Central, Delhi, Ahmedabad, or Jaipur almost always find faster connections and smoother station cab availability here.',
      'Falna also sits perfectly at the crossroads between Jawai (~19–25 km southwest) and the world-famous Ranakpur Jain Temple (~35 km southeast), making it ideal for travelers combining wildlife safaris with Marwar marble heritage.',
    ],
    highlights: [
      'Major broad-gauge express halt on the Delhi–Jaipur–Ahmedabad–Mumbai trunk line.',
      'Strongest station cab availability and ATM/pharmacy infrastructure on the eastern side.',
      'Equal-ease jump to both Jawai leopard camps and Ranakpur Jain Temple.',
      'Ideal overnight transit base if your train arrives late at night or departs early morning.',
    ],
    practicalTips: [
      'Verify exact pickup vehicle type with your camp — standard sedans reach most hotels easily, while remote camps use 4×4 jeeps.',
      'Allow at least 45–50 minutes from Bera or Perwa camps to reach Falna Junction (FA) comfortably before train departure.',
      'Pick up water, snacks, and cash near the station road before heading into rural safari zones.',
    ],
    nearbySlugs: ['bijapur', 'jawai-bandh', 'sumerpur'],
    relatedGuideSlugs: ['how-to-reach', 'ranakpur-kumbhalgarh-jawai-heritage-route', 'jawai-3-day-itinerary'],
    keywords: [
      'Falna railway station to Jawai',
      'Falna Junction FA hotels',
      'nearest major train station to Jawai',
      'Falna to Bera distance',
      'Falna to Ranakpur distance',
    ],
    faqs: [
      {
        question: 'Which is better for Jawai: Falna Junction (FA) or Jawai Bandh (JWB)?',
        answer:
          'Falna Junction (FA) has far more express train halts from Mumbai, Delhi, Ahmedabad, and Jaipur, plus easier taxi availability. Jawai Bandh (JWB) is closer (~3 km) if your specific train stops there.',
      },
      {
        question: 'How far is Falna railway station from Jawai Dam and Bera?',
        answer:
          'Falna Junction (FA) is about 19–25 km from Jawai Dam (roughly 25–35 minutes by car) and around 26–32 km from Bera leopard camps.',
      },
      {
        question: 'Are hotels available near Falna station for overnight arrivals?',
        answer:
          'Yes. Falna town offers several clean transit hotels and guesthouses near the station road, ideal before heading to Jawai or Ranakpur the next morning.',
      },
    ],
    updatedAt: '2026-12-23',
  },
  {
    slug: 'bijapur',
    name: 'Bijapur',
    seoTitle: 'Bijapur Heritage Resorts & Aravalli Stays Near Jawai | JAWAI CONNECT',
    seoDescription:
      'Discover Bijapur, a peaceful heritage town between Jawai Dam and Ranakpur Jain Temple. Compare heritage resorts, Aravalli views, and road-trip routes.',
    h1: 'Bijapur: Heritage Resorts & Aravalli Foothills Near Jawai',
    eyebrow: '12 km East of Dam · Heritage & Foothills Belt',
    heroImage: '/gallery-images/hilltop-shrine-sunrise.jpg',
    heroAlt: 'Sunrise light across rocky Aravalli foothills and heritage shrine near Bijapur, Jawai',
    heroCaption: 'Aravalli foothill vistas linking Bijapur heritage stays with Ranakpur and Jawai Dam',
    introSummary:
      'Positioned 12 km east of Jawai Dam along the scenic Aravalli corridor to Ranakpur and Kumbhalgarh, Bijapur pairs aristocratic Rajput heritage hospitality with tranquil orchards and foothill landscapes.',
    nearestStation: 'Falna (FA) ~18 km / Jawai Bandh (JWB) ~16 km',
    nearestAirport: 'Udaipur (UDR) ~120 km (~2.5 hrs) / Jodhpur (JDH) ~175 km',
    stayStyle: 'Heritage resorts, palace-style retreats & countryside farmstays',
    bestFor: 'Heritage lovers, luxury road-trippers, Udaipur–Jodhpur stopovers & wellness stays',
    typicalSafariAccess: '20–25 min morning/evening drive into Jawai Dam & eastern granite zones',
    essentialsAccess: 'Quiet town shops; ATMs, fuel & major rail links in Falna (~18 km)',
    overviewHeading: 'A Refined Heritage Alternative to Boulder Camps',
    overviewParagraphs: [
      'Bijapur charms travelers who prefer thick stone courtyards, gardens, and historic Marwar hospitality over canvas tents. Set against the lower Aravalli foothills, it offers cool breezes, peacocks across quiet lawns, and seamless access to both Jawai’s wildlife and Ranakpur’s carved marble temples.',
      'It is especially popular among international guests driving the Udaipur–Ranakpur–Jawai–Jodhpur circuit who want a relaxed 2-night midpoint that feels culturally rich without big-city congestion.',
    ],
    highlights: [
      'Closest Jawai stay belt to Ranakpur Jain Temple and Kumbhalgarh Fort day trips.',
      'Peaceful heritage resorts, gardens, and family-friendly courtyards.',
      'Shorter scenic drive from Udaipur Airport (UDR) via the Aravalli hill road.',
      'Easy morning/evening excursion access to Jawai Dam birding and leopard drives.',
    ],
    practicalTips: [
      'Ideal for combining one day of Jawai leopard & dam safari with a second day exploring Ranakpur and Kumbhalgarh.',
      'Check if your chosen resort provides private open 4×4 Gypsy transfers directly into Bera/Sena zones.',
      'Pack comfortable walking shoes for stone lanes, temple steps at Ranakpur, and foothill trails.',
    ],
    nearbySlugs: ['bisalpur', 'falna', 'perwa'],
    relatedGuideSlugs: ['ranakpur-kumbhalgarh-jawai-heritage-route', 'udaipur-to-jawai-jodhpur-circuit', 'jawai-hotels-resorts-stay'],
    keywords: [
      'Bijapur Jawai resorts',
      'Bijapur heritage hotels Rajasthan',
      'Bijapur Pali stay guide',
      'hotels between Ranakpur and Jawai',
    ],
    faqs: [
      {
        question: 'How far is Bijapur from Jawai Dam and Ranakpur Temple?',
        answer:
          'Bijapur is approximately 12 km east of Jawai Dam (~20 minutes) and roughly 30–35 km west of Ranakpur Jain Temple (~45–55 minutes).',
      },
      {
        question: 'What kind of stays are popular in Bijapur?',
        answer:
          'Bijapur is best known for heritage courtyard resorts, quiet family-run retreats, and orchard farmstays backed by the Aravalli foothills.',
      },
      {
        question: 'Can travelers book leopard safaris while staying in Bijapur?',
        answer:
          'Yes. Most heritage stays and local Jawai drivers arrange morning and evening 4×4 Gypsy safaris covering the dam embankment and surrounding granite hill zones.',
      },
    ],
    updatedAt: '2026-12-23',
  },
];

export function getVillageLandingBySlug(slug: string): VillageLandingProfile | undefined {
  const normalized = slug.trim().toLowerCase();
  return VILLAGE_LANDING_PROFILES.find((v) => v.slug === normalized);
}

export function getVillageCoordinates(slug: string) {
  return JAWAI_VILLAGES.find((v) => v.slug === slug);
}
