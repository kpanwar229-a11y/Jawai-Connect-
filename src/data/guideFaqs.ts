export interface GuideFaqItem {
  question: string;
  answer: string;
}

/**
 * High-intent Featured Snippet & People-Also-Ask (PAA) FAQs for core SEO pillar guides.
 * Rendered visibly on GuidePage.tsx AND injected as Schema.org FAQPage JSON-LD in seoRoutes.ts.
 */
export const GUIDE_FAQS_BY_SLUG: Record<string, GuideFaqItem[]> = {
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
        'Yes—Jawai sits almost directly midway between Udaipur (3 hrs) and Jodhpur (3 hrs), making a 2- or 3-night leopard safari stay the easiest wildlife stopover on any Rajasthan circuit.',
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
};
