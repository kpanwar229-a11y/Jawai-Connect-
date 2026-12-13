import { JAWAI_VILLAGES } from '../data/villages';

export interface BotActionLink {
  label: string;
  path: string;
}

export interface OfflineBotReply {
  reply: string;
  actions: BotActionLink[];
}

function includesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

/**
 * Computes relevant in-app navigation buttons for any user query (used for both
 * Gemini AI responses and Built-in Offline Jawai Smart Guide responses).
 * Strictly returns internal SPA routes starting with `/`.
 */
export function getRelevantJawaiActions(query: string, lang: 'en' | 'hi'): BotActionLink[] {
  const q = query.toLowerCase();
  const isHi = lang === 'hi';
  const actions: BotActionLink[] = [];

  // Check if user mentioned a specific Jawai village
  for (const v of JAWAI_VILLAGES) {
    const slugTokens = [v.slug.replace(/-/g, ' '), v.name.toLowerCase()];
    if (slugTokens.some((tok) => q.includes(tok))) {
      actions.push({
        label: isHi ? `${v.name} के होटल व मैप देखें` : `Explore ${v.name} on Live Map`,
        path: `/map?village=${v.slug}`,
      });
      break;
    }
  }

  if (includesAny(q, [/hotel|resort|camp|stay|room|villa|lodge|homestay|होटल|रिसॉर्ट|कैंप|रुकने/i])) {
    if (actions.length === 0) {
      actions.push({
        label: isHi ? 'जवाई के होटल व रिसॉर्ट देखें' : 'Browse Jawai Hotels & Resorts',
        path: '/map?category=hotels',
      });
    }
  }

  if (includesAny(q, [/safari|leopard|gypsy|driver|wildlife|panther|सफारी|तेंदुआ|लेपर्ड|जिप्सी|ड्राइवर/i])) {
    actions.push({
      label: isHi ? 'लोकल जिप्सी ड्राइवर व गाइड' : 'Local Gypsy Drivers & Guides',
      path: '/drivers',
    });
    actions.push({
      label: isHi ? 'लाइव साइटिंग लॉग' : 'Recent Sightings Log',
      path: '/sightings',
    });
  }

  if (includesAny(q, [/train|railway|station|falna|jwb|airport|flight|reach|bus|road|ट्रेन|स्टेशन|फालना|एयरपोर्ट|कैसे पहुंचें|पहुँच/i])) {
    actions.push({
      label: isHi ? 'ट्रेन और रूट गाइड' : 'Train & Route Guide',
      path: '/explore?tab=trains',
    });
  }

  if (includesAny(q, [/budget|cost|price|rate|expense|kharcha|kitna|पैसा|खर्च|बजट|किराया|रेट/i])) {
    actions.push({
      label: isHi ? 'ट्रिप बजट कैलकुलेटर' : 'Trip Budget Calculator',
      path: '/explore?tab=budget',
    });
  }

  if (includesAny(q, [/dam|water|gate|level|rain|monsoon|बांध|पानी|गेट|लेवल|बारिश/i])) {
    actions.push({
      label: isHi ? 'जवाई बांध वाटर लेवल' : 'Jawai Dam Water Level',
      path: '/dam-status',
    });
  }

  if (includesAny(q, [/season|weather|month|best time|summer|winter|मौसम|सही समय|महीना|सर्दी|गर्मी/i])) {
    actions.push({
      label: isHi ? 'बेस्ट सीज़न कैलेंडर' : 'Best Season Calendar',
      path: '/explore?tab=calendar',
    });
  }

  if (includesAny(q, [/ranakpur|kumbhalgarh|mount abu|day trip|temple|fort|रणकपुर|कुंभलगढ़|माउंट आबू|मंदिर/i])) {
    actions.push({
      label: isHi ? 'आसपास के डे-ट्रिप्स' : 'Nearby Day Trips',
      path: '/day-trips',
    });
  }

  if (includesAny(q, [/rabari|culture|tribe|village|रबारी|संस्कृति|गाँव/i])) {
    actions.push({
      label: isHi ? 'रबारी संस्कृति और विरासत' : 'Rabari Heritage Guide',
      path: '/rabari-heritage',
    });
  }

  if (includesAny(q, [/itinerary|plan|days|trip|2 day|3 day|1 day|प्लान|दिन|यात्रा/i])) {
    actions.push({
      label: isHi ? 'ट्रिप प्लानर खोलें' : 'Open Trip Planner',
      path: '/explore?tab=planner',
    });
  }

  if (includesAny(q, [/list|add property|owner|register|business|प्रॉपर्टी|लिस्ट/i])) {
    actions.push({
      label: isHi ? 'अपनी प्रॉपर्टी फ्री लिस्ट करें' : 'List Your Property (Free)',
      path: '/list-property',
    });
  }

  if (actions.length === 0) {
    actions.push({
      label: isHi ? 'लाइव जवाई मैप खोलें' : 'Open Live Jawai Map',
      path: '/map',
    });
  }

  // Deduplicate by path and cap to 3 clean buttons
  const seen = new Set<string>();
  return actions.filter((a) => {
    if (seen.has(a.path)) return false;
    seen.add(a.path);
    return true;
  }).slice(0, 3);
}

/**
 * 100% Free Built-in Offline Jawai Smart Guide.
 * Runs completely in the browser with zero API calls and ₹0 cost forever.
 */
export function generateOfflineJawaiReply(rawQuery: string, lang: 'en' | 'hi'): OfflineBotReply {
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const isHi =
    lang === 'hi' ||
    /[\u0900-\u097F]/.test(query) ||
    /\b(kya|kaise|kaha|kahan|kitna|batao|chahiye|hai|hain|me|mein|se|ka|ke|ki)\b/i.test(query);

  const actions = getRelevantJawaiActions(query, isHi ? 'hi' : 'en');

  // Greeting
  if (/^(hi|hello|hey|namaste|namaskar|hlo|hii|नमस्ते|हेलो)\b/i.test(q) && q.length <= 24) {
    return {
      reply: isHi
        ? 'नमस्ते! मैं JAWAI CONNECT का फ्री यात्रा सहायक हूँ। आप मुझसे जवाई बांध, बेरा, बीजापुर के होटल/रिसॉर्ट, लेपर्ड सफारी टाइमिंग, ट्रेन/एयरपोर्ट रूट, बजट या मौसम के बारे में कुछ भी पूछ सकते हैं।'
        : 'Namaste! I am your free JAWAI CONNECT travel guide. Ask me anything about Jawai Dam, Bera & Bijapur hotels/resorts, leopard safari timings, trains & airports, trip budgets, or the best season to visit.',
      actions: [
        { label: isHi ? 'जवाई के होटल देखें' : 'Explore Jawai Stays', path: '/map?category=hotels' },
        { label: isHi ? 'लोकल जिप्सी गाइड' : 'Local Gypsy Guides', path: '/drivers' },
        { label: isHi ? 'ट्रिप प्लानर' : 'Trip Planner', path: '/explore?tab=planner' },
      ],
    };
  }

  // Specific village inquiry
  for (const v of JAWAI_VILLAGES) {
    if (q.includes(v.name.toLowerCase()) || q.includes(v.slug.replace(/-/g, ' '))) {
      return {
        reply: isHi
          ? `${v.name} (${v.districtHi}) — ${v.distanceFromDamHi}। ${v.summaryHi} नीचे दिए बटन से आप ${v.name} के आसपास के सभी होटल, रिसॉर्ट, कैंप और सफारी लोकेशन लाइव मैप पर देख सकते हैं।`
          : `${v.name} (${v.district}) is located ${v.distanceFromDam.toLowerCase()}. ${v.summary} Tap below to explore hotels, resorts, leopard camps, and landmarks around ${v.name} directly on the live map.`,
        actions,
      };
    }
  }

  // Safari & Leopard timings
  if (includesAny(q, [/safari|leopard|gypsy|panther|wildlife|crocodile|bird|सफारी|तेंदुआ|लेपर्ड|जिप्सी|मगरमच्छ/i])) {
    return {
      reply: isHi
        ? 'जवाई में लेपर्ड सफारी रोज़ दो शिफ्ट में होती है: सुबह लगभग 5:30–8:30 AM और शाम 4:00–7:00 PM। सफारी खुले 4x4 जिप्सी/थार में स्थानीय गाइड के साथ बेरा, पेरवा, सेना और जवाई बांध की ग्रेनाइट पहाड़ियों में होती है। JAWAI CONNECT पर आप बिना किसी कमीशन के सीधे स्थानीय ड्राइवरों से संपर्क कर सकते हैं।'
        : 'Leopard safaris in Jawai operate in two daily drives: Morning (around 5:30–8:30 AM) and Evening (around 4:00–7:00 PM) in open 4x4 Gypsy/Thar vehicles across the granite hills of Bera, Perwa, Sena, and Jawai Dam banks. Along with leopards, you can spot marsh crocodiles and winter migratory birds. Use our directory below to connect directly with local drivers with zero commission.',
      actions,
    };
  }

  // Trains, Airports & How to reach
  if (includesAny(q, [/train|railway|station|falna|jwb|airport|flight|reach|route|distance|udaipur|jodhpur|ahmedabad|jaipur|mumbai|delhi|ट्रेन|स्टेशन|फालना|एयरपोर्ट|कैसे पहुंचें|रास्ता|दूरी/i])) {
    return {
      reply: isHi
        ? 'जवाई पहुँचने के सबसे आसान रास्ते:\n• नज़दीकी रेलवे स्टेशन: जवाई बांध (JWB, ~3 किमी) और फालना जंक्शन (FA, ~19 किमी — मुंबई, दिल्ली, अहमदाबाद, जयपुर और जोधपुर से सीधी ट्रेनें)।\n• नज़दीकी एयरपोर्ट: उदयपुर (UDR, ~140 किमी / ~2.5–3 घंटे) और जोधपुर (JDH, ~165 किमी / ~3 घंटे)।\n• सड़क मार्ग: सुमेरपुर (NH 62) से जवाई बांध मात्र 10 किमी है।'
        : 'Easiest ways to reach Jawai:\n• Nearest Railway Stations: Jawai Bandh (JWB, ~3 km) and Falna Junction (FA, ~19 km — direct trains from Mumbai, Delhi, Ahmedabad, Jaipur & Jodhpur).\n• Nearest Airports: Udaipur Maharana Pratap Airport (UDR, ~140 km / ~2.5–3 hrs) and Jodhpur Airport (JDH, ~165 km / ~3 hrs).\n• By Road: Connected via Sumerpur on NH 62 (~10 km from Jawai Dam).',
      actions,
    };
  }

  // Budget & Prices
  if (includesAny(q, [/budget|cost|price|rate|expense|kharcha|kitna|पैसा|खर्च|बजट|किराया|रेट/i])) {
    return {
      reply: isHi
        ? 'जवाई ट्रिप का अनुमानित खर्च (प्रति व्यक्ति/परिवार के अनुसार बदलता है):\n• बजट होटल/होमस्टे (सुमेरपुर/फालना/जवाई): ₹1,500–₹4,000/रात\n• मिड-रेंज कैंप व रिसॉर्ट (बेरा/बीजापुर/सेना): ₹5,000–₹12,000/रात\n• लग्ज़री लेपर्ड लॉज: ₹15,000+/रात\n• 4x4 जिप्सी सफारी (पूरी गाड़ी, 1–6 लोग): सामान्यतः ₹3,500–₹5,500 प्रति सफारी। सटीक रेट हमेशा सीधे प्रॉपर्टी या ड्राइवर से कन्फर्म करें।'
        : 'Typical Jawai trip budget guide (verify final rates directly with properties/drivers):\n• Budget hotels/homestays (Sumerpur/Falna/Jawai): ₹1,500–₹4,000/night\n• Mid-range camps & resorts (Bera/Bijapur/Sena): ₹5,000–₹12,000/night\n• Luxury leopard lodges: ₹15,000+/night\n• Private 4x4 Gypsy safari (full vehicle, up to 6 guests): typically ₹3,500–₹5,500 per drive. Use our Budget Calculator below to plan your exact trip.',
      actions,
    };
  }

  // Best time & weather
  if (includesAny(q, [/best time|season|weather|month|winter|summer|monsoon|october|november|december|january|february|march|april|may|june|मौसम|सही समय|महीना|कब जाए|कब जाएं/i])) {
    return {
      reply: isHi
        ? 'जवाई घूमने का सबसे अच्छा समय **अक्टूबर से मार्च** है — मौसम सुहावना रहता है, तेंदुए धूप सेंकने चट्टानों पर दिखते हैं और जवाई बांध पर प्रवासी पक्षी (फ्लेमिंगो, क्रेन) आते हैं। **अप्रैल–जून** में दिन गर्म रहते हैं लेकिन तेंदुए दिखने की संभावना अच्छी रहती है। **जुलाई–सितंबर** मानसून में पहाड़ियाँ हरी-भरी हो जाती हैं और बांध का जलस्तर बढ़ता है।'
        : 'The best time to visit Jawai is **October to March**, with pleasant winter weather, sunny granite boulders for leopard sightings, and migratory birds at Jawai Dam. **April to June** is hot during midday but offers clear wildlife visibility at dawn and dusk. **July to September** brings lush green Aravalli hills and monsoon inflow into Jawai Dam.',
      actions,
    };
  }

  // Dam water level
  if (includesAny(q, [/dam|water|gate|level|reservoir|बांध|पानी|गेट|लेवल/i])) {
    return {
      reply: isHi
        ? 'जवाई बांध पश्चिमी राजस्थान के सबसे बड़े जलाशयों में से एक है (अधिकतम क्षमता 61.25 फीट और 13 स्पिलवे गेट)। वर्तमान जलस्तर, खुले गेट की स्थिति और मानसून अपडेट देखने के लिए नीचे जवाई बांध वाटर लेवल पेज खोलें।'
        : 'Jawai Dam is one of western Rajasthan’s largest reservoirs with a maximum gauge of 61.25 ft and 13 spillway gates. Check the latest verified water level reading and inflow status on our Jawai Dam Status page below.',
      actions,
    };
  }

  // Hotels & Resorts general
  if (includesAny(q, [/hotel|resort|camp|stay|room|lodge|homestay|होटल|रिसॉर्ट|कैंप|रुकने|ठहरने/i])) {
    return {
      reply: isHi
        ? 'जवाई में ठहरने के लिए प्रमुख क्षेत्र:\n• **बेरा, सेना व पेरवा**: लेपर्ड हिल्स के सबसे नज़दीक टेंटेड कैंप और वाइल्डलाइफ रिसॉर्ट।\n• **बीजापुर**: शांत अरावली पहाड़ियों और रणकपुर रूट पर हेरिटेज रिसॉर्ट व फार्मस्टे।\n• **जवाई बांध व सुमेरपुर**: रेलवे स्टेशन और हाइवे के पास किफायती होटल।\nलाइव मैप पर किसी भी होटल पर "View Info" टैप करके सीधा फोन/WhatsApp और जानकारी देखें।'
        : 'Top stay belts around Jawai:\n• **Bera, Sena & Perwa**: Tented leopard camps and boutique wildlife resorts closest to the granite hills.\n• **Bijapur**: Quiet heritage resorts and farmstays along the Aravalli foothills toward Ranakpur.\n• **Jawai Bandh & Sumerpur**: Practical budget hotels near the railway station and NH 62.\nTap "View Info" on any listing in our Live Map for direct contact details, hours, and directions.',
      actions,
    };
  }

  // Itinerary / 1-3 day plan
  if (includesAny(q, [/itinerary|plan|days|trip|2 day|3 day|1 day|weekend|प्लान|दिन|यात्रा/i])) {
    return {
      reply: isHi
        ? 'आदर्श 2-दिन का जवाई ट्रिप प्लान:\n• **दिन 1:** सुबह पहुँचकर चेक-इन करें → शाम 4 बजे लेपर्ड सफारी और जवाई बांध सूर्यास्त देखें।\n• **दिन 2:** सुबह 5:30 बजे मॉर्निंग सफारी (लेपर्ड + मगरमच्छ + पक्षी) → नाश्ते के बाद रबारी गाँव व देवगिरी मंदिर दर्शन या रणकपुर जैन मंदिर (~40 किमी) का डे-ट्रिप।'
        : 'Ideal 2-Day Jawai Itinerary:\n• **Day 1:** Arrive via Falna/Jawai Bandh or Udaipur → Check in → 4:00 PM Evening Leopard Safari & sunset overlooking Jawai Dam.\n• **Day 2:** 5:30 AM Morning Safari (leopards, crocodiles & birds) → Breakfast → Visit Devgiri Temple / Rabari village walk, or combine with Ranakpur Jain Temple (~40 km).',
      actions,
    };
  }

  // Nearby day trips
  if (includesAny(q, [/ranakpur|kumbhalgarh|mount abu|day trip|temple|fort|nearby|आसपास|रणकपुर|कुंभलगढ़|माउंट आबू|मंदिर/i])) {
    return {
      reply: isHi
        ? 'जवाई के पास शानदार डे-ट्रिप्स:\n• **रणकपुर जैन मंदिर:** ~40 किमी (~1 घंटा)\n• **देवगिरी व कांबेश्वर महादेव मंदिर:** 10–25 किमी (ग्रेनाइट पहाड़ियों पर)\n• **कुंभलगढ़ किला:** ~75 किमी (~2 घंटे)\n• **माउंट आबू:** ~105 किमी (~2.5 घंटे)'
        : 'Top Day Trips from Jawai:\n• **Ranakpur Jain Temple:** ~40 km (~1 hr)\n• **Devgiri & Kambeshwar Mahadev Temples:** 10–25 km in the granite hills\n• **Kumbhalgarh Fort (UNESCO):** ~75 km (~2 hrs)\n• **Mount Abu Hill Station:** ~105 km (~2.5 hrs)',
      actions,
    };
  }

  // List property
  if (includesAny(q, [/list|add property|owner|register|business|प्रॉपर्टी|लिस्ट/i])) {
    return {
      reply: isHi
        ? 'आप अपने जवाई होटल, रिसॉर्ट, कैंप या 4x4 जिप्सी सफारी को JAWAI CONNECT पर बिल्कुल फ्री (0% कमीशन) लिस्ट कर सकते हैं। नीचे दिए बटन से फॉर्म भरें।'
        : 'You can list your Jawai hotel, resort, camp, or local 4x4 Gypsy safari service on JAWAI CONNECT completely free with 0% commission. Tap below to submit your listing.',
      actions,
    };
  }

  // Helpful general fallback
  return {
    reply: isHi
      ? 'मैं केवल जवाई (राजस्थान) की यात्रा जानकारी में मदद करता हूँ — जैसे बेरा/बीजापुर के होटल व रिसॉर्ट, लेपर्ड सफारी टाइमिंग, ट्रेन/एयरपोर्ट रूट, ट्रिप बजट, जवाई बांध वाटर लेवल और रणकपुर डे-ट्रिप। कृपया इनमें से किसी विषय पर पूछें या नीचे के त्वरित लिंक खोलें।'
      : 'I specialize in Jawai, Rajasthan travel planning — including Bera & Bijapur hotels/resorts, leopard safari timings, trains & airports, trip budgets, Jawai Dam water levels, and nearby Ranakpur/Kumbhalgarh day trips. Ask a specific question or jump straight to a section below.',
    actions: [
      { label: isHi ? 'लाइव जवाई मैप' : 'Live Jawai Map', path: '/map' },
      { label: isHi ? 'ट्रिप प्लानर और बजट' : 'Trip Planner & Budget', path: '/explore?tab=planner' },
      { label: isHi ? 'लोकल जिप्सी ड्राइवर' : 'Local Gypsy Drivers', path: '/drivers' },
    ],
  };
}
