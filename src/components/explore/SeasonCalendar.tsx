import { useState } from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';

interface MonthProfile {
  index: number;
  shortEn: string;
  fullEn: string;
  seasonEn: string;
  tempRange: string;
  leopardEn: string;
  birdsEn: string;
  damEn: string;
  crowdEn: string;
  packEn: string;
  verdictEn: string;
}

const JAWAI_MONTHS: MonthProfile[] = [
  {
    index: 0,
    shortEn: 'Jan',
    fullEn: 'January',
    seasonEn: 'Peak Winter',
    tempRange: '7°C – 24°C',
    leopardEn: 'Excellent — leopards bask on warm sunlit granite boulders after chilly mornings.',
    birdsEn: 'Peak migratory season: Greater Flamingos, Demoiselle Cranes, Bar-headed Geese & pelicans.',
    damEn: 'High post-monsoon reservoir level with crisp misty sunrise reflections.',
    crowdEn: 'High (Book stays early for weekends)',
    packEn: 'Warm fleece jacket, beanie & gloves for open-jeep sunrise drives.',
    verdictEn: 'Best overall month for both leopards and migratory birds.',
  },
  {
    index: 1,
    shortEn: 'Feb',
    fullEn: 'February',
    seasonEn: 'Pleasant Winter',
    tempRange: '10°C – 28°C',
    leopardEn: 'Excellent — comfortable morning and golden evening activity on granite ridges.',
    birdsEn: 'Flamingos, cranes & wetland waders remain active across Jawai Dam backwaters.',
    damEn: 'Clear blue reservoir water with soft golden-hour light.',
    crowdEn: 'Moderate–High',
    packEn: 'Light windbreaker for mornings, cotton layers for sunny afternoons.',
    verdictEn: 'Ideal weather for families, photographers, and first-time visitors.',
  },
  {
    index: 2,
    shortEn: 'Mar',
    fullEn: 'March',
    seasonEn: 'Spring Transition',
    tempRange: '16°C – 34°C',
    leopardEn: 'Very Good — dry terrain makes granite cave exits and waterhole visits easier to spot.',
    birdsEn: 'Late winter migrants depart; resident peafowl, lapwings & owls stay active.',
    damEn: 'Steady water levels; bright dry visibility across hills.',
    crowdEn: 'Moderate',
    packEn: 'Sun hat, sunglasses, breathable linen & sunscreen.',
    verdictEn: 'Great balance of pleasant mornings, fewer crowds, and strong wildlife spotting.',
  },
  {
    index: 3,
    shortEn: 'Apr',
    fullEn: 'April',
    seasonEn: 'Early Summer',
    tempRange: '22°C – 39°C',
    leopardEn: 'High — leopards concentrate near shaded caves and reservoir water points at dawn/dusk.',
    birdsEn: 'Resident dry-zone birds, Indian Eagle-Owl, and mugger crocodiles basking near shore.',
    damEn: 'Receding shorelines reveal dramatic granite islands and crocodile banks.',
    crowdEn: 'Low–Moderate',
    packEn: 'Light cottons, electrolyte hydration, and afternoon indoor rest.',
    verdictEn: 'Quiet countryside with strong dawn/dusk wildlife action and budget-friendly stays.',
  },
  {
    index: 4,
    shortEn: 'May',
    fullEn: 'May',
    seasonEn: 'Peak Summer',
    tempRange: '26°C – 43°C',
    leopardEn: 'Good at early dawn (5:30 AM) & twilight near waterholes; quiet midday.',
    birdsEn: 'Crocodiles & resident raptors around remaining water pockets.',
    damEn: 'Low pre-monsoon water level; stark desert-granite scenery.',
    crowdEn: 'Low',
    packEn: 'High-SPF sunscreen, cotton scarf, insulated water bottle.',
    verdictEn: 'Best suited for dedicated wildlife trackers comfortable with Rajasthan summer heat.',
  },
  {
    index: 5,
    shortEn: 'Jun',
    fullEn: 'June',
    seasonEn: 'Pre-Monsoon',
    tempRange: '27°C – 41°C',
    leopardEn: 'Good early morning & late evening; dramatic cloud builds late in the month.',
    birdsEn: 'Peacocks display actively as humidity rises ahead of first rains.',
    damEn: 'Pre-monsoon basin awaiting Aravalli catchment inflows.',
    crowdEn: 'Low',
    packEn: 'Breathable clothing, light rain shell late June.',
    verdictEn: 'Peaceful off-season; late June brings cool evening breezes before rains.',
  },
  {
    index: 6,
    shortEn: 'Jul',
    fullEn: 'July',
    seasonEn: 'Early Monsoon',
    tempRange: '24°C – 34°C',
    leopardEn: 'Moderate — leopards still active on high dry granite boulders above wet scrub.',
    birdsEn: 'Dancing peafowl, monsoon songbirds, and lush scrubland life.',
    damEn: 'Fresh inflows begin filling Jawai Dam; granite hills turn emerald green.',
    crowdEn: 'Low (Great weekend drives)',
    packEn: 'Rain poncho, grip footwear, waterproof camera/phone pouch.',
    verdictEn: 'Jawai stays open in monsoon—unlike national parks that close July–September!',
  },
  {
    index: 7,
    shortEn: 'Aug',
    fullEn: 'August',
    seasonEn: 'Lush Monsoon',
    tempRange: '23°C – 32°C',
    leopardEn: 'Good on elevated granite hilltops; dramatic mist-wrapped backdrops for photos.',
    birdsEn: 'Breeding resident birds, egrets, kingfishers, and lush grazing meadows.',
    damEn: 'Swelling reservoir and flowing seasonal streams—spectacular scenic drives.',
    crowdEn: 'Moderate on long weekends',
    packEn: 'Light rain jacket, mosquito repellent, quick-dry shoes.',
    verdictEn: 'Most photogenic green landscape of the year; ideal monsoon road trip.',
  },
  {
    index: 8,
    shortEn: 'Sep',
    fullEn: 'September',
    seasonEn: 'Late Monsoon',
    tempRange: '22°C – 33°C',
    leopardEn: 'Very Good — clearer skies and lush green boulders create iconic Jawai frames.',
    birdsEn: 'Early arrival of waterbirds as the dam reaches near-full capacity.',
    damEn: 'Near-full reservoir—in heavy rain years, spillway gates may open.',
    crowdEn: 'Moderate',
    packEn: 'Light cottons, umbrella/shell for occasional late showers.',
    verdictEn: 'Underrated gem month: full Jawai Dam, emerald hills, and comfortable drives.',
  },
  {
    index: 9,
    shortEn: 'Oct',
    fullEn: 'October',
    seasonEn: 'Post-Monsoon Season',
    tempRange: '18°C – 34°C',
    leopardEn: 'Excellent — crisp mornings and clear sunsets kick off peak safari season.',
    birdsEn: 'First flocks of winter migrants arrive around Jawai Bandh shallows.',
    damEn: 'Full shimmering reservoir under clear blue skies.',
    crowdEn: 'High (Diwali & Navratri holidays)',
    packEn: 'Comfortable cottons + a light shawl for early morning jeep breeze.',
    verdictEn: 'Prime festive season—plan your stay early for Navratri & Diwali weeks.',
  },
  {
    index: 10,
    shortEn: 'Nov',
    fullEn: 'November',
    seasonEn: 'Prime Winter',
    tempRange: '12°C – 30°C',
    leopardEn: 'Excellent — high visibility on granite caves with pleasant daytime sun.',
    birdsEn: 'Flamingos, cranes, ducks & harriers settle across the reservoir.',
    damEn: 'Calm mirror-like waters ideal for golden-hour and sunset views.',
    crowdEn: 'High',
    packEn: 'Warm layer for dawn drives, binoculars for birds, starry-night hoodie.',
    verdictEn: 'Top-tier month for crisp skies, Milky Way nights, and rich birdlife.',
  },
  {
    index: 11,
    shortEn: 'Dec',
    fullEn: 'December',
    seasonEn: 'Peak Winter & Festive',
    tempRange: '8°C – 25°C',
    leopardEn: 'Excellent — leopards love morning sun-basking atop granite hilltops.',
    birdsEn: 'Abundant migratory flocks including flamingos, cranes, pelicans & storks.',
    damEn: 'Full winter reservoir with cozy evening bonfire weather.',
    crowdEn: 'Peak (Christmas & New Year)',
    packEn: 'Heavy jacket, warm cap & muffler for 6:00 AM open gypsy safaris.',
    verdictEn: 'Magical winter holiday season—cozy campfires, cool air, and peak wildlife.',
  },
];

interface SeasonCalendarProps {
  onJumpToPlanner: () => void;
}

export function SeasonCalendar({ onJumpToPlanner }: SeasonCalendarProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(() => new Date().getMonth());
  const active = JAWAI_MONTHS[selectedIndex];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              <span>12-Month Jawai Season Guide</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B] mt-1">
              Month-by-Month Jawai Travel Calendar
            </h2>
          </div>
          <p className="text-xs text-[#4C524E]">Select any month to inspect conditions</p>
        </div>

        <div
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2"
          role="tablist"
          aria-label="Select travel month"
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
                <span className="text-sm font-semibold">{m.shortEn}</span>
                <span
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-[#D6A461]' : isPeak ? 'text-[#1C3B2E]' : 'text-[#4C524E]'
                  }`}
                >
                  {isPeak ? 'Prime' : m.index >= 6 && m.index <= 8 ? 'Green' : 'Warm'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#DDD6C9] grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs text-[#4C524E]">
              <span className="font-semibold text-[#1C3B2E]">{active.seasonEn}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{active.tempRange}</span>
            </div>

            <h3 className="font-serif text-3xl font-medium text-[#1A1D1B]">
              {active.fullEn} in Jawai
            </h3>

            <p className="text-sm text-[#1A1D1B] leading-relaxed font-medium">
              {active.verdictEn}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={onJumpToPlanner}
                className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Build Itinerary in Trip Planner</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <dl className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">Leopard Sighting Outlook</dt>
              <dd className="text-[#4C524E] leading-relaxed">{active.leopardEn}</dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">Birds & Wildlife</dt>
              <dd className="text-[#4C524E] leading-relaxed">{active.birdsEn}</dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">Jawai Dam & Landscape</dt>
              <dd className="text-[#4C524E] leading-relaxed">{active.damEn}</dd>
            </div>

            <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/60 p-4 space-y-1">
              <dt className="text-xs font-semibold text-[#1C3B2E]">Crowd Level & Packing Tip</dt>
              <dd className="text-[#4C524E] leading-relaxed">
                <strong className="text-[#1A1D1B]">{active.crowdEn}</strong> — {active.packEn}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
