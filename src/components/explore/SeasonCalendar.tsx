import { useState } from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface MonthProfile {
  index: number; // 0-11
  shortEn: string;
  shortHi: string;
  fullEn: string;
  fullHi: string;
  seasonEn: string;
  seasonHi: string;
  tempRange: string;
  leopardEn: string;
  leopardHi: string;
  birdsEn: string;
  birdsHi: string;
  damEn: string;
  damHi: string;
  crowdEn: string;
  crowdHi: string;
  packEn: string;
  packHi: string;
  verdictEn: string;
  verdictHi: string;
}

const JAWAI_MONTHS: MonthProfile[] = [
  {
    index: 0,
    shortEn: 'Jan',
    shortHi: 'जन',
    fullEn: 'January',
    fullHi: 'जनवरी',
    seasonEn: 'Peak Winter',
    seasonHi: 'प्रमुख शीतकाल',
    tempRange: '7°C – 24°C',
    leopardEn: 'Excellent — leopards bask on warm sunlit granite boulders after chilly mornings.',
    leopardHi: 'उत्कृष्ट — ठंडी सुबह के बाद तेंदुए धूप वाली ग्रेनाइट चट्टानों पर आराम करते दिखते हैं।',
    birdsEn: 'Peak migratory season: Greater Flamingos, Demoiselle Cranes, Bar-headed Geese & pelicans.',
    birdsHi: 'प्रवासी पक्षियों का चरम समय: फ्लेमिंगो, डेमोइसेल क्रेन, बार-हेडेड गूज़ और पेलिकन।',
    damEn: 'High post-monsoon reservoir level with crisp misty sunrise reflections.',
    damHi: 'जलाशय भरा रहता है और सुबह हल्की धुंध में बेहद सुंदर दृश्य दिखता है।',
    crowdEn: 'High (Book stays early for weekends)',
    crowdHi: 'अधिक (वीकेंड के लिए पहले से प्लान करें)',
    packEn: 'Warm fleece jacket, beanie & gloves for open-jeep sunrise drives.',
    packHi: 'सुबह की ओपन-जीप सफारी के लिए गर्म जैकेट, टोपी और दस्ताने।',
    verdictEn: 'Best overall month for both leopards and migratory birds.',
    verdictHi: 'लेपर्ड और प्रवासी पक्षियों दोनों के लिए साल का सबसे बेहतरीन महीना।',
  },
  {
    index: 1,
    shortEn: 'Feb',
    shortHi: 'फर',
    fullEn: 'February',
    fullHi: 'फरवरी',
    seasonEn: 'Pleasant Winter',
    seasonHi: 'सुहावनी सर्दी',
    tempRange: '10°C – 28°C',
    leopardEn: 'Excellent — comfortable morning and golden evening activity on granite ridges.',
    leopardHi: 'उत्कृष्ट — सुबह और शाम की सुनहरी धूप में पहाड़ियों पर शानदार मूवमेंट।',
    birdsEn: 'Flamingos, cranes & wetland waders remain active across Jawai Dam backwaters.',
    birdsHi: 'जवाई बांध के किनारों पर फ्लेमिंगो, क्रेन और जलपक्षी भरपूर दिखते हैं।',
    damEn: 'Clear blue reservoir water with soft golden-hour light.',
    damHi: 'साफ़ नीला पानी और फ़ोटोग्राफ़ी के लिए बेहतरीन सुनहरी रोशनी।',
    crowdEn: 'Moderate–High',
    crowdHi: 'मध्यम–अधिक',
    packEn: 'Light windbreaker for mornings, cotton layers for sunny afternoons.',
    packHi: 'सुबह के लिए हल्की जैकेट और दिन में सूती कपड़े।',
    verdictEn: 'Ideal weather for families, photographers, and first-time visitors.',
    verdictHi: 'परिवार, फ़ोटोग्राफ़र्स और पहली बार आने वालों के लिए सबसे सुहावना मौसम।',
  },
  {
    index: 2,
    shortEn: 'Mar',
    shortHi: 'मार्च',
    fullEn: 'March',
    fullHi: 'मार्च',
    seasonEn: 'Spring Transition',
    seasonHi: 'वसंत मौसम',
    tempRange: '16°C – 34°C',
    leopardEn: 'Very Good — dry terrain makes granite cave exits and waterhole visits easier to spot.',
    leopardHi: 'बहुत अच्छा — सूखे मौसम में चट्टानी गुफाओं व जलस्रोतों के पास अच्छी साइटिंग।',
    birdsEn: 'Late winter migrants depart; resident peafowl, lapwings & owls stay active.',
    birdsHi: 'प्रवासी पक्षी लौटने लगते हैं; स्थानीय मोर, टिटहरी और उल्लू खूब दिखते हैं।',
    damEn: 'Steady water levels; bright dry visibility across hills.',
    damHi: 'अच्छा जलस्तर और दूर तक साफ़ पहाड़ी नज़ारे।',
    crowdEn: 'Moderate',
    crowdHi: 'मध्यम',
    packEn: 'Sun hat, sunglasses, breathable linen & sunscreen.',
    packHi: 'धूप का चश्मा, टोपी, सूती कपड़े और सनस्क्रीन।',
    verdictEn: 'Great balance of pleasant mornings, fewer crowds, and strong wildlife spotting.',
    verdictHi: 'सुखद सुबह, कम भीड़ और शानदार वाइल्डलाइफ अनुभव का बढ़िया संतुलन।',
  },
  {
    index: 3,
    shortEn: 'Apr',
    shortHi: 'अप्रै',
    fullEn: 'April',
    fullHi: 'अप्रैल',
    seasonEn: 'Early Summer',
    seasonHi: 'गर्मी की शुरुआत',
    tempRange: '22°C – 39°C',
    leopardEn: 'High — leopards concentrate near shaded caves and reservoir water points at dawn/dusk.',
    leopardHi: 'अच्छा — सुबह और शाम को छायादार गुफाओं व पानी के पास तेंदुओं की गतिविधि बढ़ती है।',
    birdsEn: 'Resident dry-zone birds, Indian Eagle-Owl, and mugger crocodiles basking near shore.',
    birdsHi: 'स्थानीय पक्षी, इंडियन ईगल-आउल और तट पर धूप सेंकते मगरमच्छ।',
    damEn: 'Receding shorelines reveal dramatic granite islands and crocodile banks.',
    damHi: 'घटते किनारों पर मगरमच्छ और चट्टानी टापू साफ़ दिखते हैं।',
    crowdEn: 'Low–Moderate',
    crowdHi: 'कम–मध्यम',
    packEn: 'Light cottons, electrolyte hydration, and afternoon indoor rest.',
    packHi: 'हल्के सूती कपड़े, पर्याप्त पानी और दोपहर में आराम का प्लान।',
    verdictEn: 'Quiet countryside with strong dawn/dusk wildlife action and budget-friendly stays.',
    verdictHi: 'शांत माहौल, सुबह-शाम बढ़िया सफारी और किफ़ायती स्टे विकल्प।',
  },
  {
    index: 4,
    shortEn: 'May',
    shortHi: 'मई',
    fullEn: 'May',
    fullHi: 'मई',
    seasonEn: 'Peak Summer',
    seasonHi: 'तेज़ गर्मी',
    tempRange: '26°C – 43°C',
    leopardEn: 'Good at early dawn (5:30 AM) & twilight near waterholes; quiet midday.',
    leopardHi: 'सुबह बहुत जल्दी (5:30 बजे) व शाम को जलस्रोतों के पास अच्छी संभावना।',
    birdsEn: 'Crocodiles & resident raptors around remaining water pockets.',
    birdsHi: 'जलाशय के पास मगरमच्छ और शिकारी पक्षी।',
    damEn: 'Low pre-monsoon water level; stark desert-granite scenery.',
    damHi: 'मानसून पूर्व निचला जलस्तर और खुली ग्रेनाइट चट्टानें।',
    crowdEn: 'Low',
    crowdHi: 'कम',
    packEn: 'High-SPF sunscreen, cotton scarf, insulated water bottle.',
    packHi: 'सनस्क्रीन, सूती स्कार्फ और ठंडे पानी की बोतल।',
    verdictEn: 'Best suited for dedicated wildlife trackers comfortable with Rajasthan summer heat.',
    verdictHi: 'केवल उन वाइल्डलाइफ प्रेमियों के लिए जो राजस्थान की गर्मी के लिए तैयार हों।',
  },
  {
    index: 5,
    shortEn: 'Jun',
    shortHi: 'जून',
    fullEn: 'June',
    fullHi: 'जून',
    seasonEn: 'Pre-Monsoon',
    seasonHi: 'मानसून पूर्व',
    tempRange: '27°C – 41°C',
    leopardEn: 'Good early morning & late evening; dramatic cloud builds late in the month.',
    leopardHi: 'सुबह-शाम अच्छी संभावना; महीने के अंत में मानसूनी बादलों के सुंदर दृश्य।',
    birdsEn: 'Peacocks display actively as humidity rises ahead of first rains.',
    birdsHi: 'पहली बारिश से पहले मोर नाचते हुए दिखते हैं।',
    damEn: 'Pre-monsoon basin awaiting Aravalli catchment inflows.',
    damHi: 'अरावली से बारिश के पानी की प्रतीक्षा करता शांत जलाशय।',
    crowdEn: 'Low',
    crowdHi: 'कम',
    packEn: 'Breathable clothing, light rain shell late June.',
    packHi: 'हल्के कपड़े और महीने के अंत में हल्का रेनकोट।',
    verdictEn: 'Peaceful off-season; late June brings cool evening breezes before rains.',
    verdictHi: 'शांत ऑफ-सीज़न; जून के अंत में शाम की ठंडी हवाएं शुरू होती हैं।',
  },
  {
    index: 6,
    shortEn: 'Jul',
    shortHi: 'जुला',
    fullEn: 'July',
    fullHi: 'जुलाई',
    seasonEn: 'Early Monsoon',
    seasonHi: 'मानसून शुरुआत',
    tempRange: '24°C – 34°C',
    leopardEn: 'Moderate — leopards still active on high dry granite boulders above wet scrub.',
    leopardHi: 'मध्यम — गीली झाड़ियों से ऊपर सूखी ग्रेनाइट चट्टानों पर तेंदुए दिखते हैं।',
    birdsEn: 'Dancing peafowl, monsoon songbirds, and lush scrubland life.',
    birdsHi: 'नाचते मोर और हरियाली के बीच स्थानीय पक्षी।',
    damEn: 'Fresh inflows begin filling Jawai Dam; granite hills turn emerald green.',
    damHi: 'जवाई बांध में नया पानी आना शुरू होता है और पहाड़ियां हरी हो जाती हैं।',
    crowdEn: 'Low (Great weekend drives)',
    crowdHi: 'कम (वीकेंड ड्राइव के लिए बढ़िया)',
    packEn: 'Rain poncho, grip footwear, waterproof camera/phone pouch.',
    packHi: 'रेनकोट, ग्रिप वाले जूते और फ़ोन/कैमरे के लिए वॉटरप्रूफ कवर।',
    verdictEn: 'Jawai stays open in monsoon—unlike national parks that close July–September!',
    verdictHi: 'अन्य नेशनल पार्क बंद रहते हैं, पर जवाई मानसून में भी खुला और बेहद हरा-भरा रहता है!',
  },
  {
    index: 7,
    shortEn: 'Aug',
    shortHi: 'अग',
    fullEn: 'August',
    fullHi: 'अगस्त',
    seasonEn: 'Lush Monsoon',
    seasonHi: 'हरा-भरा मानसून',
    tempRange: '23°C – 32°C',
    leopardEn: 'Good on elevated granite hilltops; dramatic mist-wrapped backdrops for photos.',
    leopardHi: 'ऊंची ग्रेनाइट पहाड़ियों पर अच्छी साइटिंग और धुंध भरे बैकग्राउंड।',
    birdsEn: 'Breeding resident birds, egrets, kingfishers, and lush grazing meadows.',
    birdsHi: 'किंगफिशर, बगुले और हरी चरागाहों में पक्षियों की चहचहाहट।',
    damEn: 'Swelling reservoir and flowing seasonal streams—spectacular scenic drives.',
    damHi: 'उमड़ता जवाई जलाशय और बहते बरसाती झरने — शानदार रोड ट्रिप।',
    crowdEn: 'Moderate on long weekends',
    crowdHi: 'लॉन्ग वीकेंड पर मध्यम',
    packEn: 'Light rain jacket, mosquito repellent, quick-dry shoes.',
    packHi: 'हल्का रेन जैकेट, मच्छर रोधी क्रीम और जल्दी सूखने वाले जूते।',
    verdictEn: 'Most photogenic green landscape of the year; ideal monsoon road trip.',
    verdictHi: 'साल का सबसे हरा-भरा और फ़ोटोजेनिक मौसम — मानसून रोड-ट्रिप के लिए बेस्ट।',
  },
  {
    index: 8,
    shortEn: 'Sep',
    shortHi: 'सितं',
    fullEn: 'September',
    fullHi: 'सितंबर',
    seasonEn: 'Late Monsoon',
    seasonHi: 'मानसून विदाई',
    tempRange: '22°C – 33°C',
    leopardEn: 'Very Good — clearer skies and lush green boulders create iconic Jawai frames.',
    leopardHi: 'बहुत अच्छा — साफ़ आसमान और हरी पहाड़ियों के बीच शानदार दृश्य।',
    birdsEn: 'Early arrival of waterbirds as the dam reaches near-full capacity.',
    birdsHi: 'भरे हुए बांध पर जलपक्षियों का आगमन शुरू हो जाता है।',
    damEn: 'Near-full reservoir—in heavy rain years, spillway gates may open.',
    damHi: 'लगभग पूरा भरा हुआ जवाई बांध (अच्छी बारिश में गेट भी खुल सकते हैं)।',
    crowdEn: 'Moderate',
    crowdHi: 'मध्यम',
    packEn: 'Light cottons, umbrella/shell for occasional late showers.',
    packHi: 'सूती कपड़े और हल्की फुहारों के लिए छतरी।',
    verdictEn: 'Underrated gem month: full Jawai Dam, emerald hills, and comfortable drives.',
    verdictHi: 'छुपा हुआ बेहतरीन महीना: लबालब जवाई बांध, हरियाली और सुहावना मौसम।',
  },
  {
    index: 9,
    shortEn: 'Oct',
    shortHi: 'अक्टू',
    fullEn: 'October',
    fullHi: 'अक्टूबर',
    seasonEn: 'Post-Monsoon Season',
    seasonHi: 'पर्यटन सीज़न शुरुआत',
    tempRange: '18°C – 34°C',
    leopardEn: 'Excellent — crisp mornings and clear sunsets kick off peak safari season.',
    leopardHi: 'उत्कृष्ट — खुशनुमा सुबह और साफ़ सूर्यास्त के साथ पीक सफारी सीज़न शुरू।',
    birdsEn: 'First flocks of winter migrants arrive around Jawai Bandh shallows.',
    birdsHi: 'जवाई बांध के किनारों पर सर्दियों के प्रवासी पक्षियों का आगमन शुरू।',
    damEn: 'Full shimmering reservoir under clear blue skies.',
    damHi: 'नीले आसमान के नीचे भरा हुआ चमकता जलाशय।',
    crowdEn: 'High (Diwali & Navratri holidays)',
    crowdHi: 'अधिक (नवरात्रि और दिवाली की छुट्टियां)',
    packEn: 'Comfortable cottons + a light shawl for early morning jeep breeze.',
    packHi: 'आरामदायक कपड़े और सुबह की जीप हवा के लिए हल्का शॉल।',
    verdictEn: 'Prime festive season—plan your stay early for Navratri & Diwali weeks.',
    verdictHi: 'त्योहारी सीज़न की शुरुआत — दिवाली और छुट्टियों के लिए पहले प्लान करें।',
  },
  {
    index: 10,
    shortEn: 'Nov',
    shortHi: 'नवं',
    fullEn: 'November',
    fullHi: 'नवंबर',
    seasonEn: 'Prime Winter',
    seasonHi: 'सर्वश्रेष्ठ सीज़न',
    tempRange: '12°C – 30°C',
    leopardEn: 'Excellent — high visibility on granite caves with pleasant daytime sun.',
    leopardHi: 'उत्कृष्ट — सुहावनी धूप में ग्रेनाइट गुफाओं के बाहर साफ़ साइटिंग।',
    birdsEn: 'Flamingos, cranes, ducks & harriers settle across the reservoir.',
    birdsHi: 'फ्लेमिंगो, क्रेन और विभिन्न प्रवासी बत्तखें बांध पर बस जाती हैं।',
    damEn: 'Calm mirror-like waters ideal for golden-hour and sunset views.',
    damHi: 'शांत दर्पण जैसा पानी और शानदार सूर्यास्त के नज़ारे।',
    crowdEn: 'High',
    crowdHi: 'अधिक',
    packEn: 'Warm layer for dawn drives, binoculars for birds, starry-night hoodie.',
    packHi: 'सुबह के लिए गर्म जैकेट, दूरबीन और रात में तारों के लिए हुडी।',
    verdictEn: 'Top-tier month for crisp skies, Milky Way nights, and rich birdlife.',
    verdictHi: 'साफ़ आसमान, तारों भरी रातों और पक्षियों के लिए शीर्ष महीना।',
  },
  {
    index: 11,
    shortEn: 'Dec',
    shortHi: 'दिसं',
    fullEn: 'December',
    fullHi: 'दिसंबर',
    seasonEn: 'Peak Winter & Festive',
    seasonHi: 'पीक सर्दी व छुट्टियां',
    tempRange: '8°C – 25°C',
    leopardEn: 'Excellent — leopards love morning sun-basking atop granite hilltops.',
    leopardHi: 'उत्कृष्ट — सुबह की धूप सेंकने के लिए तेंदुए ऊंची चट्टानों पर आ जाते हैं।',
    birdsEn: 'Abundant migratory flocks including flamingos, cranes, pelicans & storks.',
    birdsHi: 'फ्लेमिंगो, क्रेन, पेलिकन और स्टॉर्क के बड़े झुंड।',
    damEn: 'Full winter reservoir with cozy evening bonfire weather.',
    damHi: 'भरा हुआ जलाशय और शाम के बॉनफ़ायर के लिए शानदार ठंडक।',
    crowdEn: 'Peak (Christmas & New Year)',
    crowdHi: 'चरम (क्रिसमस व न्यू ईयर)',
    packEn: 'Heavy jacket, warm cap & muffler for 6:00 AM open gypsy safaris.',
    packHi: 'सुबह 6 बजे की सफारी के लिए मोटी जैकेट, ऊनी टोपी और मफलर।',
    verdictEn: 'Magical winter holiday season—cozy campfires, cool air, and peak wildlife.',
    verdictHi: 'जादुई विंटर हॉलिडे — बॉनफ़ायर, ठंडी हवा और शानदार वाइल्डलाइफ।',
  },
];

interface SeasonCalendarProps {
  onJumpToPlanner: () => void;
}

export function SeasonCalendar({ onJumpToPlanner }: SeasonCalendarProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [selectedIndex, setSelectedIndex] = useState<number>(() => new Date().getMonth());

  const active = JAWAI_MONTHS[selectedIndex];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              <span>{isHi ? '12 महीने का जवाई गाइड' : '12-Month Jawai Season Guide'}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1">
              {isHi ? 'जवाई घूमने के लिए हर महीने का हाल' : 'Month-by-Month Jawai Travel Calendar'}
            </h2>
          </div>
          <p className="text-xs text-[#4C524E]">
            {isHi ? 'किसी भी महीने पर टैप करें' : 'Select any month to inspect conditions'}
          </p>
        </div>

        {/* 12-Month Selector Grid */}
        <div
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2"
          role="tablist"
          aria-label={isHi ? 'महीना चुनें' : 'Select travel month'}
        >
          {JAWAI_MONTHS.map((m) => {
            const isSelected = m.index === selectedIndex;
            const isPeak = m.index >= 9 || m.index <= 2;
            return (
              <button
                key={m.index}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIndex(m.index)}
                className={`h-14 rounded-lg border px-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1C3B2E] bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border-[#DDD6C9] bg-[#F7F4EE]/70 text-[#1A1D1B] hover:border-[#1C3B2E]'
                }`}
              >
                <span className="text-sm font-semibold">{isHi ? m.shortHi : m.shortEn}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-[#D6A461]' : isPeak ? 'text-[#1C3B2E]' : 'text-[#4C524E]'
                  }`}
                >
                  {isPeak ? (isHi ? 'बेस्ट' : 'Prime') : m.index >= 6 && m.index <= 8 ? (isHi ? 'हरा-भरा' : 'Green') : isHi ? 'शांत' : 'Warm'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Month Detail Card */}
        <div className="pt-4 border-t border-[#DDD6C9] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs text-[#4C524E]">
              <span className="font-semibold text-[#1C3B2E]">
                {isHi ? active.seasonHi : active.seasonEn}
              </span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{active.tempRange}</span>
            </div>

            <h3 className="font-serif text-3xl font-medium text-[#1A1D1B]">
              {isHi ? active.fullHi : active.fullEn} {isHi ? 'में जवाई' : 'in Jawai'}
            </h3>

            <p className="text-sm text-[#1A1D1B] leading-relaxed font-medium">
              {isHi ? active.verdictHi : active.verdictEn}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={onJumpToPlanner}
                className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{isHi ? 'इस महीने के लिए ट्रिप प्लान बनाएं' : 'Build Itinerary in Trip Planner'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <dl className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">
                {isHi ? 'लेपर्ड साइटिंग स्थिति' : 'Leopard Sighting Outlook'}
              </dt>
              <dd className="text-[#4C524E] leading-relaxed">
                {isHi ? active.leopardHi : active.leopardEn}
              </dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">
                {isHi ? 'प्रवासी पक्षी और वन्यजीव' : 'Birds & Wildlife'}
              </dt>
              <dd className="text-[#4C524E] leading-relaxed">
                {isHi ? active.birdsHi : active.birdsEn}
              </dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">
                {isHi ? 'जवाई बांध व नज़ारे' : 'Jawai Dam & Landscape'}
              </dt>
              <dd className="text-[#4C524E] leading-relaxed">
                {isHi ? active.damHi : active.damEn}
              </dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">
                {isHi ? 'भीड़ और पैकिंग टिप' : 'Crowd Level & Packing Tip'}
              </dt>
              <dd className="text-[#4C524E] leading-relaxed">
                <strong className="text-[#1A1D1B]">
                  {isHi ? active.crowdHi : active.crowdEn}
                </strong>{' '}
                — {isHi ? active.packHi : active.packEn}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
