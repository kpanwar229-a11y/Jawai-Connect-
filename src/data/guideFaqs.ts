export interface GuideFaqItem {
  question: string;
  answer: string;
}

/**
 * High-intent Featured Snippet & People-Also-Ask (PAA) FAQs for core SEO pillar guides.
 * Rendered visibly on GuidePage.tsx AND injected as Schema.org FAQPage JSON-LD in seoRoutes.ts.
 */
export const GUIDE_FAQS_BY_SLUG: Record<string, GuideFaqItem[]> = {
  'jawai-dam-travel-guide': [
    {
      question: 'Which river is Jawai Dam built on, and where is it located?',
      answer:
        'Jawai Dam is built across the Jawai River (a tributary of the Luni River) near Sumerpur in Pali district, Rajasthan (25.0938° N, 73.1518° E). Initiated by Maharaja Umaid Singh of Jodhpur in 1946 and completed in 1957, it is western Rajasthan’s largest reservoir.',
    },
    {
      question: 'What is the entry fee and best visiting time for Jawai Dam?',
      answer:
        'Public viewpoints and shoreline embankments around Jawai Dam have free entry (₹0). Visit between 6:00–9:00 AM or 4:00–6:30 PM for sunrise/sunset reflections, basking marsh crocodiles, and winter migratory birds (November to February).',
    },
    {
      question: 'What is the full water level capacity and height of Jawai Dam?',
      answer:
        'Jawai Dam has a full reservoir gauge level of 61.25 feet, holding approximately 7,327.5 million cubic feet (MCFT) of water across 13 steel spillway gates.',
    },
    {
      question: 'What is the distance to Jawai Dam from Udaipur, Jodhpur, and Ajmer?',
      answer:
        'Jawai Dam is ~10 km from Sumerpur, ~25 km from Falna Railway Station, ~145 km (3–3.5 hrs) from Udaipur, ~165 km (3–3.5 hrs) from Jodhpur, and ~240 km (4–4.5 hrs) from Ajmer via Beawar and Pali.',
    },
    {
      question: 'Can you see crocodiles and leopards near Jawai Dam?',
      answer:
        'Yes. Mugger (marsh) crocodiles bask daily along rocky inlets of Jawai Dam, while wild Indian leopards inhabit the surrounding granite hills of Bera, Perwa, Sena, and Devgiri just 5–15 minutes from the dam.',
    },
  ],
  'leopard-safari-guide': [
    {
      question: 'What is the cost of a Jawai leopard safari in USD?',
      answer:
        'A private 3-hour open 4x4 Gypsy leopard safari in Jawai typically costs $45–$70 USD (₹3,800–₹5,500) per vehicle for up to 4–6 guests when arranged directly with a local driver or boutique stay. Luxury tented camps normally bundle twice-daily private naturalist drives into their all-inclusive nightly tariff.',
    },
    {
      question: 'What are the morning and evening Jawai safari timings?',
      answer:
        'Morning drives depart around 5:30–6:00 AM (roughly 30 minutes before sunrise) and last ~3 hours. Evening safaris begin around 3:30–4:00 PM and finish just after sunset (~6:30–7:00 PM), shifting slightly between winter and summer.',
    },
    {
      question: 'What are the chances of spotting a wild leopard in Jawai?',
      answer:
        'Jawai is widely regarded as the most reliable wild leopard-spotting destination in India. Because leopards live openly across granite caves and boulder ridges rather than dense forest canopy, visitors staying 2–3 nights (3–5 drives) enjoy exceptionally high sighting consistency year-round.',
    },
    {
      question: 'Do I need to book a government forest permit months in advance like Ranthambore?',
      answer:
        'No. Unlike fenced tiger reserves such as Ranthambore or Kanha with strict central ticket lotteries, Jawai’s granite hills are shared conservation countryside. Your camp or verified local 4x4 operator arranges your private morning and evening drives directly.',
    },
  ],
  'how-to-reach': [
    {
      question: 'Which airport is closest to Jawai, Rajasthan?',
      answer:
        'Maharana Pratap Airport, Udaipur (UDR) is the closest airport (~145 km / 3–3.5 hours by private car via scenic Ranakpur Jain Temple), followed closely by Jodhpur Airport (JDH, ~165 km / 3–3.5 hours via smooth four-lane NH 62). Both receive frequent daily flights from Delhi and Mumbai.',
    },
    {
      question: 'How do international travelers get from Udaipur Airport to Jawai?',
      answer:
        'Pre-arrange a private chauffeur-driven Toyota Innova Crysta or SUV through your Jawai camp or hotel (~$65–$85 USD / £50–£68 one-way). The 3-hour drive passes through the Aravalli hills and pairs naturally with a 90-minute stop at Ranakpur’s 15th-century marble Jain temple.',
    },
    {
      question: 'Which railway station is best for reaching Jawai?',
      answer:
        'Falna Junction (FA, ~25–30 km from Bera) is the best station for express and overnight AC trains from Delhi, Mumbai, Jaipur, and Ahmedabad. Jawai Bandh (JWB) and Mori Bera (MOI) are physically closer (~5–10 km) but served by fewer long-distance express trains.',
    },
    {
      question: 'Can you visit Jawai as a stopover between Udaipur and Jodhpur?',
      answer:
        'Yes—Jawai sits almost directly midway between Udaipur (145 km / 3 hrs) and Jodhpur (165 km / 3 hrs), making a 2- or 3-night leopard safari stay the easiest wildlife stopover on any Rajasthan circuit.',
    },
    {
      question: 'What is the Ajmer to Jawai Dam distance by road and train?',
      answer:
        'Ajmer to Jawai Dam is approximately 240 km by road (4 to 4.5 hours via Beawar, Pali, and Sumerpur on smooth four-lane NH 62). By rail, direct express trains run from Ajmer Junction (AII) to Falna (FA) in about 3.5 hours, followed by a 35-minute transfer to Jawai Dam.',
    },
  ],
  'jawai-hotels-resorts-stay': [
    {
      question: 'What are the best areas to stay in Jawai — Bera, Perwa, Sena, or Sumerpur?',
      answer:
        'Bera and Perwa sit right beside the primary granite leopard hills and host flagship luxury tented camps and boutique lodges. Sena offers tranquil heritage stays near the Ranakpur road, Bisalpur suits birdwatchers near the reservoir, and Sumerpur/Jawai Bandh offer practical budget hotels and rail access.',
    },
    {
      question: 'How much do luxury tented camps and boutique resorts in Jawai cost per night?',
      answer:
        'Ultra-luxury all-inclusive tented camps typically range from $650–$1,350+ USD (£520–£1,100+) per night for a couple including private safaris and dining. Mid-luxury boutique resorts and heritage lodges average $160–$350 USD/night, while clean local stays near Sumerpur/Bera start around $60–$120 USD/night.',
    },
    {
      question: 'Are Jawai luxury camps suitable for couples, honeymoons, and families?',
      answer:
        'Yes. Jawai’s low-density camps (typically 6 to 14 suites spread across private wilderness estates) are ideal for honeymooners seeking privacy, wildlife photographers needing flexible safari hours, and families wanting safe, personalized nature experiences.',
    },
    {
      question: 'How far in advance should overseas guests book Jawai camps?',
      answer:
        'For peak winter months (November to February, especially Christmas and New Year), book luxury tented camps 4 to 6 months ahead because top properties have very few suites. Shoulder months (October, March, April) can often be booked 4–8 weeks in advance.',
    },
  ],
  'international-travelers-jawai': [
    {
      question: 'Is Jawai Rajasthan safe for international and solo female travelers?',
      answer:
        'Yes. The pastoral villages around Bera, Perwa, and Sena are quiet, low-crime, and warmly welcoming. Most foreign guests travel with pre-arranged private airport transfers, stay in gated boutique camps or heritage lodges, and explore with vetted English-speaking naturalists.',
    },
    {
      question: 'Do travelers from the USA, UK, Canada, and Australia need a visa for Jawai?',
      answer:
        'Yes—passport holders from the USA, UK, Canada, Australia, and most European countries require an Indian e-Tourist Visa (30-day, 1-year, or 5-year) obtained online at indianvisaonline.gov.in prior to boarding. Carry a printed ETA copy.',
    },
    {
      question: 'Can I pay by credit card or USD/GBP/EUR in Jawai?',
      answer:
        'Luxury camps and boutique resorts accept Visa and Mastercard (notify your home bank beforehand), while local village shops, tips, and independent Gypsy drivers require Indian Rupees (INR). Withdraw INR at Delhi, Mumbai, Udaipur, or Jodhpur airport ATMs before driving to Jawai.',
    },
    {
      question: 'Is Jawai open during the July–September monsoon season?',
      answer:
        'Yes! Unlike India’s fenced national tiger parks (Ranthambore, Bandhavgarh, Kanha) which shut completely from July to September, Jawai stays open year-round—making it one of the very few luxury wildlife safari options in India during summer monsoon.',
    },
  ],
  'jawai-3-day-itinerary': [
    {
      question: 'How many days are enough for Jawai, Rajasthan?',
      answer:
        'A 3-day / 2-night stay (or 3 nights for photographers) is the sweet spot. It gives you 3 to 5 private sunrise and sunset leopard drives, a calm morning at Jawai Dam for crocodiles and migratory birds, a Rabari village walk, and a scenic visit to Ranakpur Jain Temple en route.',
    },
    {
      question: 'What is the best 3-day Jawai itinerary between Udaipur and Jodhpur?',
      answer:
        'Day 1: Drive from Udaipur via Ranakpur Jain Temple (3.5 hrs), check in, and take your first sunset leopard safari. Day 2: Dawn granite-hill leopard drive, midday rest, Rabari village walk, and evening Jawai Dam crocodile & birdwatching drive. Day 3: Final sunrise leopard safari, breakfast, and 3-hour transfer onward to Jodhpur.',
    },
    {
      question: 'Can I fit Jawai into a 10-day Rajasthan itinerary from abroad?',
      answer:
        'Yes—the classic 10-day route is Delhi/Agra (2 nights) → Jaipur (2 nights) → Udaipur (2 nights) → Jawai Leopard Hills (2 nights) → Jodhpur (2 nights) → fly home via Delhi. Every road leg stays under 3.5 hours.',
    },
    {
      question: 'What is the ideal daily schedule inside a Jawai safari camp?',
      answer:
        'Wake around 5:15 AM for tea/coffee before a 3-hour dawn 4x4 safari (5:45–8:45 AM), return for a leisurely breakfast and pool/spa relaxation during midday heat, then head out again around 3:30 PM for evening tracking and hilltop sundowners.',
    },
  ],
  'jawai-wildlife-guide': [
    {
      question: 'What wildlife can you photograph in Jawai besides leopards?',
      answer:
        'Beyond wild Indian leopards on sculpted granite boulders, Jawai supports hundreds of basking mugger (marsh) crocodiles along Jawai Dam, striped hyenas, Indian wolves, jungle cats, nilgai antelope, sloth bears in neighboring hills, and 100+ winter migratory bird species including greater flamingos, bar-headed geese, and demoiselle cranes.',
    },
    {
      question: 'What camera lens is best for Jawai leopard photography?',
      answer:
        'Bring a 100–400mm or 150–600mm zoom lens (or 400mm/500mm prime) for crisp rock-ledge portraits, paired with a 24–70mm or 70–200mm lens on a second body for environmental shots showing leopards perched high on dramatic Aravalli granite monoliths.',
    },
    {
      question: 'When is the best lighting and season for Jawai wildlife photography?',
      answer:
        'November through February delivers crisp golden-hour side light, minimal heat haze, basking leopards on sunlit rock faces, and migratory flocks along the dam. Post-monsoon (September–October) creates rare emerald-green granite backdrops.',
    },
    {
      question: 'Are drones or flash photography allowed during Jawai safaris?',
      answer:
        'No. Ethical Jawai naturalists strictly prohibit drones, flash photography, and high-beam spotlights during wildlife sightings so leopards remain relaxed and undisturbed around their rocky dens.',
    },
  ],
  'rajasthan-10-day-itinerary-jawai': [
    {
      question: 'What is the best 10-day Rajasthan itinerary that includes Jawai Leopard Safari?',
      answer:
        'The smoothest 10-day route for international travelers is Delhi → Jaipur (2 nights) → Ranthambore National Park (2 nights) → Jodhpur (2 nights) → Jawai Leopard Hills (2 nights) → Ranakpur Temple & Udaipur (2 nights), flying out from Udaipur Airport (UDR).',
    },
    {
      question: 'How much does a 10-day Rajasthan wildlife and heritage tour cost in USD or GBP?',
      answer:
        'Traveling independently with a private AC SUV driver and boutique heritage hotels/camps costs roughly $1,600–$2,800 USD (£1,250–£2,200) per person for 10 days, while ultra-luxury palace hotels and all-inclusive Jawai tented camps range from $4,500 to $8,000+.',
    },
    {
      question: 'Should I visit Jawai before or after Udaipur on a Rajasthan loop?',
      answer:
        'Either direction works effortlessly. Going Jodhpur → Jawai → Ranakpur → Udaipur lets you finish your trip relaxed beside Udaipur’s lakes and fly smoothly from Udaipur (UDR) to Delhi or Mumbai.',
    },
    {
      question: 'When is the best time to do a 10-day Jaipur, Ranthambore, Jodhpur, Jawai & Udaipur tour?',
      answer:
        'Mid-October through March is peak season with comfortable 50–82°F (10–28°C) weather, open Ranthambore tiger zones, and winter migratory flamingos at Jawai Dam.',
    },
  ],
  'udaipur-to-jawai-jodhpur-circuit': [
    {
      question: 'How far is Jawai from Udaipur Airport and Jodhpur Airport?',
      answer:
        'Jawai sits almost exactly halfway between both airports: roughly 90 miles (145 km / 3–3.5 hours) from Udaipur (UDR) and 102 miles (165 km / 3–3.5 hours) from Jodhpur (JDH).',
    },
    {
      question: 'How much does a private taxi or SUV cost from Udaipur to Jawai?',
      answer:
        'A clean air-conditioned Toyota Innova SUV with an English-speaking driver typically costs $70–$95 USD (£55–£75) one-way from Udaipur to Jawai, including an optional en-route stop at Ranakpur Jain Temple.',
    },
    {
      question: 'Can I visit Ranakpur Jain Temple while driving from Udaipur to Jawai?',
      answer:
        'Yes! Leave Udaipur around 9:30 AM to reach Ranakpur right at 12:00 PM when the temple opens to non-Jain international visitors, tour the 1,444 carved marble pillars for 75 minutes, and still arrive in Jawai by 3:00 PM for your sunset leopard safari.',
    },
    {
      question: 'Is there a direct train between Jodhpur and Jawai?',
      answer:
        'Yes—multiple daily express trains connect Jodhpur Junction (JU) with Falna (FA) and Jawai Bandh (JWB) in about 2.5 hours, with AC Chair Car and 2AC tickets costing $10–$22 USD.',
    },
  ],
  'jaipur-ranthambore-jawai-wildlife-circuit': [
    {
      question: 'Can I see both Royal Bengal Tigers and wild leopards in Rajasthan on one trip?',
      answer:
        'Yes—combining Ranthambore National Park (near Jaipur) for Royal Bengal Tigers with Jawai Leopard Hills (between Jodhpur and Udaipur) for wild leopards creates India’s easiest 7-to-10-day Big Cat circuit inside one state.',
    },
    {
      question: 'How far ahead should foreign travelers book Ranthambore vs Jawai safaris?',
      answer:
        'Book Ranthambore core zone permits 90–120 days in advance because government slots sell out rapidly. Jawai operates on open private and community granite hills with no 120-day permit lottery, so 2–4 weeks notice is usually sufficient (book earlier for December–January luxury camps).',
    },
    {
      question: 'How do you travel from Jaipur or Ranthambore to Jawai?',
      answer:
        'You can take a direct express train from Jaipur Junction (JP) to Falna (FA) in ~5 hours (plus 35 min camp transfer), or hire a private AC SUV via Ajmer and Pali (~6.5 hrs from Jaipur, ~7.5 hrs from Ranthambore).',
    },
    {
      question: 'Are Ranthambore and Jawai both open in July, August, and September?',
      answer:
        'Ranthambore core zones close from July 1 to September 30 for the monsoon, whereas Jawai remains open 365 days a year—making Jawai the top monsoon wildlife safari choice in Rajasthan.',
    },
  ],
  'ranakpur-kumbhalgarh-jawai-heritage-route': [
    {
      question: 'How far are Ranakpur Jain Temple and Kumbhalgarh Fort from Jawai?',
      answer:
        'Ranakpur Jain Temple is only 28 miles (45 km / ~1 hour) from Jawai, and UNESCO-listed Kumbhalgarh Fort is 50 miles (80 km / ~1 hr 45 min) through the scenic western Aravalli hills.',
    },
    {
      question: 'What are the visiting hours and dress code at Ranakpur Jain Temple for foreigners?',
      answer:
        'Ranakpur Jain Temple welcomes non-Jain and international visitors strictly from 12:00 PM to 5:00 PM daily. Shoulders and knees must be covered, and all leather items (belts, wallets, shoes, leather straps) must be stored outside.',
    },
    {
      question: 'Can you visit both Kumbhalgarh Fort and Ranakpur Temple in a single day trip from Jawai?',
      answer:
        'Yes—after your morning Jawai leopard safari ends around 8:45 AM, depart at 9:30 AM for Kumbhalgarh Fort, walk the Great Wall ramparts, descend to Ranakpur Temple around 2:30 PM, and return to your Jawai lodge by 5:30 PM.',
    },
    {
      question: 'Why is Kumbhalgarh Fort famous internationally?',
      answer:
        'Kumbhalgarh Fort is a UNESCO World Heritage Hill Fort of Rajasthan encircled by a continuous 36-kilometer mountain wall—the second-longest continuous wall in the world after the Great Wall of China.',
    },
  ],
  'jodhpur-jaisalmer-jawai-desert-safari': [
    {
      question: 'How many days do you need for a Jaisalmer, Jodhpur, and Jawai itinerary?',
      answer:
        'Allow 6 to 7 days: 2 nights in Jaisalmer (Fort + Thar Desert dunes), 2 nights in Jodhpur (Mehrangarh Fort & Blue City), and 2 nights in Jawai Leopard Hills before continuing south to Udaipur or flying from Jodhpur.',
    },
    {
      question: 'How far is Jawai from Jaisalmer and Jodhpur?',
      answer:
        'Jaisalmer to Jodhpur is 177 miles (285 km / ~4.5 hours), and Jodhpur to Jawai is 102 miles (165 km / ~3 hours) along smooth western Rajasthan highways.',
    },
    {
      question: 'What is the best time for a Thar Desert and Jawai safari loop?',
      answer:
        'November through February offers crisp daytime sunshine (72–82°F / 22–28°C), chilly starlit desert nights, and peak winter birdwatching and leopard activity in Jawai.',
    },
    {
      question: 'What makes Jawai camps different from Jaisalmer Thar Desert camps?',
      answer:
        'Jaisalmer camps sit amid golden sand dunes focused on folk music and desert stargazing, while Jawai camps sit below prehistoric Aravalli granite domes dedicated to open-top 4x4 leopard tracking, dam birding, and Rabari village heritage.',
    },
  ],
  'jawai-vs-ranthambore-bandhavgarh-kabini': [
    {
      question: 'Which India wildlife safari has the highest wild leopard sighting rate?',
      answer:
        'Jawai (Bera) in Rajasthan has India’s most reliable open-landscape leopard sighting rate—typically 90–95%+ over a 2-to-3-night stay—because leopards bask openly on exposed granite hills rather than hiding in dense jungle.',
    },
    {
      question: 'Is Jawai better than Ranthambore for international travelers?',
      answer:
        'They complement each other rather than compete: choose Ranthambore for Royal Bengal Tigers (book permits 90–120 days ahead), and choose Jawai for crowd-free private leopard drives, zero permit lottery stress, year-round monsoon access, and dramatic granite scenery.',
    },
    {
      question: 'How does Jawai compare to Bandhavgarh and Kabini?',
      answer:
        'Bandhavgarh (Madhya Pradesh) excels for dense-forest Bengal tiger photography, while Kabini (South India) is renowned for elephant herds and rare black panther sightings. Jawai is far easier to combine with Rajasthan’s classic Jaipur–Udaipur–Jodhpur cultural route and offers unmatched leopard visibility.',
    },
    {
      question: 'Which Indian wildlife safari stays open during the July–September monsoon?',
      answer:
        'While core tiger parks like Ranthambore, Bandhavgarh, and Kanha close from July 1 to September 30, Jawai remains open year-round—making it one of India’s best summer/monsoon luxury wildlife destinations.',
    },
  ],
  'india-2-week-itinerary-golden-triangle-jawai': [
    {
      question: 'Can you fit the Golden Triangle, Rajasthan, and a leopard safari into 2 weeks in India?',
      answer:
        'Yes—14 days is ideal: Delhi (2 nights) → Agra / Taj Mahal (1 night) → Jaipur (2 nights) → Ranthambore Tigers (2 nights) → Jodhpur (2 nights) → Jawai Leopard Hills (2 nights) → Ranakpur & Udaipur (2 nights), then fly Udaipur to Delhi or Mumbai.',
    },
    {
      question: 'How much does a 2-week India Golden Triangle and Rajasthan safari tour cost?',
      answer:
        'A comfortable mid-luxury 14-day trip with private AC SUV transfers, boutique heritage hotels, and Jawai safaris averages $2,400–$3,800 USD (£1,900–£3,000) per person, while ultra-luxury palace hotels and tented camps run $6,500–$12,000+.',
    },
    {
      question: 'What is the best time of year for a 14-day North India and Jawai itinerary?',
      answer:
        'Mid-October through March offers pleasant 50–82°F (10–28°C) daytime weather across Delhi, Agra, Jaipur, and Udaipur, plus open Ranthambore tiger zones and winter migratory flamingos at Jawai Dam.',
    },
    {
      question: 'Which airport should international travelers fly out of after Udaipur and Jawai?',
      answer:
        'Take an 80-minute domestic flight from Udaipur (UDR) directly into Delhi (DEL) or Mumbai (BOM) to connect smoothly onto evening long-haul flights back to the USA, UK, Canada, Europe, or Australia.',
    },
  ],
  'solo-female-travel-rajasthan-jawai-safety': [
    {
      question: 'Is Jawai Rajasthan safe for solo female travelers from abroad?',
      answer:
        'Yes—Jawai’s quiet pastoral villages (Bera, Perwa, Sena) and small gated boutique lodges offer one of the calmest, most respectful travel environments in Rajasthan, free from aggressive city touts.',
    },
    {
      question: 'How should a solo woman travel from Udaipur or Jodhpur to Jawai safely?',
      answer:
        'Pre-arrange a daytime private AC SUV transfer directly through your Jawai camp or lodge (~3–3.5 hours) and aim to arrive before 5:00 PM while rural roads are well lit.',
    },
    {
      question: 'Do solo travelers have to pay extra for a Jawai leopard safari?',
      answer:
        'Private 4x4 Gypsy safaris cost ~$45–$70 USD (₹3,800–₹5,500) per vehicle rather than per person, and many boutique Bera lodges can pair solo travelers who want to share a drive on request.',
    },
    {
      question: 'What should women wear on a Jawai safari and Rajasthan temple visit?',
      answer:
        'Neutral-colored breathable cotton trousers, linen shirts, a warm fleece/down layer for chilly winter dawn drives, and a lightweight scarf for covering shoulders at Ranakpur Jain Temple and village shrines.',
    },
  ],
  'luxury-safari-camps-india-jawai-alternatives': [
    {
      question: 'What are the best alternatives to SUJÁN JAWAI for a luxury leopard safari?',
      answer:
        'Several boutique architectural lodges and luxury tented camps around Bera, Perwa, and Sena offer granite-hill views, plunge pools, and private open-top 4x4 naturalists at $180–$420 USD/night compared to $900–$1,350+ at ultra-luxury flagship camps.',
    },
    {
      question: 'Are Jawai luxury safari camps all-inclusive?',
      answer:
        'Ultra-luxury tented camps ($700–$1,350+/night) typically bundle gourmet meals, bush sundowners, and two private 4x4 safaris daily, whereas boutique resorts ($180–$420/night) often offer flexible room-plus-meals plans where you add private safaris as needed.',
    },
    {
      question: 'How far in advance should I book a luxury safari camp in Jawai?',
      answer:
        'Because top Jawai camps have only 6 to 14 tents/suites, book 4–6 months ahead for peak winter months (November to February) and 4–8 weeks ahead for October, March, or lush monsoon stays.',
    },
    {
      question: 'Are India’s luxury tented camps in Jawai good for a honeymoon?',
      answer:
        'Yes—Jawai is one of India’s premier honeymoon pairings alongside Udaipur’s lake palaces, offering total privacy, private rock-ridge sundowners, stargazing dinners, and thrilling wild leopard sightings without national-park crowds.',
    },
  ],
};
