import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface LandscapeFigureProps {
  src?: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Resilient display frame for generic regional Jawai landscape imagery only.
 * Never used for hotel or business photographs.
 */
export function LandscapeFigure({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/9]',
  className = '',
  priority = false,
}: LandscapeFigureProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={className}>
      <div
        className={`relative overflow-hidden rounded-xl border border-[#DDD6C9] bg-[#E8EFEA] ${aspectClass}`}
      >
        {src && !hasError ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#E8EFEA] via-[#EFEAE0] to-[#DDD6C9] text-[#1C3B2E]">
            <Mountain className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
            <p className="font-serif text-base font-medium">{alt}</p>
            <p className="text-xs text-[#4C524E] mt-1">Jawai Region, Pali, Rajasthan</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-xs text-[#4C524E] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
