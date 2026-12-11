import type { GuidePageData } from '../types/osm';

export const GENERIC_LANDSCAPE_IMAGES = {
  damHero: '/src/assets/images/jawai_dam_hero_1796904789304.jpg',
  graniteHills: '/src/assets/images/jawai_granite_hills_1796904786675.jpg',
  countrysideDusk: '/src/assets/images/jawai_countryside_dusk_1796904786751.jpg',
};

export const TOURISM_GUIDES: GuidePageData[] = [
  {
    slug: 'about-jawai',
    title: 'About Jawai',
    seoTitle: 'About Jawai, Rajasthan – Hills & Culture | JAWAI CONNECT',
    seoDescription:
      'Discover Jawai in Pali district, Rajasthan: ancient granite hills, Jawai Dam reservoir, pastoral Rabari heritage, and human-wildlife coexistence.',
    eyebrow: 'Regional Overview',
    readingTime: '4 min read',
    summary:
      'An introduction to the granite hillocks, seasonal river valley, and rural communities that define the Jawai landscape in southern Rajasthan.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.damHero,
    heroCaption: 'Generic regional landscape view of Jawai Dam waters and Aravalli granite formations at dawn.',
    mapFocus: {
      label: 'Jawai Dam Region, Rajasthan',
      lat: 25.0938,
      lng: 73.1518,
      zoom: 12,
      category: 'all',
    },
    practicalNotes: [
      { label: 'Region', value: 'Pali District, Rajasthan, India' },
      { label: 'Coordinates', value: '25.0938° N, 73.1518° E' },
      { label: 'Primary Geography', value: 'Granite inselbergs & Jawai River reservoir' },
      { label: 'Nearest Market Town', value: 'Sumerpur (~10 km)' },
    ],
    sections: [
      {
        heading: 'A Landscape Shaped by Ancient Granite',
        paragraphs: [
          'Situated in the Pali district of Rajasthan between Jodhpur and Udaipur, Jawai takes its name from the Jawai River, a tributary of the Luni basin. Unlike the vast sand dunes of western Thar, Jawai is defined by dramatic, smooth-weathered granite hills formed millions of years ago along the western edge of the Aravalli range.',
          'Over centuries, wind and monsoon rains have carved natural caves, crevices, and elevated rock ledges across these hills. Below them lie open scrublands, agricultural fields, and the expansive Jawai Dam reservoir—creating a varied terrain that supports both pastoral livelihoods and rich bird and mammal life.',
        ],
      },
      {
        heading: 'Coexistence and Rural Heritage',
        paragraphs: [
          'What makes Jawai distinct from fenced national parks is that much of the region is shared living countryside. Traditional villages—home to Rabari pastoralists, farmers, and artisans—sit directly at the base of the granite hills. Local customs emphasize respect for wildlife and careful stewardship of water and grazing lands.',
          'Visitors coming to Jawai experience a slower rhythm of travel: quiet village roads, small hillside shrines, sunrise reflections over the reservoir, and guided drives across rocky terrain rather than crowded urban sightseeing.',
        ],
      },
    ],
  },
  {
    slug: 'jawai-dam-travel-guide',
    title: 'Jawai Dam Travel Guide',
    seoTitle: 'Jawai Dam Travel Guide – Reservoir & Birds | JAWAI CONNECT',
    seoDescription:
      'Plan your visit to Jawai Dam in Pali, Rajasthan. Learn about dam history, sunrise viewpoints, winter migratory birds, and local access guidelines.',
    eyebrow: 'Landmark Guide',
    readingTime: '5 min read',
    summary:
      'Everything visitors need to know about western Rajasthan’s largest reservoir, its masonry embankment, scenic shoreline, and migratory bird season.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.damHero,
    heroCaption: 'Generic morning landscape illustration of the Jawai reservoir and surrounding hills.',
    mapFocus: {
      label: 'Jawai Dam, Pali',
      lat: 25.0938,
      lng: 73.1518,
      zoom: 13,
      category: 'tourist_places',
    },
    practicalNotes: [
      { label: 'Construction Era', value: 'Completed in 1957 across the Jawai River' },
      { label: 'Primary Role', value: 'Drinking water & irrigation for Pali and Jodhpur regions' },
      { label: 'Best Light', value: 'Early sunrise and late afternoon before dusk' },
      { label: 'Key Wildlife', value: 'Marsh crocodiles & winter migratory waterfowl' },
    ],
    sections: [
      {
        heading: 'History and Purpose of the Dam',
        paragraphs: [
          'Commissioned by Maharaja Umaid Singh of Jodhpur and completed in 1957, Jawai Dam is one of the largest reservoirs in western Rajasthan. Built across the Jawai River, it supplies vital drinking water to Jodhpur and surrounding towns in Pali district while supporting seasonal irrigation downstream.',
          'Because the reservoir is active public water infrastructure, visitors should observe posted signage, stay outside restricted operational zones, and avoid littering anywhere along the rocky banks.',
        ],
      },
      {
        heading: 'Viewpoints, Crocodiles, and Migratory Birds',
        paragraphs: [
          'The reservoir shoreline offers wide views where dark granite hillocks rise straight from the water. Along calmer rocky inlets, visitors frequently observe marsh crocodiles basking on sunlit boulders from a safe distance.',
          'From November through February, the shallow margins and islands attract migratory and resident birds including bar-headed geese, demoiselle cranes, flamingos, pelicans, cormorants, and herons. Bringing binoculars makes shoreline observation far more rewarding without disturbing nesting or resting flocks.',
        ],
        bullets: [
          'Visit shortly after sunrise for calm water reflections and active birdlife.',
          'Maintain a generous distance from the water’s edge due to mugger crocodiles and slippery granite slopes.',
          'Carry drinking water and sun protection, as shade along the embankment is minimal.',
        ],
      },
    ],
  },
  {
    slug: 'best-time-to-visit',
    title: 'Best Time to Visit Jawai',
    seoTitle: 'Best Time to Visit Jawai – Seasons Guide | JAWAI CONNECT',
    seoDescription:
      'Month-by-month weather guide for Jawai, Rajasthan. Compare winter birdwatching, spring drives, monsoon greenery, and summer heat before traveling.',
    eyebrow: 'Seasonal Planning',
    readingTime: '4 min read',
    summary:
      'A practical breakdown of Jawai’s winter, summer, and monsoon seasons to help you match your travel dates to weather, scenery, and road conditions.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.countrysideDusk,
    heroCaption: 'Generic dusk countryside view across the Jawai valley and granite horizon.',
    mapFocus: {
      label: 'Jawai Region Overview',
      lat: 25.075,
      lng: 73.145,
      zoom: 12,
      category: 'all',
    },
    practicalNotes: [
      { label: 'Peak Comfort', value: 'October to March (cool mornings, mild days)' },
      { label: 'Migratory Birds', value: 'November to February' },
      { label: 'Warm Season', value: 'April to June (hot afternoons; dawn/dusk travel only)' },
      { label: 'Monsoon Greens', value: 'July to September (lush hills, possible muddy tracks)' },
    ],
    sections: [
      {
        heading: 'Winter (October to March)',
        paragraphs: [
          'Winter is the most comfortable and popular season to explore Jawai. Daytime temperatures typically range from pleasant low-20s to upper-20s Celsius, while early mornings and evenings drop noticeably—especially during open-jeep drives across exposed hills.',
          'This is also peak season for migratory waterbirds at Jawai Dam, and skies are generally clear for photography and evening stargazing. Pack layered clothing, including a light windproof jacket and warm cap for pre-dawn outings in December and January.',
        ],
      },
      {
        heading: 'Summer (April to June)',
        paragraphs: [
          'Afternoon temperatures rise sharply across southern Rajasthan during April, May, and June, often exceeding 40°C. Midday outdoor exploration is not advised.',
          'However, early mornings and twilight hours remain quieter with fewer visitors, and drier vegetation can improve visibility across rocky slopes. Hydration, breathable cotton clothing, and sun protection are essential.',
        ],
      },
      {
        heading: 'Monsoon (July to September)',
        paragraphs: [
          'South-west monsoon showers transform the arid granite hills into vibrant olive and emerald green landscapes while replenishing the Jawai Dam reservoir. Streams flow briefly and the countryside feels remarkably fresh.',
          'Heavy rain can make unpaved rural tracks slippery or impassable for short periods, so check local weather and road conditions before planning off-road countryside excursions.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-reach',
    title: 'How to Reach Jawai',
    seoTitle: 'How to Reach Jawai – Jawai Station & Routes | JAWAI CONNECT',
    seoDescription:
      'Reach Jawai Dam & Bera via Jawai Bandh station (JWB), Falna Junction (FA), Mori Bera (MOI), Udaipur/Jodhpur airports & NH 62 road routes.',
    eyebrow: 'Transit & Routes',
    readingTime: '5 min read',
    summary:
      'Clear railway, airport, and highway connections to Jawai Bandh, Sumerpur, and Bera from Udaipur, Jodhpur, Ahmedabad, and Jaipur.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
    heroCaption: 'Generic countryside access road winding through Jawai’s granite boulder terrain.',
    mapFocus: {
      label: 'Jawai Bandh & Sumerpur Corridor',
      lat: 25.125,
      lng: 73.12,
      zoom: 11,
      category: 'hotels',
    },
    practicalNotes: [
      { label: 'Nearest Small Station', value: 'Jawai Bandh (JWB) & Mori Bera (MOI)' },
      { label: 'Major Express Hub', value: 'Falna Junction (FA) (~20–30 km)' },
      { label: 'Nearest Airports', value: 'Udaipur (UDR ~145 km) & Jodhpur (JDH ~165 km)' },
      { label: 'Highway Access', value: 'NH 62 via Sumerpur / Sirohi corridor' },
    ],
    sections: [
      {
        heading: 'By Train',
        paragraphs: [
          'Rail is one of the most convenient ways to reach Jawai. The broad-gauge Ahmedabad–Ajmer–Jaipur–Delhi corridor runs right past the region.',
          'Falna Junction (station code: FA) receives the widest range of long-distance express trains from Mumbai, Ahmedabad, Delhi, and Jaipur. Smaller stations at Jawai Bandh (JWB) and Mori Bera (MOI) sit even closer to the dam and Bera villages, with selective train halts. Always verify current Indian Railways schedules before booking.',
        ],
      },
      {
        heading: 'By Air',
        paragraphs: [
          'Two domestic airports provide straightforward road transfers into Jawai: Maharana Pratap Airport in Udaipur (roughly 2.5 to 3.5 hours by road depending on your exact village) and Jodhpur Airport (roughly 3 to 3.5 hours via Pali and Sumerpur).',
          'For international connections, Ahmedabad Airport in Gujarat is another practical option at roughly 4.5 to 5.5 hours by highway via Palanpur and Sirohi.',
        ],
      },
      {
        heading: 'By Road',
        paragraphs: [
          'National Highway 62 connects Pali, Sumerpur, and Sirohi with well-surfaced lanes. Turning east from Sumerpur or Erinpura leads toward Jawai Bandh, Sena, and Bera. Travelers coming from Udaipur often enjoy the scenic route passing near Ranakpur and Sadri—plan daylight driving on rural stretches, as village roads are narrow and unlit after dark.',
        ],
      },
    ],
  },
  {
    slug: 'leopard-safari-guide',
    title: 'Jawai Leopard Safari Guide',
    seoTitle: 'Jawai Leopard Safari – Timings, Zones & Tips | JAWAI CONNECT',
    seoDescription:
      'Complete Jawai safari guide: morning & evening leopard safari timings, Bera & Jawai Bandh granite hill zones, 4x4 jeep tips & ethical wildlife viewing rules.',
    eyebrow: 'Wildlife & Ethics',
    readingTime: '5 min read',
    summary:
      'An objective, non-commercial primer on how countryside wildlife drives operate around Jawai’s granite hills and how visitors can observe wildlife responsibly.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
    heroCaption: 'Generic view of Jawai’s weathered granite boulders and wild acacia scrub habitat.',
    mapFocus: {
      label: 'Bera & Jawai Granite Hills',
      lat: 25.035,
      lng: 73.135,
      zoom: 12,
      category: 'safari',
    },
    practicalNotes: [
      { label: 'Typical Windows', value: 'Early morning (sunrise) & late afternoon (sunset)' },
      { label: 'Terrain', value: 'Unpaved village tracks & sloped granite hills' },
      { label: 'Sighting Nature', value: 'Wild animals — sightings are never guaranteed' },
      { label: 'Directory Notice', value: 'JAWAI CONNECT does not book or sell safaris' },
    ],
    sections: [
      {
        heading: 'Understanding the Jawai Leopard Conservation Landscape',
        paragraphs: [
          'Part of the Jawai region is designated as the Jawai Bandh Leopard Conservation Reserve, while adjacent granite outcrops span revenue and village lands around Bera, Sena, Perwa, and Bisalpur. Because leopards here move freely between rocky caves and scrubland, wildlife drives take place in rugged 4x4 vehicles operated by local drivers and naturalists who understand the terrain.',
          'Unlike strict core-zone national parks with fixed gates, wildlife tracks in Jawai cross active rural roads. Respecting local villagers, livestock herders, and forest department advisories is essential.',
        ],
      },
      {
        heading: 'Responsible Wildlife Viewing Etiquette',
        paragraphs: [
          'Wild leopards are naturally shy and active primarily around dawn and dusk. Ethical observation protects both the animals and local communities.',
        ],
        bullets: [
          'Never ask drivers to approach too closely, block cave exits, or chase an animal for a closer photograph.',
          'Keep voices low, silence phone ringtones, and avoid using camera flashes in low light.',
          'Wear muted, earthy tones (olive, khaki, beige, brown) rather than bright neon clothing.',
          'Remain inside the vehicle at all times during wildlife drives unless your guide explicitly confirms a safe open-ground stop.',
          'Verify local forest permits, rules, and operator credentials directly with authorized local sources before committing to any outing.',
        ],
      },
    ],
  },
  {
    slug: 'nearby-villages',
    title: 'Nearby Villages Around Jawai',
    seoTitle: 'Nearby Villages Around Jawai – Bera & More | JAWAI CONNECT',
    seoDescription:
      'Explore villages around Jawai Dam including Bera, Jawai Bandh, Sena, Perwa, Bisalpur, Sumerpur, and Bijapur with interactive map links.',
    eyebrow: 'Local Geography',
    readingTime: '4 min read',
    summary:
      'A geographical orientation to the hamlets, rural crossroads, and nearby service towns that surround Jawai Dam.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.countrysideDusk,
    heroCaption: 'Generic rural dusk view of dry-stone walls and distant granite domes in Pali district.',
    mapFocus: {
      label: 'Bera & Surrounding Villages',
      lat: 25.055,
      lng: 73.155,
      zoom: 12,
      category: 'all',
    },
    practicalNotes: [
      { label: 'Core Clusters', value: 'Jawai Bandh, Bera, Sena, Perwa, Bisalpur' },
      { label: 'Essential Services', value: 'Sumerpur & Falna (medical, banking, fuel)' },
      { label: 'Regional Pairing', value: 'Ranakpur (~45 km) & Kumbhalgarh (~80 km)' },
    ],
    sections: [
      {
        heading: 'Village Clusters Near the Granite Hills',
        paragraphs: [
          'When travelers say "Jawai", they usually mean a wide rural belt spanning several villages in Pali district rather than a single town center. Jawai Bandh sits beside the reservoir and railway stop; Bera lies roughly ten kilometers south near dramatic granite domes; Sena, Perwa, and Bisalpur nestle along quiet tracks to the east and southeast.',
          'Staying near one village often means short countryside drives to visit the dam embankment or neighboring hills, so checking exact coordinates on the Live Map helps set realistic expectations for travel distances.',
        ],
      },
      {
        heading: 'Service Towns and Day-Trip Extensions',
        paragraphs: [
          'Sumerpur—located along NH 62—is the practical hub for fuel, pharmacies, ATMs, and groceries. Falna serves as the principal railway junction. Visitors with extra days frequently combine Jawai with the carved marble Jain temples at Ranakpur or the hilltop ramparts of Kumbhalgarh Fort further into the Aravalli hills.',
        ],
      },
    ],
  },
  {
    slug: 'travel-safety-tips',
    title: 'Travel Safety and Visitor Tips',
    seoTitle: 'Jawai Travel Safety & Visitor Tips | JAWAI CONNECT',
    seoDescription:
      'Practical safety advice for visiting Jawai, Rajasthan: rural night driving, wildlife distance, mobile connectivity, hydration, and village etiquette.',
    eyebrow: 'Visitor Advisory',
    readingTime: '4 min read',
    summary:
      'Essential practical preparation for navigating rural roads, wildlife habitats, and seasonal weather around Jawai Dam safely and respectfully.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.damHero,
    heroCaption: 'Generic tranquil view of the Jawai reservoir shoreline at morning light.',
    mapFocus: {
      label: 'Jawai Dam & Sumerpur',
      lat: 25.105,
      lng: 73.13,
      zoom: 12,
      category: 'all',
    },
    practicalNotes: [
      { label: 'Emergency Helpline (India)', value: '112 (Police / Ambulance / Fire)' },
      { label: 'Night Driving', value: 'Avoid unlit village tracks after sunset' },
      { label: 'Connectivity', value: 'Good in Sumerpur/Falna; patchy in hill pockets' },
      { label: 'Water & Cash', value: 'Carry refillable water & small local currency notes' },
    ],
    sections: [
      {
        heading: 'Road and Wildlife Safety',
        paragraphs: [
          'Many routes connecting Jawai Bandh, Bera, Sena, and Perwa are single-lane rural roads shared with livestock, tractors, and occasionally wild animals at dusk. Plan inter-city arrivals before dark whenever possible, and never walk alone into rocky hills or tall scrub at dawn, dusk, or night.',
          'Near Jawai Dam, avoid climbing steep water-worn boulders or wading into the reservoir. Mugger crocodiles inhabit the lake and are well camouflaged along rocky shelves.',
        ],
      },
      {
        heading: 'Community Respect and Practical Readiness',
        paragraphs: [
          'Jawai’s villages are living residential communities, not staged attractions. Always ask permission before photographing local residents or entering temple courtyards, and dress modestly when walking through village lanes.',
        ],
        bullets: [
          'Download offline maps of Pali district before leaving Sumerpur or Falna, as mobile signal can dip behind granite hills.',
          'Carry sufficient cash for small rural purchases, as card terminals may be unavailable outside main towns.',
          'Confirm all stay details, directions, and local timings directly with the relevant establishment using official contact details.',
          'Pack out all plastic wrappers and bottles to keep the Jawai catchment clean.',
        ],
      },
    ],
  },
  {
    slug: 'jawai-hotels-resorts-stay',
    title: 'Jawai Hotels, Resorts & Stay Guide',
    seoTitle: 'Jawai Hotels, Resorts & Best Stays Near Dam | JAWAI CONNECT',
    seoDescription:
      'Compare Jawai hotels, boutique resorts, homestays & family stays around Jawai Bandh, Bera, Sumerpur & Falna. Find stays on our Live Map with 0% commission.',
    eyebrow: 'Stays & Accommodation',
    readingTime: '5 min read',
    summary:
      'How to choose the right Jawai stay—comparing hillside resorts in Bera, lakeside stays near Jawai Bandh, and budget hotels in Sumerpur and Falna.',
    heroImage: '/gallery-images/wilderness-tents-dusk.jpg',
    heroCaption: 'Dusk over granite hills and countryside stay zones in the Jawai region of Pali, Rajasthan.',
    mapFocus: {
      label: 'Jawai Bandh & Bera Hotels',
      lat: 25.075,
      lng: 73.145,
      zoom: 12,
      category: 'hotels',
    },
    practicalNotes: [
      { label: 'Hillside & Resort Belt', value: 'Bera, Sena, Perwa, Bisalpur & Jawai Bandh' },
      { label: 'Budget Hotel Hubs', value: 'Sumerpur (~10 km) & Falna Station (~23 km)' },
      { label: 'Stay Types', value: 'Budget hotels, farm homestays, boutique resorts & luxury camps' },
      { label: 'Booking Note', value: 'Use Live Map to contact properties directly (0% commission)' },
    ],
    sections: [
      {
        heading: 'Where to Stay in Jawai: Choosing the Right Zone',
        paragraphs: [
          'Travelers searching for Jawai hotels or a Jawai stay quickly notice that properties are spread across several peaceful villages rather than one crowded street. Staying around Bera, Sena, Perwa, or Bisalpur puts you closest to granite leopard hills and quiet countryside tracks, while Jawai Bandh places you right beside the dam embankment and railway station.',
          'For budget-friendly Jawai hotels, highway convenience, and quick access to pharmacies, ATMs, and local restaurants, Sumerpur (roughly 10 km from Jawai Dam) and Falna Junction offer practical rooms with easy morning drives into the safari belt.',
        ],
      },
      {
        heading: 'Comparing Hotels, Resorts, and Village Homestays',
        paragraphs: [
          'Jawai stays span three clear tiers: clean town hotels and family homestays for road-trippers, mid-range countryside resorts with pools and gardens, and boutique heritage lodges overlooking granite domes. Because many countryside stays include meals or arrange morning and evening 4x4 safari drives, always check what is included before confirming.',
        ],
        bullets: [
          'Verify exact village coordinates on the JAWAI CONNECT Live Map so you know your drive time to Jawai Dam and Bera hills.',
          'Ask directly about meal plans (breakfast/dinner), since late-night standalone restaurants are limited in rural villages.',
          'Book early for October–March weekends, Diwali, Christmas, and New Year holidays when Jawai resorts fill fastest.',
          'Own a hotel or resort in Jawai? Submit a free listing on JAWAI CONNECT so travelers can contact your desk directly.',
        ],
      },
    ],
  },
  {
    slug: 'jawai-safari-camps',
    title: 'Jawai Safari Camps & Tent Stay Guide',
    seoTitle: 'Jawai Camp & Safari Tent Stays in Bera | JAWAI CONNECT',
    seoDescription:
      'Explore Jawai safari camps, luxury tented stays & riverside glamping near Bera and Jawai Dam. Compare camp zones, seasons, stargazing & live camping map.',
    eyebrow: 'Camping & Glamping',
    readingTime: '5 min read',
    summary:
      'A practical guide to Jawai camp stays—from canvas luxury leopard camps and countryside glamping tents to bonfire evenings and starry desert skies.',
    heroImage: '/gallery-images/wilderness-tents-dusk.jpg',
    heroCaption: 'Evening glow around a Jawai wilderness safari camp beneath Aravalli granite silhouettes.',
    mapFocus: {
      label: 'Bera & Jawai Safari Camps',
      lat: 25.04,
      lng: 73.14,
      zoom: 12,
      category: 'camping',
    },
    practicalNotes: [
      { label: 'Popular Camp Belt', value: 'Bera, Jawai Bandh, Perwa, Sena & Bisalpur' },
      { label: 'Best Camping Season', value: 'October to March (crisp nights & clear skies)' },
      { label: 'Key Experiences', value: 'Morning/evening 4x4 safari, bonfires & stargazing' },
      { label: 'Map Filter', value: 'Select "Camping" on our Live Map to inspect camp locations' },
    ],
    sections: [
      {
        heading: 'Why Travelers Choose a Jawai Safari Camp',
        paragraphs: [
          'A Jawai safari camp delivers one of Rajasthan’s most distinctive outdoor stays: spacious canvas tents or stone-and-canvas cottages set against raw granite boulders, open scrubland, and quiet village pastures. Unlike city hotels, camp stays keep you immersed in dawn birdsong, sunset tea overlooking the hills, and unpolluted night skies.',
          'Most established safari camps in Jawai and Bera feature attached modern bathrooms, seasonal air-conditioning or winter heating, private sit-outs, and curated local Rajasthani dining.',
        ],
      },
      {
        heading: 'Planning Your Jawai Camp & Tent Stay',
        paragraphs: [
          'Winter evenings from November to February drop to 7°C–12°C, making bonfire dinners cozy and early morning open-jeep rides brisk. In late spring and summer (April–June), confirm whether your chosen camp offers air-conditioned cottages or stone suites alongside tents.',
        ],
        bullets: [
          'Use the Camping filter on the JAWAI CONNECT Live Map to compare camps near Bera hills versus near Jawai Dam.',
          'Confirm in advance whether morning and evening leopard safari drives are bundled or charged separately.',
          'Carry warm layers for dawn safaris and a small torch for walking between tents after dusk.',
          'Respect rural quiet hours—avoid loud music so local wildlife and neighboring villages remain undisturbed.',
        ],
      },
    ],
  },
  {
    slug: 'jawai-wildlife-guide',
    title: 'Wildlife in Jawai – Leopards, Crocodiles & Birds',
    seoTitle: 'Wildlife in Jawai: Leopards, Birds & Crocs | JAWAI CONNECT',
    seoDescription:
      'Complete guide to wildlife in Jawai, Rajasthan: free-roaming granite-hill leopards, Jawai Dam mugger crocodiles, striped hyenas, flamingos & migratory birds.',
    eyebrow: 'Wildlife & Ecology',
    readingTime: '5 min read',
    summary:
      'Explore the rich biodiversity of Jawai: free-roaming Indian leopards, basking marsh crocodiles, striped hyenas, and over 100 resident and migratory bird species.',
    heroImage: GENERIC_LANDSCAPE_IMAGES.graniteHills,
    heroCaption: 'Granite boulder caves and scrublands that form the natural wildlife corridor of Jawai, Rajasthan.',
    mapFocus: {
      label: 'Jawai Wildlife & Dam Belt',
      lat: 25.07,
      lng: 73.15,
      zoom: 12,
      category: 'safari',
    },
    practicalNotes: [
      { label: 'Signature Species', value: 'Indian Leopard (Panthera pardus fusca)' },
      { label: 'Dam Reptiles', value: 'Marsh (Mugger) Crocodiles along rocky shorelines' },
      { label: 'Other Mammals', value: 'Striped hyena, nilgai, jungle cat, Indian wolf, sloth bear' },
      { label: 'Peak Birding', value: 'November to February (100+ resident & migratory species)' },
    ],
    sections: [
      {
        heading: 'Granite Hills and Free-Roaming Jawai Leopards',
        paragraphs: [
          'Jawai wildlife is unique across India because there are no core fences separating wild animals from rural villages. The Indian leopards of Jawai Bandh and Bera den inside natural granite caves, scan the valleys from elevated boulder ledges at sunrise and dusk, and share the broader landscape peacefully with Rabari pastoralists.',
          'While leopards draw most visitors, patience on morning and evening drives often reveals striped hyenas, jungle cats, Indian foxes, nilgai (blue bull), chinkara, and occasionally sloth bears near rocky Aravalli foothills.',
        ],
      },
      {
        heading: 'Jawai Dam Crocodiles and Winter Migratory Birds',
        paragraphs: [
          'The Jawai Dam reservoir transforms an arid Marwar landscape into a thriving wetland sanctuary. Large marsh (mugger) crocodiles regularly bask on warm granite shelves along the water’s edge—especially during winter mornings.',
          'Between November and February, birdwatchers record Greater Flamingos, Demoiselle Cranes, Bar-headed Geese, Dalmatian Pelicans, Sarus Cranes, ospreys, and dozens of waders and raptors. Try our interactive Wildlife Spotter on the Explore page to log sightings during your visit.',
        ],
        bullets: [
          'Bring 8x42 or 10x42 binoculars to enjoy distant rock-perched leopards and shoreline flamingos without crowding.',
          'Visit Jawai Dam wetlands right after sunrise when birds are actively feeding and light is soft for photography.',
          'Remember that all sightings in Jawai occur in wild open habitat—patience and ethical distance reward the best moments.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuidePageData | undefined {
  return TOURISM_GUIDES.find((g) => g.slug === slug);
}
