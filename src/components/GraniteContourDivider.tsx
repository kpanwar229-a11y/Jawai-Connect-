import { useEffect, useRef, useState } from 'react';

interface GraniteContourDividerProps {
  label?: string;
}

export function GraniteContourDivider({ label }: GraniteContourDividerProps) {
  const [drawn, setDrawn] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDrawn(true);
      return undefined;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setDrawn(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative w-full overflow-hidden py-3 select-none"
    >
      {/* Subtle drifting morning mist sheen */}
      <div className="jc-mist-drift pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-10 bg-gradient-to-r from-transparent via-[#E8EFEA]/80 to-transparent opacity-70 blur-md" />

      <svg
        viewBox="0 0 1440 72"
        fill="none"
        preserveAspectRatio="none"
        className="relative z-10 w-full h-11 sm:h-14"
      >
        {/* Distant granite dome ridge */}
        <path
          d="M0 58 C120 56, 175 40, 260 40 C340 40, 385 52, 470 50 C555 48, 610 18, 720 18 C830 18, 890 48, 975 46 C1065 44, 1110 28, 1200 30 C1285 32, 1345 52, 1440 50"
          stroke="#1C3B2E"
          strokeOpacity="0.22"
          strokeWidth="1.25"
          strokeLinecap="round"
          className={`jc-draw-path ${drawn ? 'is-drawn' : ''}`}
          style={{ '--jc-path-len': 1600 } as React.CSSProperties}
        />
        {/* Foreground undulating boulder contour */}
        <path
          d="M0 64 C90 62, 195 54, 310 56 C415 58, 495 36, 585 36 C675 36, 735 58, 845 55 C945 52, 1020 38, 1115 41 C1210 44, 1320 60, 1440 58"
          stroke="#B8843B"
          strokeOpacity="0.32"
          strokeWidth="1"
          strokeLinecap="round"
          className={`jc-draw-path ${drawn ? 'is-drawn' : ''}`}
          style={
            {
              '--jc-path-len': 1600,
              transitionDelay: '180ms',
            } as React.CSSProperties
          }
        />
      </svg>

      {label && (
        <p className="relative z-10 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-[#4C524E]/80 -mt-1">
          {label}
        </p>
      )}
    </div>
  );
}
