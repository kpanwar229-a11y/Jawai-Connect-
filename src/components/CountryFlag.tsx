export type CountryFlagCode = 'us' | 'gb' | 'ca' | 'au' | 'eu' | 'in';

const FLAG_CODE_BY_KEY: Record<string, CountryFlagCode> = {
  'from-usa': 'us',
  'from-uk': 'gb',
  'from-canada': 'ca',
  'from-australia': 'au',
  'from-europe': 'eu',
  usa: 'us',
  us: 'us',
  usd: 'us',
  uk: 'gb',
  gb: 'gb',
  gbp: 'gb',
  canada: 'ca',
  ca: 'ca',
  cad: 'ca',
  australia: 'au',
  au: 'au',
  aud: 'au',
  europe: 'eu',
  eu: 'eu',
  eur: 'eu',
  india: 'in',
  in: 'in',
  inr: 'in',
};

export function resolveCountryFlagCode(key: string): CountryFlagCode | null {
  return FLAG_CODE_BY_KEY[key.trim().toLowerCase()] ?? null;
}

interface CountryFlagProps {
  code: CountryFlagCode;
  className?: string;
}

/**
 * Crisp inline SVG flags so country indicators render identically across
 * Windows, Linux, Android, and iOS without broken emoji letter fallbacks.
 */
export function CountryFlag({ code, className = 'w-4 h-3' }: CountryFlagProps) {
  const baseClass = `inline-block shrink-0 rounded-[2px] ring-1 ring-black/15 align-middle ${className}`;

  if (code === 'us') {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
        <rect width="24" height="16" fill="#FFFFFF" />
        <rect y="0" width="24" height="1.23" fill="#B22234" />
        <rect y="2.46" width="24" height="1.23" fill="#B22234" />
        <rect y="4.92" width="24" height="1.23" fill="#B22234" />
        <rect y="7.38" width="24" height="1.23" fill="#B22234" />
        <rect y="9.85" width="24" height="1.23" fill="#B22234" />
        <rect y="12.31" width="24" height="1.23" fill="#B22234" />
        <rect y="14.77" width="24" height="1.23" fill="#B22234" />
        <rect width="10" height="8.6" fill="#3C3B6E" />
        <g fill="#FFFFFF">
          <circle cx="2" cy="2" r="0.65" />
          <circle cx="5" cy="2" r="0.65" />
          <circle cx="8" cy="2" r="0.65" />
          <circle cx="3.5" cy="4.3" r="0.65" />
          <circle cx="6.5" cy="4.3" r="0.65" />
          <circle cx="2" cy="6.6" r="0.65" />
          <circle cx="5" cy="6.6" r="0.65" />
          <circle cx="8" cy="6.6" r="0.65" />
        </g>
      </svg>
    );
  }

  if (code === 'gb') {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
        <rect width="24" height="16" fill="#012169" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
        <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
        <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
        <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
      </svg>
    );
  }

  if (code === 'ca') {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
        <rect width="24" height="16" fill="#FFFFFF" />
        <rect width="6" height="16" fill="#D52B1E" />
        <rect x="18" width="6" height="16" fill="#D52B1E" />
        <path
          d="M12 3.2L13 6L15 5.4L14.1 7.6L15.6 8.3L14.2 9.4L14.5 10.6L12.4 10.3V12.8H11.6V10.3L9.5 10.6L9.8 9.4L8.4 8.3L9.9 7.6L9 5.4L11 6L12 3.2Z"
          fill="#D52B1E"
        />
      </svg>
    );
  }

  if (code === 'au') {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
        <rect width="24" height="16" fill="#00008B" />
        <g transform="scale(0.5)">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
        </g>
        <circle cx="6" cy="12" r="1.4" fill="#FFFFFF" />
        <circle cx="18" cy="4.2" r="0.85" fill="#FFFFFF" />
        <circle cx="20.6" cy="7.2" r="0.8" fill="#FFFFFF" />
        <circle cx="15.5" cy="7.8" r="0.8" fill="#FFFFFF" />
        <circle cx="18.2" cy="11.8" r="0.95" fill="#FFFFFF" />
        <circle cx="19.8" cy="9.6" r="0.45" fill="#FFFFFF" />
      </svg>
    );
  }

  if (code === 'eu') {
    return (
      <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
        <rect width="24" height="16" fill="#003399" />
        <g fill="#FFCC00">
          <circle cx="12" cy="3.2" r="0.7" />
          <circle cx="14.4" cy="3.8" r="0.7" />
          <circle cx="16.2" cy="5.6" r="0.7" />
          <circle cx="16.8" cy="8" r="0.7" />
          <circle cx="16.2" cy="10.4" r="0.7" />
          <circle cx="14.4" cy="12.2" r="0.7" />
          <circle cx="12" cy="12.8" r="0.7" />
          <circle cx="9.6" cy="12.2" r="0.7" />
          <circle cx="7.8" cy="10.4" r="0.7" />
          <circle cx="7.2" cy="8" r="0.7" />
          <circle cx="7.8" cy="5.6" r="0.7" />
          <circle cx="9.6" cy="3.8" r="0.7" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 16" aria-hidden="true" className={baseClass}>
      <rect width="24" height="5.34" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
      <rect y="10.66" width="24" height="5.34" fill="#138808" />
      <circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" strokeWidth="0.6" />
      <circle cx="12" cy="8" r="0.4" fill="#000080" />
    </svg>
  );
}
