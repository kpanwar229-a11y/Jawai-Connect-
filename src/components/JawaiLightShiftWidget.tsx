import { useState } from 'react';
import { ArrowRight, Camera, Clock, Sun, Sunrise, Sunset, Thermometer } from 'lucide-react';

interface JawaiLightShiftWidgetProps {
  onNavigate: (path: string) => void;
}

interface LightPhase {
  id: 'dawn' | 'midday' | 'sunset';
  label: string;
  timeLabel: string;
  sliderValue: number;
  title: string;
  summary: string;
  tempBand: string;
  wildlifeNote: string;
  cameraTip: string;
  image: string;
  imageAlt: string;
  skyGradient: string;
  ridgeColor: string;
  sunColor: string;
  textTone: 'light' | 'dark';
}

const LIGHT_PHASES: LightPhase[] = [
  {
    id: 'dawn',
    label: 'Dawn Drive',
    timeLabel: '5:30 – 8:30 AM',
    sliderValue: 15,
    title: 'Crisp blue-hour mist & first granite glow',
    summary:
      'Leopards emerge onto high granite ridges to catch the first warm rays while Jawai Dam reflects pastel pink skies and wading flamingos.',
    tempBand: '46°F – 61°F (8°C – 16°C)',
    wildlifeNote: 'Peak leopard movement, calling peafowl & active waterbirds',
    cameraTip: 'ISO 800–1600, fast shutter (1/1000s) for silhouettes on ridges',
    image: '/gallery-images/leopard-sunrise-ridge.jpg',
    imageAlt: 'Wild Indian leopard illuminated on a golden granite ridge at sunrise in Jawai',
    skyGradient: 'linear-gradient(180deg, #2B3B4E 0%, #8C6D6B 48%, #E7B385 100%)',
    ridgeColor: '#26231F',
    sunColor: '#FDE2B8',
    textTone: 'light',
  },
  {
    id: 'midday',
    label: 'Midday Calm',
    timeLabel: '11:00 AM – 2:30 PM',
    sliderValue: 50,
    title: 'Warm Marwar sun & Rabari village heritage',
    summary:
      'Wildlife rests inside shaded granite caves during the brightest hours—ideal for visiting Jawai Dam’s basking mugger crocodiles, enjoying camp lunch, or exploring Rabari pastoral villages.',
    tempBand: '72°F – 82°F (22°C – 28°C)',
    wildlifeNote: 'Crocodiles basking along reservoir banks; slow camp hours',
    cameraTip: 'Use polarizing filter over dam water; great time for cultural portraits',
    image: '/gallery-images/jawai-dam-reflection.jpg',
    imageAlt: 'Bright midday sky reflecting softly over Jawai Dam reservoir and granite hills',
    skyGradient: 'linear-gradient(180deg, #4D7B91 0%, #8FB2BA 52%, #E5DFD0 100%)',
    ridgeColor: '#3D483F',
    sunColor: '#FFF7DF',
    textTone: 'light',
  },
  {
    id: 'sunset',
    label: 'Golden Sunset',
    timeLabel: '4:00 – 6:45 PM',
    sliderValue: 88,
    title: 'Amber granite monoliths & evening sundowners',
    summary:
      'Billion-year-old boulders burn deep copper before twilight settles across Bera and Perwa—the most dramatic hour for open-jeep leopard photography and quiet hilltop views.',
    tempBand: '63°F – 73°F (17°C – 23°C)',
    wildlifeNote: 'Leopards descending boulders toward dusk; active herds below',
    cameraTip: 'Shoot warm backlight at -0.3 EV to preserve fiery sunset sky tones',
    image: '/gallery-images/sunset-panorama-dam.jpg',
    imageAlt: 'Warm amber sunset panorama stretching across Jawai Dam and granite hills',
    skyGradient: 'linear-gradient(180deg, #2C2738 0%, #8F4D36 45%, #E8A252 100%)',
    ridgeColor: '#231A16',
    sunColor: '#FFD18A',
    textTone: 'light',
  },
];

function getPhaseFromSlider(val: number): LightPhase {
  if (val < 34) return LIGHT_PHASES[0];
  if (val < 68) return LIGHT_PHASES[1];
  return LIGHT_PHASES[2];
}

export function JawaiLightShiftWidget({ onNavigate }: JawaiLightShiftWidgetProps) {
  const [sliderVal, setSliderVal] = useState(15);
  const phase = getPhaseFromSlider(sliderVal);

  // Compute smooth sun arc coordinates inside SVG (x: 10..90%, y: arc peaking at midday)
  const norm = sliderVal / 100;
  const sunX = 12 + norm * 76;
  const sunY = 74 - Math.sin(norm * Math.PI) * 52;

  return (
    <section
      aria-labelledby="jawai-light-shift-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1C3B2E]">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Interactive Golden-Hour Experience</span>
          </p>
          <h2
            id="jawai-light-shift-heading"
            className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
          >
            Slide through a day of light in Jawai
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            Move from crisp sunrise mist to amber sunset to preview winter safari windows, local
            temperatures (°F / °C), and photography lighting tips.
          </p>
        </div>

        {/* 3 Preset Time Tabs */}
        <div
          role="tablist"
          aria-label="Choose Jawai time of day"
          className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] self-start lg:self-auto"
        >
          {LIGHT_PHASES.map((item) => {
            const active = phase.id === item.id;
            const Icon = item.id === 'dawn' ? Sunrise : item.id === 'midday' ? Sun : Sunset;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSliderVal(item.sliderValue)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9] shadow-sm'
                    : 'text-[#4C524E] hover:text-[#1C3B2E] hover:bg-[#EFEAE0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Dual Stage: Animated Sky Arc + Crossfading Field Photo */}
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] overflow-hidden shadow-[0_20px_48px_-32px_rgba(26,29,27,0.3)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Live Photo + Sky Arc Overlay */}
        <div className="lg:col-span-7 relative min-h-[290px] sm:min-h-[340px] lg:min-h-[390px] overflow-hidden bg-[#1C3B2E]">
          {/* Animated Sky Gradient Backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-[background] duration-700"
            style={{ background: phase.skyGradient }}
          />

          {/* Crossfading Jawai Photo */}
          {LIGHT_PHASES.map((item) => {
            const isCurrent = item.id === phase.id;
            return (
              <img
                key={item.image}
                src={item.image}
                alt={item.imageAlt}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out mix-blend-normal ${
                  isCurrent ? 'opacity-90 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              />
            );
          })}

          {/* Subtle moving sun glow & arc line */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 z-20 w-full h-full pointer-events-none"
          >
            <path
              d="M 12 74 Q 50 -26, 88 74"
              fill="none"
              stroke="#FDFCF9"
              strokeOpacity="0.35"
              strokeWidth="0.45"
              strokeDasharray="1.8 1.8"
            />
            <circle
              cx={sunX}
              cy={sunY}
              r="7.5"
              fill={phase.sunColor}
              fillOpacity="0.24"
              className="transition-all duration-500 ease-out"
            />
            <circle
              cx={sunX}
              cy={sunY}
              r="2.4"
              fill={phase.sunColor}
              className="transition-all duration-500 ease-out"
            />
          </svg>

          {/* Bottom Scrim + Range Slider */}
          <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#1A1D1B]/90 via-[#1A1D1B]/55 to-transparent p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#EFEAE0]/90 tabular-nums">
              <span>5:30 AM</span>
              <span className="font-semibold text-[#FDFCF9]">{phase.timeLabel}</span>
              <span>6:45 PM</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              aria-label="Slide through time of day in Jawai from dawn to sunset"
              className="w-full h-1.5 rounded-full appearance-none bg-[#FDFCF9]/30 accent-[#D6A461] cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Dynamic Field Notes */}
        <div
          key={phase.id}
          className="jc-tab-panel-enter lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#1C3B2E]">
                {phase.label} · {phase.timeLabel}
              </p>
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1B] leading-snug">
                {phase.title}
              </h3>
            </div>

            <p className="text-sm text-[#4C524E] leading-relaxed">{phase.summary}</p>

            <dl className="space-y-3 pt-3 border-t border-[#EFEAE0] text-xs sm:text-[13px]">
              <div className="flex items-start gap-2.5">
                <Thermometer className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#1A1D1B]">Typical Winter Temp (Nov–Feb)</dt>
                  <dd className="text-[#4C524E] tabular-nums">{phase.tempBand}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Sun className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#1A1D1B]">Wildlife Activity</dt>
                  <dd className="text-[#4C524E]">{phase.wildlifeNote}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#1A1D1B]">Photography Tip</dt>
                  <dd className="text-[#4C524E]">{phase.cameraTip}</dd>
                </div>
              </div>
            </dl>
          </div>

          <a
            href="/dam-status"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/dam-status');
            }}
            className="group jc-btn-hover inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] w-full sm:w-auto self-start"
          >
            <span>Open Live Safari Clock &amp; Dam Level</span>
            <ArrowRight className="jc-arrow w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
