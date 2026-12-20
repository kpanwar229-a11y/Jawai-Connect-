import { useEffect, useState } from 'react';
import { Backpack, Camera, Check, RotateCcw, Sun } from 'lucide-react';

type CameraGear = 'phone' | 'mirrorless_200' | 'telephoto_600';
type LightCondition = 'dawn' | 'midday' | 'sunset' | 'night';
type SubjectType = 'leopard' | 'birds_dam' | 'village';
type PackingSeason = 'winter' | 'summer' | 'monsoon';

interface CameraRecipe {
  iso: string;
  shutter: string;
  aperture: string;
  focus: string;
  ev: string;
  tip: string;
}

function getCameraRecipe(
  gear: CameraGear,
  light: LightCondition,
  subject: SubjectType
): CameraRecipe {
  if (gear === 'phone') {
    if (light === 'night') {
      return {
        iso: 'Auto (Night Mode)',
        shutter: '10–30 sec tripod',
        aperture: 'Fixed Wide Lens',
        focus: 'Tap sky / ∞ focus',
        ev: '-0.3 EV',
        tip: 'Rest your phone firmly against a stone parapet or mini-tripod; turn off flash completely to keep Jawai’s granite silhouettes crisp.',
      };
    }
    return {
      iso: light === 'midday' ? 'Low (Base 50–100)' : 'Auto (keep under 800)',
      shutter: subject === 'birds_dam' ? 'Burst Mode' : 'Standard Tap',
      aperture: 'Main 1× or 3× optical lens',
      focus: 'Tap & lock AE/AF',
      ev: light === 'sunset' ? '-0.5 EV for golden skies' : light === 'dawn' ? '-0.2 EV' : '0.0 EV',
      tip: 'Avoid digital zoom past 3× on leopards—instead frame the vast granite boulders and sunrise sky for National Geographic–style environmental shots.',
    };
  }

  if (light === 'night') {
    return {
      iso: '3200 – 6400',
      shutter: '15 – 20 sec (500 rule)',
      aperture: 'f/1.8 – f/2.8',
      focus: 'Manual ∞ on bright star',
      ev: 'Manual Mode',
      tip: 'Bera and Sena hills have remarkably low light pollution. Use a 2-second shutter delay on a sturdy tripod facing south toward granite ridges.',
    };
  }

  if (light === 'dawn') {
    return {
      iso: subject === 'birds_dam' ? '1250 – 2500' : '800 – 2000',
      shutter: subject === 'birds_dam' ? '1/1600s' : subject === 'leopard' ? '1/800s' : '1/400s',
      aperture: gear === 'telephoto_600' ? 'f/4 – f/6.3' : 'f/2.8 – f/4',
      focus: subject === 'village' ? 'AF-S Eye Detect' : 'AF-C / AI Servo Animal Eye',
      ev: '-0.3 EV',
      tip: 'Early light on Jawai’s granite warms quickly between 6:30–7:15 AM. Turn off the Gypsy engine before shooting and rest your lens on a beanbag.',
    };
  }

  if (light === 'sunset') {
    return {
      iso: '640 – 1600',
      shutter: subject === 'birds_dam' ? '1/1250s' : '1/640s',
      aperture: gear === 'telephoto_600' ? 'f/5.6 – f/6.3' : 'f/2.8 – f/4',
      focus: 'AF-C Continuous + Spot/Center',
      ev: '-0.7 EV (protect copper glow)',
      tip: 'Drop exposure slightly to turn amber granite monoliths dramatic and rich; silhouettes of leopards along the ridge line shine at sunset.',
    };
  }

  return {
    iso: '100 – 400',
    shutter: subject === 'birds_dam' ? '1/2000s' : '1/1000s',
    aperture: gear === 'telephoto_600' ? 'f/7.1 – f/8' : 'f/5.6 – f/8',
    focus: 'AF-C Continuous',
    ev: '0.0 to -0.3 EV',
    tip: 'Use a circular polarizer near Jawai Dam water to cut glare and bring out submerged rocky banks behind basking mugger crocodiles.',
  };
}

const PACKING_LISTS: Record<
  PackingSeason,
  { temp: string; summary: string; groups: { title: string; items: string[] }[] }
> = {
  winter: {
    temp: '45°F – 80°F (7°C – 27°C)',
    summary: 'Open 4×4 morning drives feel noticeably colder than afternoon sunshine—dress in removable layers.',
    groups: [
      {
        title: 'Safari Layers & Footwear',
        items: [
          'Warm insulated jacket or fleece for 5:45 AM open Gypsy drives',
          'Warm beanie / scarf to shield ears from early desert wind',
          'Neutral earth-tone shirts & trousers (olive, khaki, tan, brown)',
          'Closed walking shoes or trail sneakers with warm socks',
        ],
      },
      {
        title: 'Optics, Tech & Health',
        items: [
          'Binoculars (8×42 or 10×42) for spotting distant granite ridges',
          'India Type D / M travel adapter + portable power bank',
          'Dust-sealed pouch or dry bag for camera & lenses',
          'Polarized sunglasses, lip balm & SPF 50 sunscreen',
        ],
      },
      {
        title: 'Travel & Comfort',
        items: [
          'Printed copy of Indian e-Tourist Visa (ETA) + passport',
          'Small INR cash notes (₹100–₹500) for chai stops & local tips',
          'Reusable insulated water bottle',
        ],
      },
    ],
  },
  summer: {
    temp: '72°F – 102°F (22°C – 39°C)',
    summary: 'Pack ultra-breathable natural fabrics and strong sun protection; midday stays are sunny and warm.',
    groups: [
      {
        title: 'Cooling Fabrics & Protection',
        items: [
          'Lightweight breathable cotton/linen long-sleeve shirts (muted colors)',
          'Wide-brimmed ventilated safari hat with chin strap',
          'Cooling bandana or cotton neck gaiter for dry dusty tracks',
          'Breathable closed trail shoes + light sandals for camp lunch',
        ],
      },
      {
        title: 'Hydration & Camera Care',
        items: [
          'Electrolyte hydration sachets + insulated 1L water flask',
          'SPF 50+ matte sunscreen & UV sunglasses',
          'Lens blower & microfiber cloth (dry granite dust)',
          'Spare camera batteries (warm heat drains fast)',
        ],
      },
    ],
  },
  monsoon: {
    temp: '75°F – 93°F (24°C – 34°C)',
    summary: 'Lush emerald hills and occasional passing showers—bring light rain layers and moisture protection.',
    groups: [
      {
        title: 'Rain-Ready Gear',
        items: [
          'Packable lightweight waterproof windbreaker / poncho',
          'Quick-dry neutral trekking pants & breathable tops',
          'Water-resistant grip shoes for damp granite viewpoints',
          'Light mosquito repellent for lush evening foliage',
        ],
      },
      {
        title: 'Moisture-Safe Tech',
        items: [
          'Silica gel packets inside camera bag to prevent lens fog',
          'Waterproof rain sleeve for DSLR / telephoto lens',
          'Zip-lock pouches for phone, passport & printed e-Visa',
        ],
      },
    ],
  },
};

const STORAGE_KEY = 'jc_packing_checked_v1';

export function CameraAndPackingCoach() {
  const [subTab, setSubTab] = useState<'camera' | 'packing'>('camera');
  const [gear, setGear] = useState<CameraGear>('mirrorless_200');
  const [light, setLight] = useState<LightCondition>('dawn');
  const [subject, setSubject] = useState<SubjectType>('leopard');
  const [season, setSeason] = useState<PackingSeason>('winter');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedItems));
    } catch {
      // ignore storage errors
    }
  }, [checkedItems]);

  const recipe = getCameraRecipe(gear, light, subject);
  const packData = PACKING_LISTS[season];
  const allPackItems = packData.groups.flatMap((g) => g.items);
  const checkedCount = allPackItems.filter((item) => checkedItems[`${season}:${item}`]).length;

  const togglePackItem = (item: string) => {
    const key = `${season}:${item}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetCurrentSeason = () => {
    setCheckedItems((prev) => {
      const next = { ...prev };
      for (const item of allPackItems) {
        delete next[`${season}:${item}`];
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
            Instant Smart Field Coach · Offline &amp; Free
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            Camera Settings &amp; Season Packing Advisor
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Choose field coach tool"
          className="inline-flex p-1 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'camera'}
            onClick={() => setSubTab('camera')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'camera'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1C3B2E]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Camera Coach</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'packing'}
            onClick={() => setSubTab('packing')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              subTab === 'packing'
                ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                : 'text-[#4C524E] hover:text-[#1C3B2E]'
            }`}
          >
            <Backpack className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Packing List</span>
          </button>
        </div>
      </div>

      {subTab === 'camera' ? (
        <div className="jc-tab-panel-enter grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 space-y-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#1A1D1B]">Your Camera / Lens</span>
              <select
                value={gear}
                onChange={(e) => setGear(e.target.value as CameraGear)}
                className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
              >
                <option value="phone">iPhone / Flagship Smartphone</option>
                <option value="mirrorless_200">DSLR / Mirrorless (70–200mm)</option>
                <option value="telephoto_600">Telephoto Wildlife (300–600mm)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#1A1D1B]">Jawai Light Condition</span>
              <select
                value={light}
                onChange={(e) => setLight(e.target.value as LightCondition)}
                className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
              >
                <option value="dawn">Dawn Blue Hour (5:45 – 7:30 AM)</option>
                <option value="midday">Bright Midday Sun (10 AM – 3 PM)</option>
                <option value="sunset">Golden Amber Sunset (4:30 – 6:30 PM)</option>
                <option value="night">Starlight / Milky Way Night</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#1A1D1B]">Primary Subject</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectType)}
                className="w-full h-11 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] focus:outline-none focus:border-[#1C3B2E]"
              >
                <option value="leopard">Leopard on Granite Ridge</option>
                <option value="birds_dam">Flamingos, Cranes &amp; Jawai Dam</option>
                <option value="village">Rabari Heritage &amp; Portraits</option>
              </select>
            </label>
          </div>

          <div
            key={`${gear}-${light}-${subject}`}
            className="jc-tab-panel-enter lg:col-span-7 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 space-y-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1C3B2E]">
              <Sun className="w-4 h-4" aria-hidden="true" />
              <span>Recommended Starting Settings</span>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-b border-[#EFEAE0] py-5">
              <div>
                <dt className="text-[11px] font-medium text-[#4C524E]">ISO</dt>
                <dd className="font-mono text-sm sm:text-base font-semibold text-[#1A1D1B] mt-0.5 tabular-nums">
                  {recipe.iso}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#4C524E]">Shutter Speed</dt>
                <dd className="font-mono text-sm sm:text-base font-semibold text-[#1A1D1B] mt-0.5 tabular-nums">
                  {recipe.shutter}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#4C524E]">Aperture / Lens</dt>
                <dd className="font-mono text-sm sm:text-base font-semibold text-[#1A1D1B] mt-0.5">
                  {recipe.aperture}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium text-[#4C524E]">Focus Mode</dt>
                <dd className="text-sm font-semibold text-[#1A1D1B] mt-0.5">{recipe.focus}</dd>
              </div>
              <div className="col-span-2 sm:col-span-2">
                <dt className="text-[11px] font-medium text-[#4C524E]">Exposure Comp (EV)</dt>
                <dd className="font-mono text-sm font-semibold text-[#1C3B2E] mt-0.5">{recipe.ev}</dd>
              </div>
            </dl>

            <div className="rounded-xl bg-[#E8EFEA]/65 p-4 text-sm text-[#1A1D1B] leading-relaxed">
              <strong className="text-[#1C3B2E]">Jawai Field Tip: </strong>
              {recipe.tip}
            </div>
          </div>
        </div>
      ) : (
        <div className="jc-tab-panel-enter space-y-5">
          <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'winter', label: 'Nov – Feb Winter' },
                  { id: 'summer', label: 'Mar – Jun Summer' },
                  { id: 'monsoon', label: 'Jul – Sep Monsoon' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSeason(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    season === item.id
                      ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                      : 'border border-[#DDD6C9] bg-[#F7F4EE] text-[#4C524E] hover:border-[#1C3B2E]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 text-xs text-[#4C524E]">
              <span className="font-mono tabular-nums font-semibold text-[#1C3B2E]">
                {checkedCount} / {allPackItems.length} packed
              </span>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={resetCurrentSeason}
                  className="inline-flex items-center gap-1 text-[#4C524E] hover:text-[#1C3B2E] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDD6C9] bg-[#EFEAE0]/60 px-5 py-3.5 text-xs sm:text-sm text-[#4C524E]">
            <strong className="text-[#1A1D1B] tabular-nums">{packData.temp}: </strong>
            {packData.summary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {packData.groups.map((group) => (
              <div
                key={group.title}
                className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 space-y-3"
              >
                <h3 className="font-serif text-lg font-medium text-[#1A1D1B]">{group.title}</h3>
                <ul className="space-y-2.5">
                  {group.items.map((item) => {
                    const isChecked = Boolean(checkedItems[`${season}:${item}`]);
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => togglePackItem(item)}
                          className="w-full text-left flex items-start gap-2.5 text-sm cursor-pointer group"
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border shrink-0 inline-flex items-center justify-center transition-colors ${
                              isChecked
                                ? 'bg-[#1C3B2E] border-[#1C3B2E] text-[#FDFCF9]'
                                : 'border-[#BDB5A6] bg-[#F7F4EE] group-hover:border-[#1C3B2E]'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3" aria-hidden="true" />}
                          </span>
                          <span
                            className={
                              isChecked ? 'line-through text-[#4C524E]/65' : 'text-[#1A1D1B]'
                            }
                          >
                            {item}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
