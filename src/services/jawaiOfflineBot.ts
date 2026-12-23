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
export function getRelevantJawaiActions(
  query: string,
  options?: { includeOwnerLinks?: boolean }
): BotActionLink[] {
  const includeOwnerLinks = options?.includeOwnerLinks ?? true;
  const q = query.toLowerCase();
  const actions: BotActionLink[] = [];

  // Check if user mentioned a specific Jawai village
  for (const v of JAWAI_VILLAGES) {
    const slugTokens = [v.slug.replace(/-/g, ' '), v.name.toLowerCase()];
    if (slugTokens.some((tok) => q.includes(tok))) {
      actions.push({
        label: `Explore ${v.name} on Live Map`,
        path: `/map?village=${v.slug}`,
      });
      break;
    }
  }

  if (includesAny(q, [/hotel|resort|camp|stay|room|villa|lodge|homestay/i])) {
    if (actions.length === 0) {
      actions.push({
        label: 'Browse Jawai Hotels & Resorts',
        path: '/map?category=hotels',
      });
    }
  }

  if (includesAny(q, [/safari|leopard|gypsy|driver|wildlife|panther/i])) {
    actions.push({
      label: 'Local Gypsy Drivers & Guides',
      path: '/drivers',
    });
    actions.push({
      label: 'Recent Sightings Log',
      path: '/sightings',
    });
  }

  if (includesAny(q, [/train|railway|station|falna|jwb|airport|flight|reach|bus|road/i])) {
    actions.push({
      label: 'Train & Route Guide',
      path: '/explore?tab=trains',
    });
  }

  if (includesAny(q, [/budget|cost|price|rate|expense|usd|gbp|aud|cad|eur/i])) {
    actions.push({
      label: 'Trip Budget Calculator',
      path: '/explore?tab=budget',
    });
  }

  if (includesAny(q, [/dam|water|gate|level|rain|monsoon/i])) {
    actions.push({
      label: 'Jawai Dam Water Level',
      path: '/dam-status',
    });
  }

  if (includesAny(q, [/season|weather|month|best time|summer|winter/i])) {
    actions.push({
      label: 'Best Season Calendar',
      path: '/explore?tab=calendar',
    });
  }

  if (includesAny(q, [/ranakpur|kumbhalgarh|mount abu|day trip|temple|fort/i])) {
    actions.push({
      label: 'Nearby Day Trips',
      path: '/day-trips',
    });
  }

  if (includesAny(q, [/rabari|culture|tribe|village/i])) {
    actions.push({
      label: 'Rabari Heritage Guide',
      path: '/rabari-heritage',
    });
  }

  if (includesAny(q, [/itinerary|plan|days|trip|2 day|3 day|1 day/i])) {
    actions.push({
      label: 'Open Trip Planner',
      path: '/explore?tab=planner',
    });
  }

  if (includeOwnerLinks && includesAny(q, [/list|add property|owner|register|business/i])) {
    actions.push({
      label: 'List Your Property (Free)',
      path: '/list-property',
    });
  }

  if (actions.length === 0) {
    actions.push({
      label: 'Open Live Jawai Map',
      path: '/map',
    });
  }

  // Deduplicate by path and cap to 3 clean buttons
  const seen = new Set<string>();
  return actions
    .filter((a) => {
      if (seen.has(a.path)) return false;
      seen.add(a.path);
      return true;
    })
    .slice(0, 3);
}

/**
 * 100% Free Built-in Offline Jawai Smart Guide.
 * Runs completely in the browser with zero API calls.
 */
export function generateOfflineJawaiReply(
  rawQuery: string,
  options?: { includeOwnerLinks?: boolean }
): OfflineBotReply {
  const includeOwnerLinks = options?.includeOwnerLinks ?? true;
  const query = rawQuery.trim();
  const q = query.toLowerCase();
  const actions = getRelevantJawaiActions(query, { includeOwnerLinks });

  // Greeting
  if (/^(hi|hello|hey|namaste|namaskar|hlo|hii)\b/i.test(q) && q.length <= 24) {
    return {
      reply:
        'Namaste! I am your free JAWAI CONNECT travel guide. Ask me anything about Jawai Dam, Bera & Bijapur hotels/resorts, leopard safari timings, trains & airports, trip budgets, or the best season to visit.',
      actions: [
        { label: 'Explore Jawai Stays', path: '/map?category=hotels' },
        { label: 'Local Gypsy Guides', path: '/drivers' },
        { label: 'Trip Planner', path: '/explore?tab=planner' },
      ],
    };
  }

  // Specific village inquiry
  for (const v of JAWAI_VILLAGES) {
    if (q.includes(v.name.toLowerCase()) || q.includes(v.slug.replace(/-/g, ' '))) {
      return {
        reply: `${v.name} (${v.district}) is located ${v.distanceFromDam.toLowerCase()}. ${v.summary} Tap below to explore hotels, resorts, leopard camps, and landmarks around ${v.name} directly on the live map.`,
        actions,
      };
    }
  }

  // Safari & Leopard timings
  if (includesAny(q, [/safari|leopard|gypsy|panther|wildlife|crocodile|bird/i])) {
    return {
      reply:
        'Leopard safaris in Jawai operate in two daily drives: Morning (around 5:30–8:30 AM) and Evening (around 4:00–7:00 PM) in open 4x4 Gypsy/Thar vehicles across the granite hills of Bera, Perwa, Sena, and Jawai Dam banks. Along with leopards, you can spot marsh crocodiles and winter migratory birds. Use our directory below to connect directly with local drivers.',
      actions,
    };
  }

  // Trains, Airports & How to reach
  if (
    includesAny(q, [
      /train|railway|station|falna|jwb|airport|flight|reach|route|distance|udaipur|jodhpur|ahmedabad|jaipur|mumbai|delhi/i,
    ])
  ) {
    return {
      reply:
        'Easiest ways to reach Jawai:\n• Nearest Railway Stations: Jawai Bandh (JWB, ~3 km) and Falna Junction (FA, ~19 km — direct trains from Mumbai, Delhi, Ahmedabad, Jaipur & Jodhpur).\n• Nearest Airports: Udaipur Maharana Pratap Airport (UDR, ~140 km / ~2.5–3 hrs) and Jodhpur Airport (JDH, ~165 km / ~3 hrs).\n• By Road: Connected via Sumerpur on NH 62 (~10 km from Jawai Dam).',
      actions,
    };
  }

  // Budget & Prices
  if (includesAny(q, [/budget|cost|price|rate|expense|usd|gbp|aud|cad|eur/i])) {
    return {
      reply:
        'Indicative Jawai Rajasthan trip costs (confirm final rates directly with camps/operators):\n• Mid-range countryside resorts (Bera/Sena): ~$70–$140 USD (£55–£115) per night\n• Boutique safari lodges & heritage stays: ~$160–$350 USD (£130–£280) per night\n• Ultra-luxury tented camps (all-inclusive): ~$650–$1,350+ USD (£520–£1,100+) per night\n• Private 4x4 Gypsy leopard safari (full vehicle, up to 6 guests): typically ~$45–$70 USD (£36–£55) per 3-hour drive. Open our Multi-Currency Budget Calculator (USD, GBP, CAD, AUD, EUR) below for a custom estimate.',
      actions,
    };
  }

  // Best time & weather
  if (
    includesAny(q, [
      /best time|season|weather|month|winter|summer|monsoon|october|november|december|january|february|march|april|may|june/i,
    ])
  ) {
    return {
      reply:
        'The best time to visit Jawai is **October to March**, with pleasant winter weather, sunny granite boulders for leopard sightings, and migratory birds at Jawai Dam. **April to June** is hot during midday but offers clear wildlife visibility at dawn and dusk. **July to September** brings lush green Aravalli hills and monsoon inflow into Jawai Dam.',
      actions,
    };
  }

  // Dam water level
  if (includesAny(q, [/dam|water|gate|level|reservoir/i])) {
    return {
      reply:
        'Jawai Dam is one of western Rajasthan’s largest reservoirs with a maximum gauge of 61.25 ft and 13 spillway gates. Check the latest verified water level reading and inflow status on our Jawai Dam Status page below.',
      actions,
    };
  }

  // Hotels & Resorts general
  if (includesAny(q, [/hotel|resort|camp|stay|room|lodge|homestay/i])) {
    return {
      reply:
        'Top stay belts around Jawai:\n• **Bera, Sena & Perwa**: Tented leopard camps and boutique wildlife resorts closest to the granite hills.\n• **Bijapur**: Quiet heritage resorts and farmstays along the Aravalli foothills toward Ranakpur.\n• **Jawai Bandh & Sumerpur**: Practical budget hotels near the railway station and NH 62.\nTap "View Info" on any listing in our Live Map for direct contact details, hours, and directions.',
      actions,
    };
  }

  // Itinerary / 1-3 day plan
  if (includesAny(q, [/itinerary|plan|days|trip|2 day|3 day|1 day|weekend/i])) {
    return {
      reply:
        'Ideal 2-Day Jawai Itinerary:\n• **Day 1:** Arrive via Falna/Jawai Bandh or Udaipur → Check in → 4:00 PM Evening Leopard Safari & sunset overlooking Jawai Dam.\n• **Day 2:** 5:30 AM Morning Safari (leopards, crocodiles & birds) → Breakfast → Visit Devgiri Temple / Rabari village walk, or combine with Ranakpur Jain Temple (~40 km).',
      actions,
    };
  }

  // Nearby day trips
  if (includesAny(q, [/ranakpur|kumbhalgarh|mount abu|day trip|temple|fort|nearby/i])) {
    return {
      reply:
        'Top Day Trips from Jawai:\n• **Ranakpur Jain Temple:** ~40 km (~1 hr)\n• **Devgiri & Kambeshwar Mahadev Temples:** 10–25 km in the granite hills\n• **Kumbhalgarh Fort (UNESCO):** ~75 km (~2 hrs)\n• **Mount Abu Hill Station:** ~105 km (~2.5 hrs)',
      actions,
    };
  }

  // List property
  if (includesAny(q, [/list|add property|owner|register|business/i])) {
    return {
      reply: includeOwnerLinks
        ? 'You can list your Jawai hotel, resort, camp, or local 4x4 Gypsy safari service on JAWAI CONNECT completely free. Tap below to submit your listing.'
        : 'Property and safari driver onboarding is currently open to local hosts accessing from India. Verified stays and safari drivers appear automatically for travelers worldwide.',
      actions,
    };
  }

  // Helpful general fallback
  return {
    reply:
      'I specialize in Jawai, Rajasthan travel planning — including Bera & Bijapur hotels/resorts, leopard safari timings, trains & airports, trip budgets, Jawai Dam water levels, and nearby Ranakpur/Kumbhalgarh day trips. Ask a specific question or jump straight to a section below.',
    actions: [
      { label: 'Live Jawai Map', path: '/map' },
      { label: 'Trip Planner & Budget', path: '/explore?tab=planner' },
      { label: 'Local Gypsy Drivers', path: '/drivers' },
    ],
  };
}
