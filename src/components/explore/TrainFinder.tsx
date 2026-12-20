import { useState } from 'react';
import { ArrowRight, Info, MapPin, Plane, Train } from 'lucide-react';
import { TopicMotionStrip } from '../TopicMotionStrip';
import { PartnerAirHelpCard } from '../PartnerAirHelpCard';

interface TrainCorridor {
  id: string;
  cityEn: string;
  bestStationEn: string;
  stationCode: string;
  altStationEn: string;
  trainTimeEn: string;
  roadToDamKm: number;
  cabTimeEn: string;
  corridorTrains: string[];
  tipEn: string;
  mapQuery: string;
}

const TRAIN_CORRIDORS: TrainCorridor[] = [
  {
    id: 'delhi',
    cityEn: 'Delhi Int’l (DEL)',
    bestStationEn: 'Falna Junction (or UDR/JDH Flight)',
    stationCode: 'FA',
    altStationEn: 'Jawai Bandh (JWB) or 1h15m domestic flight to Udaipur (UDR) / Jodhpur (JDH)',
    trainTimeEn: '1h15m Flight + 2.5h drive · 9.5–12.5h Rail',
    roadToDamKm: 23,
    cabTimeEn: '30–35 min cab from FA to Jawai Dam / Bera',
    corridorTrains: [
      'Ashram Express (12916) — 1A / 2A AC Sleepers with IRCTC Foreign Tourist Quota',
      'Swarna Jayanti Rajdhani / Delhi–Ahmedabad Corridor Expresses',
      'Yoga Express (19032) — stops at Falna & Jawai Bandh',
    ],
    tipEn: 'International arrivals at Delhi (DEL) can hop a 1h15m flight to Udaipur (UDR) or take an overnight 1A/2A sleeper directly into Falna.',
    mapQuery: '/map?village=falna',
  },
  {
    id: 'mumbai',
    cityEn: 'Mumbai Int’l (BOM)',
    bestStationEn: 'Falna Junction (or UDR/JDH Flight)',
    stationCode: 'FA',
    altStationEn: 'Jawai Bandh (JWB) or 1h20m domestic flight to Udaipur (UDR)',
    trainTimeEn: '1h20m Flight + 2.5h drive · 12–14.5h Rail',
    roadToDamKm: 23,
    cabTimeEn: '30–35 min cab from FA to Jawai Dam / Bera',
    corridorTrains: [
      'Ranakpur Express (14708) — stops at Jawai Bandh & Falna',
      'Surya Nagari Express (12480) — 1A/2A AC coaches to Falna',
      'Aravali Express (14702) — stops at Jawai Bandh & Falna',
    ],
    tipEn: 'Fly from BOM to Udaipur (UDR) in 80 mins for a scenic Ranakpur drive, or take overnight 1A/2A sleepers from Bandra Terminus (BDTS).',
    mapQuery: '/map?village=jawai-bandh',
  },
  {
    id: 'udaipur',
    cityEn: 'Udaipur Airport (UDR)',
    bestStationEn: 'Udaipur Airport Transfer (Car/SUV)',
    stationCode: 'UDR',
    altStationEn: 'Private Innova / SUV highway transfer via Ranakpur Jain Temple (~145 km)',
    trainTimeEn: '2.5 – 3 hrs scenic road drive',
    roadToDamKm: 145,
    cabTimeEn: 'Direct 2.5–3 hr chauffeur transfer ($45–$75 USD)',
    corridorTrains: [
      'Daily direct flights into UDR from Delhi (DEL), Mumbai (BOM), Jaipur & Bengaluru',
      'Combine Ranakpur 15th-century Marble Jain Temple stopover en route to Bera',
      'Most luxury camps & local drivers arrange direct UDR terminal meet-and-greet',
    ],
    tipEn: 'Closest airport to Jawai! Land at UDR before noon, visit Ranakpur Jain Temple for lunch, and reach Bera in time for sunset leopard safari.',
    mapQuery: '/map?village=bera',
  },
  {
    id: 'jodhpur',
    cityEn: 'Jodhpur Airport (JDH)',
    bestStationEn: 'Jawai Bandh / Falna (or NH 62 Drive)',
    stationCode: 'JWB / FA',
    altStationEn: 'Smooth 4-lane NH 62 highway drive (~165 km / 2.5–3 hrs) from JDH Airport',
    trainTimeEn: '2.5 – 3 hrs road · 2.5 – 3.5 hrs rail',
    roadToDamKm: 6,
    cabTimeEn: '10–15 min from Jawai Bandh station',
    corridorTrains: [
      'Ranakpur Express (14707)',
      'Surya Nagari Express (12479) — stops at Falna',
      'Jodhpur–Sabarmati Vande Bharat / Expresses',
    ],
    tipEn: 'Ideal gateway for a Jodhpur Blue City → Jawai Leopards → Udaipur Lake City Rajasthan luxury loop.',
    mapQuery: '/map?village=jawai-bandh',
  },
  {
    id: 'jaipur',
    cityEn: 'Jaipur (JAI)',
    bestStationEn: 'Falna Junction',
    stationCode: 'FA',
    altStationEn: 'Jawai Bandh (JWB) via Aravali & Yoga Express',
    trainTimeEn: '5 – 6.5 hrs daytime express',
    roadToDamKm: 23,
    cabTimeEn: '30–35 min cab to Jawai Dam / Bera',
    corridorTrains: [
      'Ashram Express (12916)',
      'Aravali Express (14702)',
      'Jaipur–Ahmedabad / Sabarmati corridor trains via Ajmer & Marwar Jn',
    ],
    tipEn: 'Connects the Golden Triangle (Delhi–Agra–Jaipur) directly south to Jawai via comfortable daytime AC Chair Car or 2A trains.',
    mapQuery: '/map?village=falna',
  },
  {
    id: 'ahmedabad',
    cityEn: 'Ahmedabad Int’l (AMD)',
    bestStationEn: 'Jawai Bandh / Falna',
    stationCode: 'JWB / FA',
    altStationEn: 'Direct international hub (Emirates/Qatar/Etihad) + 4.5h rail or highway drive',
    trainTimeEn: '4.5 – 6 hrs rail or highway drive',
    roadToDamKm: 6,
    cabTimeEn: '10–15 min from JWB (30 min from Falna)',
    corridorTrains: [
      'Ahmedabad–Jodhpur Vande Bharat / Express corridor (via Falna)',
      'Ranakpur Express (14708)',
      'Aravali Express (14702) & Yoga Express (19032)',
    ],
    tipEn: 'International flights arriving via Dubai/Doha into Ahmedabad (AMD) have the highest daily express train frequency straight to Jawai.',
    mapQuery: '/map?village=jawai-bandh',
  },
];

interface TrainFinderProps {
  onNavigate: (path: string) => void;
}

export function TrainFinder({ onNavigate }: TrainFinderProps) {
  const [selectedId, setSelectedId] = useState<string>('delhi');
  const corridor = TRAIN_CORRIDORS.find((c) => c.id === selectedId) ?? TRAIN_CORRIDORS[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#1C3B2E]/25 bg-[#E8EFEA]/55 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1C3B2E]">
              <Plane className="w-3.5 h-3.5" aria-hidden="true" />
              UDR · 145 km
            </span>
            <span className="text-[#4C524E]">2.5–3 hrs drive</span>
          </div>
          <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
            Udaipur Airport (UDR)
          </h3>
          <p className="text-xs text-[#4C524E] leading-relaxed">
            Closest airport to Jawai. Fly 1h15m from Delhi (DEL) or Mumbai (BOM), then take a private SUV transfer via Ranakpur Jain Temple ($45–$75 USD).
          </p>
        </div>

        <div className="rounded-xl border border-[#1C3B2E]/25 bg-[#E8EFEA]/55 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1C3B2E]">
              <Plane className="w-3.5 h-3.5" aria-hidden="true" />
              JDH · 165 km
            </span>
            <span className="text-[#4C524E]">2.5–3 hrs highway</span>
          </div>
          <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
            Jodhpur Airport (JDH)
          </h3>
          <p className="text-xs text-[#4C524E] leading-relaxed">
            Ideal for a Blue City + Jawai + Udaipur Rajasthan triangle. Smooth 4-lane NH 62 highway straight into Bera and Jawai Dam.
          </p>
        </div>

        <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1C3B2E]">
              <Train className="w-3.5 h-3.5" aria-hidden="true" />
              IRCTC FTQ · 1A / 2A
            </span>
            <span className="text-[#4C524E]">Foreign Tourist Quota</span>
          </div>
          <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">
            Overnight AC Sleeper Rail
          </h3>
          <p className="text-xs text-[#4C524E] leading-relaxed">
            International passport holders can book reserved First AC (1A) or 2-Tier AC (2A) berths from Delhi, Mumbai, or Jaipur to Falna (FA) via IRCTC FTQ or 12Go.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
            <Plane className="w-4 h-4" aria-hidden="true" />
            <span>Airports, Flights & Rail Connections</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            Reach Jawai by Air or Rail — Pick Your Gateway
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <TopicMotionStrip variant="airplane" label="By Flight (UDR / JDH)" compact />
          <TopicMotionStrip variant="train" label="By Train (FA / JWB)" compact />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Starting city">
          {TRAIN_CORRIDORS.map((c) => {
            const active = c.id === selectedId;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(c.id)}
                className={`h-11 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#1A1D1B] hover:border-[#1C3B2E]'
                }`}
              >
                {c.cityEn}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[#DDD6C9] grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-[#1C3B2E]/25 bg-[#E8EFEA]/60 p-5 space-y-2">
              <p className="text-xs font-semibold text-[#1C3B2E]">
                Recommended Railway Station
              </p>
              <p className="font-serif text-2xl font-medium text-[#1A1D1B]">
                {corridor.bestStationEn}{' '}
                <span className="font-mono text-base text-[#1C3B2E]">({corridor.stationCode})</span>
              </p>
              <p className="text-xs text-[#4C524E] leading-relaxed">
                Alternative: {corridor.altStationEn}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/70 p-3.5">
                <dt className="text-[#4C524E]">Typical Train Time</dt>
                <dd className="font-semibold text-[#1A1D1B] mt-1">{corridor.trainTimeEn}</dd>
              </div>
              <div className="rounded-lg border border-[#DDD6C9] bg-[#F7F4EE]/70 p-3.5">
                <dt className="text-[#4C524E]">Station to Jawai Dam</dt>
                <dd className="font-semibold text-[#1A1D1B] mt-1 tabular-nums">
                  ~{corridor.roadToDamKm} km · {corridor.cabTimeEn}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-[#DDD6C9] bg-[#F7F4EE]/60 p-5 space-y-3">
              <h3 className="text-xs font-semibold text-[#1C3B2E]">
                Major Corridor Trains Serving This Route
              </h3>
              <ul className="space-y-2 text-sm text-[#1A1D1B]">
                {corridor.corridorTrains.map((train) => (
                  <li key={train} className="flex items-start gap-2">
                    <Train className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{train}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#4C524E] pt-2 border-t border-[#DDD6C9] leading-relaxed">
                <strong className="text-[#1A1D1B]">Local Tip:</strong> {corridor.tipEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate(corridor.mapQuery)}
                className="h-11 px-4 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-xs font-medium hover:bg-[#274E3E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Station Belt on Live Map</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <p className="text-[11px] text-[#4C524E] inline-flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
                <span>Always verify live schedules & halts on IRCTC before booking.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            code: 'JWB',
            nameEn: 'Jawai Bandh Station',
            distEn: '6 km from Jawai Dam · 10 km from Bera',
            noteEn: 'Closest station to the dam embankment; served by select express & passenger trains.',
          },
          {
            code: 'FA',
            nameEn: 'Falna Junction',
            distEn: '23 km from Jawai Dam · 32 km from Bera',
            noteEn: 'Main express railway hub with frequent Delhi, Mumbai, Ahmedabad & Jaipur trains plus easy taxis.',
          },
          {
            code: 'MOI',
            nameEn: 'Mori Bera Station',
            distEn: '6 km from Bera village · 15 km from Dam',
            noteEn: 'Closest small rail stop to Bera leopard hills; arrange hotel pickup in advance.',
          },
        ].map((st) => (
          <div
            key={st.code}
            className="rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-[#1C3B2E]">{st.code}</span>
              <span className="text-[#4C524E]">{st.distEn}</span>
            </div>
            <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">{st.nameEn}</h3>
            <p className="text-xs text-[#4C524E] leading-relaxed">{st.noteEn}</p>
          </div>
        ))}
      </div>

      <PartnerAirHelpCard contextLabel="Flying to DEL / BOM / UDR / JDH · Partner Link" />
    </div>
  );
}
