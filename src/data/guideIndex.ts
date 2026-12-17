export interface GuideSummary {
  slug: string;
  title: string;
  eyebrow: string;
  readingTime: string;
  summary: string;
  primaryNote: string;
}

export const GENERIC_LANDSCAPE_IMAGES = {
  damHero: '/hero-jawai-dam.jpg',
  graniteHills: '/src/assets/images/jawai_granite_hills_1796904786675.jpg',
  countrysideDusk: '/src/assets/images/jawai_countryside_dusk_1796904786751.jpg',
};

export const RAJASTHAN_CIRCUIT_GUIDE_SLUGS = [
  'rajasthan-10-day-itinerary-jawai',
  'udaipur-to-jawai-jodhpur-circuit',
  'jaipur-ranthambore-jawai-wildlife-circuit',
  'ranakpur-kumbhalgarh-jawai-heritage-route',
  'jodhpur-jaisalmer-jawai-desert-safari',
  'jawai-vs-ranthambore-bandhavgarh-kabini',
  'india-2-week-itinerary-golden-triangle-jawai',
  'solo-female-travel-rajasthan-jawai-safety',
  'luxury-safari-camps-india-jawai-alternatives',
] as const;

export const GUIDE_INDEX: GuideSummary[] = [
  {
    slug: 'about-jawai',
    title: 'About Jawai',
    eyebrow: 'Regional Overview',
    readingTime: '4 min read',
    summary:
      'An introduction to the granite hillocks, seasonal river valley, and rural communities that define the Jawai landscape in southern Rajasthan.',
    primaryNote: 'Pali District, Rajasthan, India',
  },
  {
    slug: 'jawai-dam-travel-guide',
    title: 'Jawai Dam Rajasthan: Water Level, Timings, Distance & Guide',
    eyebrow: 'Landmark Guide',
    readingTime: '6 min read',
    summary:
      'Everything travelers need to visit Jawai Dam on the Jawai River in Pali, Rajasthan—including its 61.25 ft reservoir gauge, 13 spillway gates, free entry timings, mugger crocodiles, winter flamingos, and exact road distances from Udaipur, Jodhpur, Ajmer, and Jaipur.',
    primaryNote: 'Built on Jawai River (1946–1957) · 61.25 ft / 7,327.5 MCFT · 13 Gates',
  },
  {
    slug: 'best-time-to-visit',
    title: 'Best Time to Visit Jawai',
    eyebrow: 'Seasonal Planning',
    readingTime: '4 min read',
    summary:
      'A practical breakdown of Jawai’s winter, summer, and monsoon seasons to help you match your travel dates to weather, scenery, and road conditions.',
    primaryNote: 'October to March (cool mornings, mild days)',
  },
  {
    slug: 'how-to-reach',
    title: 'How to Reach Jawai Dam Rajasthan: Distance, Trains & Flights',
    eyebrow: 'Transit & Routes',
    readingTime: '6 min read',
    summary:
      'Exact Jawai Dam & Bera road distances, nearest airports, and Falna/Jawai Bandh train routes from Udaipur, Jodhpur, Ajmer, Jaipur, Mount Abu, Ahmedabad, Delhi, and Mumbai.',
    primaryNote: 'Jawai Bandh (JWB 5 km), Mori Bera (MOI) & Falna (FA 25 km)',
  },
  {
    slug: 'leopard-safari-guide',
    title: 'Jawai Leopard Safari Guide',
    eyebrow: 'Wildlife & Safari',
    readingTime: '6 min read',
    summary:
      'An objective Jawai safari guide covering how private 4x4 jeep safaris work, morning vs evening safari timings, price & booking factors, and ethical leopard spotting in Rajasthan.',
    primaryNote: 'Sunrise (~5:30–9:00 AM) & Sunset (~3:30–6:30 PM)',
  },
  {
    slug: 'nearby-villages',
    title: 'Nearby Villages Around Jawai',
    eyebrow: 'Local Geography',
    readingTime: '4 min read',
    summary:
      'A geographical orientation to the hamlets, rural crossroads, and nearby service towns that surround Jawai Dam.',
    primaryNote: 'Jawai Bandh, Bera, Sena, Perwa, Bisalpur',
  },
  {
    slug: 'travel-safety-tips',
    title: 'Travel Safety and Visitor Tips',
    eyebrow: 'Visitor Advisory',
    readingTime: '4 min read',
    summary:
      'Essential practical preparation for navigating rural roads, wildlife habitats, and seasonal weather around Jawai Dam safely and respectfully.',
    primaryNote: '112 (Police / Ambulance / Fire)',
  },
  {
    slug: 'jawai-hotels-resorts-stay',
    title: 'Luxury Resorts in Jawai, Hotels & Camps Guide',
    eyebrow: 'Stays & Accommodation',
    readingTime: '6 min read',
    summary:
      'Complete Jawai accommodation guide comparing luxury resorts in Jawai, safari resorts, boutique hotels, canvas tent stays, couple retreats, and family resorts near Bera and Jawai Dam.',
    primaryNote: 'Bera, Sena, Perwa, Bisalpur & Jawai Bandh',
  },
  {
    slug: 'jawai-safari-camps',
    title: 'Jawai Safari Camps & Tent Stay Guide',
    eyebrow: 'Camping & Glamping',
    readingTime: '5 min read',
    summary:
      'A practical guide to Jawai camp stays—from canvas luxury leopard camps and countryside glamping tents to bonfire evenings and starry desert skies.',
    primaryNote: 'Bera, Jawai Bandh, Perwa, Sena & Bisalpur',
  },
  {
    slug: 'jawai-wildlife-guide',
    title: 'Jawai Wildlife Photography, Dam, Birds & Rural Nature Guide',
    eyebrow: 'Wildlife & Photography',
    readingTime: '6 min read',
    summary:
      'Complete field guide to Jawai wildlife photography and nature photography—from Jawai granite hills and Jawai Dam crocodile & bird watching to Rabari village rural tourism and golden sunset views.',
    primaryNote: 'Golden sunrise over Jawai Dam & backlit granite sunset views',
  },
  {
    slug: 'international-travelers-jawai',
    title: 'Jawai India Tour for Foreigners & International Wildlife Guide',
    eyebrow: 'International Travel',
    readingTime: '6 min read',
    summary:
      'An independent India safari travel guide for overseas guests from the USA, UK, Canada, Europe, and Australia planning a private Rajasthan wildlife holiday and leopard safari tour in Jawai.',
    primaryNote: 'Delhi (DEL), Mumbai (BOM) or Ahmedabad (AMD) + Udaipur/Jodhpur',
  },
  {
    slug: 'jawai-3-day-itinerary',
    title: 'Jawai 3 Day Itinerary, 2 Day Weekend Trip & Budget Planner',
    eyebrow: 'Itineraries & Budget',
    readingTime: '7 min read',
    summary:
      'A practical Jawai travel guide for first timers featuring a day-by-day Jawai 3 day itinerary, a compact 2 day weekend trip, realistic travel cost planning, Udaipur–Jodhpur–Jawai routing, and packing checklist.',
    primaryNote: '2 nights (weekend trip) or 3 days / 2–3 nights (ideal pace)',
  },
  {
    slug: 'rajasthan-10-day-itinerary-jawai',
    title: 'Rajasthan 10-Day Wildlife & Heritage Itinerary (With Jawai)',
    eyebrow: 'Rajasthan Circuit',
    readingTime: '8 min read',
    summary:
      'The ultimate 10-day Rajasthan route for international travelers combining Jaipur palaces, Ranthambore tigers, Jodhpur forts, Jawai wild leopards, Ranakpur temple, and Udaipur lakes.',
    primaryNote: 'Delhi → Jaipur → Ranthambore → Jodhpur → Jawai → Udaipur',
  },
  {
    slug: 'udaipur-to-jawai-jodhpur-circuit',
    title: 'Udaipur to Jawai & Jodhpur Road Trip Guide',
    eyebrow: 'Rajasthan Circuit',
    readingTime: '6 min read',
    summary:
      'Everything international travelers need to drive between Udaipur and Jodhpur via Ranakpur Jain Temple and Jawai Leopard Hills—distances, private car rates, and day-by-day pacing.',
    primaryNote: '90 mi / 145 km (3 to 3.5 hrs via NH27 & Ranakpur)',
  },
  {
    slug: 'jaipur-ranthambore-jawai-wildlife-circuit',
    title: 'Jaipur, Ranthambore & Jawai Big Cat Safari Circuit',
    eyebrow: 'Rajasthan Circuit',
    readingTime: '7 min read',
    summary:
      'How to plan India’s signature Rajasthan Big Cat circuit—tracking Royal Bengal Tigers in Ranthambore and wild leopards across Jawai’s granite hills on one seamless 7-day journey from Jaipur.',
    primaryNote: 'Royal Bengal Tigers (Ranthambore) + Wild Leopards (Jawai)',
  },
  {
    slug: 'ranakpur-kumbhalgarh-jawai-heritage-route',
    title: 'Ranakpur Temple, Kumbhalgarh Fort & Jawai Heritage Route',
    eyebrow: 'Rajasthan Circuit',
    readingTime: '6 min read',
    summary:
      'A cultural and architectural guide linking the 15th-century Ranakpur marble temple, UNESCO-listed Kumbhalgarh Fort (Great Wall of India), and Jawai’s granite leopard hills.',
    primaryNote: '28 mi / 45 km (~1 hr scenic valley drive)',
  },
  {
    slug: 'jodhpur-jaisalmer-jawai-desert-safari',
    title: 'Jodhpur, Jaisalmer & Jawai Desert-to-Leopard Circuit',
    eyebrow: 'Rajasthan Circuit',
    readingTime: '6 min read',
    summary:
      'Explore Western Rajasthan’s wildest contrast—golden Thar Desert dunes in Jaisalmer, royal blue Jodhpur, and granite-hill leopard safaris in Jawai on one unforgettable winter loop.',
    primaryNote: '177 mi / 285 km (~4.5 hrs smooth desert highway)',
  },
  {
    slug: 'jawai-vs-ranthambore-bandhavgarh-kabini',
    title: 'Jawai vs Ranthambore vs Bandhavgarh vs Kabini: Best India Safari',
    eyebrow: 'Wildlife Comparison',
    readingTime: '8 min read',
    summary:
      'Choosing your India wildlife safari from abroad? Compare Jawai, Ranthambore, Bandhavgarh, and Kabini side by side on big-cat sighting odds, crowds, monsoon access, and USD/GBP cost.',
    primaryNote: 'Jawai (~95% sighting rate over 2 nights, open granite hills)',
  },
  {
    slug: 'india-2-week-itinerary-golden-triangle-jawai',
    title: 'India 2-Week Itinerary: Golden Triangle, Rajasthan & Jawai Safari',
    eyebrow: 'International Route',
    readingTime: '9 min read',
    summary:
      'The ultimate 14-day first-time India itinerary pairing Delhi, the Taj Mahal in Agra, Pink City Jaipur, Ranthambore tigers, Blue City Jodhpur, wild leopards in Jawai, and Lake City Udaipur—with realistic USD/GBP/AUD budgets.',
    primaryNote: '14 Days / 13 Nights (Oct–Mar peak season)',
  },
  {
    slug: 'solo-female-travel-rajasthan-jawai-safety',
    title: 'Solo Female Travel in Rajasthan & Jawai: Honest Safety Guide',
    eyebrow: 'Safety & Practicality',
    readingTime: '7 min read',
    summary:
      'Clear, practical, no-fear safety guidance for solo women and international travelers exploring Udaipur, Jodhpur, Jaipur, and rural Jawai—covering vetted airport pickups, camp choices, dress etiquette, and reliable connectivity.',
    primaryNote: 'Quiet rural villages, gated lodges & vetted camp naturalists',
  },
  {
    slug: 'luxury-safari-camps-india-jawai-alternatives',
    title: 'Best Luxury Safari Camps in India: Jawai Tented Camps & Alternatives',
    eyebrow: 'Luxury Stays Guide',
    readingTime: '8 min read',
    summary:
      'An independent comparison of India’s premier luxury tented safari camps—explaining why Jawai rivals African-style glamping, how to compare ultra-luxury suites with boutique $180–$400 alternatives, and how to book smart with 0% middleman fees.',
    primaryNote: '$700–$1,350+ USD / night (all-inclusive dining & private 4x4)',
  },
];
