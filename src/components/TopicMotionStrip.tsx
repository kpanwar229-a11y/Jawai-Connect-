export type TopicMotionVariant =
  | 'airplane'
  | 'train'
  | 'bus'
  | 'gypsy'
  | 'bird'
  | 'car'
  | 'camel';

interface TopicMotionStripProps {
  variant: TopicMotionVariant;
  label?: string;
  compact?: boolean;
  className?: string;
}

const DEFAULT_LABELS: Record<TopicMotionVariant, string> = {
  airplane: 'Fly to Udaipur (UDR) / Jodhpur (JDH)',
  train: 'Falna (FA) · Jawai Bandh (JWB) Rail',
  bus: 'Highway Coach & Day-Trip Route',
  gypsy: 'Open-Top 4×4 Leopard Safari Trail',
  bird: 'Jawai Dam & Migratory Bird Corridor',
  car: 'Private Airport & Highway Transfer',
  camel: 'Rabari Pastoral Heritage Trail',
};

const DURATION_CLASSES: Record<TopicMotionVariant, string> = {
  airplane: 'jc-topic-drive-fast',
  train: 'jc-topic-drive-med',
  bus: 'jc-topic-drive-slow',
  gypsy: 'jc-topic-drive-med',
  bird: 'jc-topic-drive-bird',
  car: 'jc-topic-drive-fast',
  camel: 'jc-topic-drive-camel',
};

function AirplaneSvg() {
  return (
    <div className="flex items-center">
      <span className="w-12 h-[1.5px] -mr-1 bg-gradient-to-l from-[#1C3B2E]/45 to-transparent rounded-full" />
      <svg width="46" height="24" viewBox="0 0 46 24" fill="none" className="shrink-0 overflow-visible jc-topic-float">
        <path
          d="M5 12.2L10.5 7.5L13 7.8L10.8 11.8H21L16.5 3.6L19.6 3.6L28.5 11.8H37.8C40.5 11.8 43 12.7 43 13.8C43 14.9 40.5 15.6 37.8 15.6H27.8L19.2 21.2L16.4 21.2L20.5 15.6H9.8L6.5 15.6L5 12.2Z"
          fill="#1C3B2E"
        />
        <path d="M29 12.7H37.5C39.2 12.7 40.6 13 41.2 13.5H29V12.7Z" fill="#C8A25A" />
        <circle cx="34.5" cy="14" r="0.7" fill="#FDFCF9" />
        <circle cx="31.5" cy="14" r="0.7" fill="#FDFCF9" />
        <circle cx="28.5" cy="14" r="0.7" fill="#FDFCF9" />
        <circle cx="25.5" cy="14" r="0.7" fill="#FDFCF9" />
      </svg>
    </div>
  );
}

function TrainSvg() {
  return (
    <div className="flex items-end">
      <div className="relative w-5 h-5 -mr-1.5 mb-2 shrink-0">
        <span className="jc-gypsy-dust-1 absolute right-0 bottom-0 w-2 h-2 rounded-full bg-[#C7B9A0]/80" />
        <span className="jc-gypsy-dust-2 absolute right-2 bottom-2 w-1.5 h-1.5 rounded-full bg-[#D5C9B3]/70" />
      </div>
      <svg width="78" height="24" viewBox="0 0 78 24" fill="none" className="shrink-0 overflow-visible">
        <g className="jc-topic-rumble">
          {/* Passenger coach */}
          <rect x="2" y="7" width="32" height="12" rx="2" fill="#274E3E" />
          <line x1="2" y1="14.5" x2="34" y2="14.5" stroke="#C8A25A" strokeWidth="1.2" />
          <rect x="5.5" y="9.5" width="4.2" height="3.2" rx="0.6" fill="#FDE68A" opacity="0.85" />
          <rect x="12" y="9.5" width="4.2" height="3.2" rx="0.6" fill="#FDE68A" opacity="0.85" />
          <rect x="18.5" y="9.5" width="4.2" height="3.2" rx="0.6" fill="#FDE68A" opacity="0.85" />
          <rect x="25" y="9.5" width="4.2" height="3.2" rx="0.6" fill="#FDE68A" opacity="0.85" />
          {/* Coupler */}
          <rect x="34" y="15" width="4" height="2" fill="#1A1D1B" />
          {/* Locomotive */}
          <path d="M38 19V8.2C38 7.3 38.7 6.6 39.6 6.6H65.5L73.5 11.8V19H38Z" fill="#1C3B2E" />
          <rect x="38" y="14.3" width="35.5" height="1.4" fill="#C8A25A" />
          <path d="M64.2 8.3L70.8 12.2H64.2V8.3Z" fill="#B8D4C9" opacity="0.85" />
          <rect x="44" y="9.5" width="12" height="3" rx="0.7" fill="#142920" />
          <circle cx="72.4" cy="16" r="1.3" fill="#FDE68A" />
        </g>
        {/* Spinning bogie wheels */}
        {[8, 14, 24, 30, 45, 52, 62, 68].map((cx) => (
          <g key={cx} className="jc-gypsy-wheel">
            <circle cx={cx} cy="20" r="2.2" fill="#1A1D1B" />
            <circle cx={cx} cy="20" r="0.8" fill="#DDD6C9" />
            <line x1={cx - 1.3} y1="20" x2={cx + 1.3} y2="20" stroke="#DDD6C9" strokeWidth="0.6" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function BusSvg() {
  return (
    <div className="flex items-end">
      <div className="relative w-4 h-4 -mr-1 mb-[1px] shrink-0">
        <span className="jc-gypsy-dust-1 absolute right-0 bottom-0 w-1.5 h-1.5 rounded-full bg-[#C7B9A0]/70" />
        <span className="jc-gypsy-dust-2 absolute right-2 bottom-[2px] w-1 h-1 rounded-full bg-[#D5C9B3]/60" />
      </div>
      <svg width="60" height="25" viewBox="0 0 60 25" fill="none" className="shrink-0 overflow-visible">
        <g className="jc-gypsy-chassis">
          <path d="M3 19.2V7.2C3 5.8 4.1 4.7 5.5 4.7H49.5C51.4 4.7 53 6 53.6 7.8L56.2 14.8C56.5 15.6 56.6 16.4 56.6 17.2V19.2H3Z" fill="#1C3B2E" />
          <rect x="3" y="14.2" width="53.6" height="1.5" fill="#C8A25A" />
          {/* Coach windows */}
          <rect x="6.5" y="7.5" width="7" height="5" rx="1" fill="#CBE0D7" opacity="0.85" />
          <rect x="15.5" y="7.5" width="7" height="5" rx="1" fill="#CBE0D7" opacity="0.85" />
          <rect x="24.5" y="7.5" width="7" height="5" rx="1" fill="#CBE0D7" opacity="0.85" />
          <rect x="33.5" y="7.5" width="7" height="5" rx="1" fill="#CBE0D7" opacity="0.85" />
          <path d="M43 7.5H49.5C50.4 7.5 51.2 8.1 51.5 8.9L52.8 12.5H43V7.5Z" fill="#B8D4C9" opacity="0.9" />
          {/* Lights & wheel arches */}
          <circle cx="55.8" cy="17" r="1.2" fill="#FDE68A" />
          <rect x="2.8" y="16" width="1.2" height="2.4" rx="0.4" fill="#DC4C3E" />
          <path d="M10 19.5A4.6 4.6 0 0 1 19.2 19.5" fill="#F7F4EE" />
          <path d="M40.5 19.5A4.6 4.6 0 0 1 49.7 19.5" fill="#F7F4EE" />
        </g>
        {[14.6, 45.1].map((cx) => (
          <g key={cx} className="jc-gypsy-wheel">
            <circle cx={cx} cy="19.8" r="3.9" fill="#1A1D1B" />
            <circle cx={cx} cy="19.8" r="1.8" fill="#DDD6C9" />
            <line x1={cx} y1="18" x2={cx} y2="21.6" stroke="#1A1D1B" strokeWidth="0.8" />
            <line x1={cx - 1.8} y1="19.8" x2={cx + 1.8} y2="19.8" stroke="#1A1D1B" strokeWidth="0.8" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function GypsySvg() {
  return (
    <div className="flex items-end">
      <div className="relative w-4 h-4 -mr-1 mb-[1px] shrink-0">
        <span className="jc-gypsy-dust-1 absolute right-0 bottom-0 w-1.5 h-1.5 rounded-full bg-[#C7B9A0]/70" />
        <span className="jc-gypsy-dust-2 absolute right-2 bottom-[2px] w-1 h-1 rounded-full bg-[#D5C9B3]/60" />
      </div>
      <svg width="50" height="26" viewBox="0 0 54 28" fill="none" className="shrink-0 overflow-visible">
        <g className="jc-gypsy-chassis">
          <rect x="2" y="10.5" width="3.2" height="8" rx="1.4" fill="#1A1D1B" />
          <path d="M9 12.5V5.5C9 4.7 9.7 4 10.5 4H26.5C27.2 4 27.8 4.4 28 5.1L31.5 12.5" stroke="#1C3B2E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 4.2H27.5" stroke="#C8A25A" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="14.5" cy="8.2" r="1.6" fill="#4C524E" />
          <circle cx="24" cy="8.3" r="1.6" fill="#2B302C" />
          <path d="M5.5 19.5V13.2C5.5 12.5 6 12 6.7 12H47.5C48.5 12 49.2 12.8 49.2 13.8V19.5H5.5Z" fill="#1C3B2E" />
          <line x1="6" y1="15.4" x2="48.5" y2="15.4" stroke="#C8A25A" strokeWidth="1.2" />
          <circle cx="48.8" cy="14.5" r="1.2" fill="#FDE68A" />
          <path d="M9.2 19.8A5.4 5.4 0 0 1 20 19.8" fill="#F7F4EE" />
          <path d="M35.2 19.8A5.4 5.4 0 0 1 46 19.8" fill="#F7F4EE" />
        </g>
        {[14.6, 40.6].map((cx) => (
          <g key={cx} className="jc-gypsy-wheel">
            <circle cx={cx} cy="20.4" r="4.4" fill="#1A1D1B" />
            <circle cx={cx} cy="20.4" r="2.1" fill="#DDD6C9" />
            <line x1={cx} y1="18.3" x2={cx} y2="22.5" stroke="#1A1D1B" strokeWidth="0.9" />
            <line x1={cx - 2.1} y1="20.4" x2={cx + 2.1} y2="20.4" stroke="#1A1D1B" strokeWidth="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function CarSvg() {
  return (
    <div className="flex items-end">
      <div className="relative w-3 h-3 -mr-1 mb-[1px] shrink-0">
        <span className="jc-gypsy-dust-1 absolute right-0 bottom-0 w-1.5 h-1.5 rounded-full bg-[#C7B9A0]/65" />
      </div>
      <svg width="52" height="24" viewBox="0 0 52 24" fill="none" className="shrink-0 overflow-visible">
        <g className="jc-gypsy-chassis">
          <path d="M4 18.2V12.5C4 11.7 4.6 11.1 5.4 11L11.5 10.2L17.5 5.4C18.2 4.8 19.1 4.5 20 4.5H31.5C32.7 4.5 33.8 5 34.5 6L39 10.5L47.2 11.5C48.3 11.6 49.2 12.6 49.2 13.7V18.2H4Z" fill="#1C3B2E" />
          <path d="M18.2 6.8H26.5V10.5H13.8L18.2 6.8Z" fill="#CBE0D7" opacity="0.88" />
          <path d="M28.2 6.8H32.6L36.4 10.5H28.2V6.8Z" fill="#CBE0D7" opacity="0.88" />
          <line x1="4.8" y1="14" x2="48.5" y2="14" stroke="#C8A25A" strokeWidth="1.1" />
          <circle cx="48.4" cy="14.2" r="1.1" fill="#FDE68A" />
          <path d="M9.5 18.5A4.6 4.6 0 0 1 18.7 18.5" fill="#F7F4EE" />
          <path d="M35.5 18.5A4.6 4.6 0 0 1 44.7 18.5" fill="#F7F4EE" />
        </g>
        {[14.1, 40.1].map((cx) => (
          <g key={cx} className="jc-gypsy-wheel">
            <circle cx={cx} cy="18.8" r="3.8" fill="#1A1D1B" />
            <circle cx={cx} cy="18.8" r="1.8" fill="#DDD6C9" />
            <line x1={cx} y1="17" x2={cx} y2="20.6" stroke="#1A1D1B" strokeWidth="0.8" />
            <line x1={cx - 1.8} y1="18.8" x2={cx + 1.8} y2="18.8" stroke="#1A1D1B" strokeWidth="0.8" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function BirdSvg() {
  return (
    <svg width="42" height="24" viewBox="0 0 42 24" fill="none" className="shrink-0 overflow-visible jc-topic-float">
      {/* Trailing water bird */}
      <path
        d="M3 15C5 13 7 13 8.5 14.5C10 13 12 13 14 15"
        stroke="#4C524E"
        strokeWidth="1.3"
        strokeLinecap="round"
        className="jc-bird-wing"
      />
      {/* Lead migratory bird */}
      <path
        d="M17 11.5C20.5 7.2 24 7.2 26.8 10.5C29.5 7.2 33 7.2 36.5 11.5"
        stroke="#1C3B2E"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="jc-bird-wing"
      />
      <circle cx="29.5" cy="11.8" r="1.1" fill="#C8A25A" />
    </svg>
  );
}

function CamelSvg() {
  return (
    <svg width="36" height="26" viewBox="0 0 36 26" fill="none" className="shrink-0 overflow-visible jc-camel-sway">
      {/* Legs */}
      <line x1="12" y1="17" x2="11" y2="24" stroke="#7D6242" strokeWidth="1.8" strokeLinecap="round" className="jc-camel-leg-a" />
      <line x1="15.5" y1="17" x2="16.5" y2="24" stroke="#7D6242" strokeWidth="1.8" strokeLinecap="round" className="jc-camel-leg-b" />
      <line x1="22.5" y1="17" x2="21.5" y2="24" stroke="#7D6242" strokeWidth="1.8" strokeLinecap="round" className="jc-camel-leg-b" />
      <line x1="25.5" y1="17" x2="26.5" y2="24" stroke="#7D6242" strokeWidth="1.8" strokeLinecap="round" className="jc-camel-leg-a" />
      {/* Body, hump & neck */}
      <path
        d="M7.5 15.2C8.5 12.2 10.8 12.2 12 13C13.6 9.5 16.5 6.8 18.8 6.8C21 6.8 22.8 9.8 24 12.6C25.4 12.6 26.8 11.4 27.6 8.6C28.2 6.5 29.6 5.8 31.8 6.2C32.7 6.4 33.4 7.1 33 7.8C32.6 8.5 31.2 8.4 30.2 8.9C29.4 9.3 29 12.8 27.5 15.8C26.2 18.2 12.5 18.8 9.5 17.2C8.4 16.6 7.3 15.9 7.5 15.2Z"
        fill="#7D6242"
      />
      {/* Traditional saddle blanket accent */}
      <path d="M14.8 10.5C16.4 8.7 19.6 8.7 21.4 11.2L20.6 13.8H14.5L14.8 10.5Z" fill="#C8A25A" />
      <circle cx="31.5" cy="7" r="0.6" fill="#FDFCF9" />
    </svg>
  );
}

function renderGraphic(variant: TopicMotionVariant) {
  switch (variant) {
    case 'airplane':
      return <AirplaneSvg />;
    case 'train':
      return <TrainSvg />;
    case 'bus':
      return <BusSvg />;
    case 'car':
      return <CarSvg />;
    case 'bird':
      return <BirdSvg />;
    case 'camel':
      return <CamelSvg />;
    case 'gypsy':
    default:
      return <GypsySvg />;
  }
}

export function TopicMotionStrip({
  variant,
  label,
  compact = false,
  className = '',
}: TopicMotionStripProps) {
  const isAir = variant === 'airplane' || variant === 'bird';
  const isWater = variant === 'bird';
  const isRail = variant === 'train';

  return (
    <div
      className={`rounded-xl border border-[#DDD6C9] bg-[#FDFCF9]/80 px-3.5 sm:px-4 ${
        compact ? 'py-1.5' : 'py-2'
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-medium text-[#4C524E] whitespace-nowrap shrink-0">
          {label ?? DEFAULT_LABELS[variant]}
        </span>
        <div
          aria-hidden="true"
          className={`jc-topic-track pointer-events-none relative flex-1 min-w-[60px] overflow-hidden ${
            compact ? 'h-8' : 'h-9'
          }`}
        >
          {/* Topic-specific ground / rail / sky / water track */}
          {isAir && !isWater && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-b border-dashed border-[#CBBFA8]/70" />
          )}
          {isWater && (
            <div className="absolute inset-x-0 bottom-[5px] h-[2px] rounded-full bg-gradient-to-r from-[#5B8E9B]/20 via-[#5B8E9B]/45 to-[#5B8E9B]/20" />
          )}
          {isRail && (
            <>
              <div className="absolute inset-x-0 bottom-[5px] h-[2px] bg-[#A59C8C]/70" />
              <div className="absolute inset-x-0 bottom-[3px] border-b-2 border-dotted border-[#8D8372]/60" />
            </>
          )}
          {!isAir && !isRail && (
            <div className="absolute inset-x-0 bottom-[5px] border-b border-dashed border-[#CBBFA8]" />
          )}

          {/* Moving SVG subject */}
          <div
            className={`jc-topic-drive ${DURATION_CLASSES[variant]} absolute ${
              isAir ? 'top-1/2 -translate-y-1/2' : 'bottom-[5px]'
            } left-0 flex items-end will-change-transform`}
          >
            {renderGraphic(variant)}
          </div>
        </div>
      </div>
    </div>
  );
}
