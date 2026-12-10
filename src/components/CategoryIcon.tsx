import {
  BedDouble,
  Binoculars,
  Compass,
  Mountain,
  Tent,
  Trees,
  Utensils,
} from 'lucide-react';
import type { PlaceCategory } from '../types/osm';

interface CategoryIconProps {
  category: PlaceCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'hotels':
      return <BedDouble className={className} aria-hidden="true" />;
    case 'resorts':
      return <Trees className={className} aria-hidden="true" />;
    case 'safari':
      return <Binoculars className={className} aria-hidden="true" />;
    case 'camping':
      return <Tent className={className} aria-hidden="true" />;
    case 'restaurants':
      return <Utensils className={className} aria-hidden="true" />;
    case 'tourist_places':
      return <Mountain className={className} aria-hidden="true" />;
    default:
      return <Compass className={className} aria-hidden="true" />;
  }
}

/**
 * Neutral architectural icon tile used instead of business/hotel photographs.
 * Zero scraped or random photos.
 */
export function NeutralPlaceTile({
  category,
  size = 'md',
}: {
  category: Exclude<PlaceCategory, 'all'>;
  size?: 'sm' | 'md';
}) {
  const dimensions = size === 'sm' ? 'w-10 h-10 rounded-lg' : 'w-12 h-12 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      className={`${dimensions} shrink-0 bg-[#EFEAE0] border border-[#DDD6C9] text-[#1C3B2E] flex items-center justify-center relative overflow-hidden`}
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 48 48"
        fill="none"
      >
        <path
          d="M-4 36 C8 26, 20 34, 32 22 C40 14, 46 18, 52 12"
          stroke="#1C3B2E"
          strokeWidth="1"
        />
        <path
          d="M-4 44 C10 34, 24 40, 38 28 C44 22, 48 24, 52 20"
          stroke="#1C3B2E"
          strokeWidth="1"
        />
      </svg>
      <CategoryIcon category={category} className={`${iconSize} relative z-10`} />
    </div>
  );
}
