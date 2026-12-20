import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, Plane } from 'lucide-react';

interface SafariRouteMapAnimationProps {
  onNavigate: (path: string) => void;
}

const ROUTE_STOPS = [
  {
    id: 'udr',
    code: 'UDR',
    name: 'Udaipur',
    meta: 'Airport · City of Lakes',
    distance: 'Start · 0 km',
    x: 100,
    y: 122,
    delayMs: 120,
    isHero: false,
  },
  {
    id: 'ranakpur',
    code: 'RNK',
    name: 'Ranakpur Temple',
    meta: '15th-century marble stop',
    distance: '92 km · 2 hrs',
    x: 345,
    y: 84,
    delayMs: 420,
    isHero: false,
  },
  {
    id: 'jawai',
    code: 'JWB',
    name: 'Jawai Leopard Hills',
    meta: 'Bera · Dam · 4×4 Safari',
    distance: '145 km · 3 hrs',
    x: 615,
    y: 118,
    delayMs: 740,
    isHero: true,
  },
  {
    id: 'jdh',
    code: 'JDH',
    name: 'Jodhpur',
    meta: 'Airport · Blue City Fort',
    distance: '+165 km · 3 hrs',
    x: 900,
    y: 78,
    delayMs: 1060,
    isHero: false,
  },
] as const;

export function SafariRouteMapAnimation({ onNavigate }: SafariRouteMapAnimationProps) {
  const [drawn, setDrawn] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDrawn(true);
      return undefined;
    }

    const node = sectionRef.current;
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
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="safari-route-heading"
      className="bg-[#FDFCF9] border-b border-[#DDD6C9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
              <Plane className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>The Classic Rajasthan Wildlife Corridor</span>
            </p>
            <h2
              id="safari-route-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]"
            >
              Right between Udaipur &amp; Jodhpur — no extra flights needed
            </h2>
            <p className="text-sm text-[#4C524E] leading-relaxed">
              International travelers effortlessly turn the scenic highway drive between Rajasthan’s
              two most iconic cities into a 2- or 3-night leopard safari stopover via Ranakpur’s
              marble Jain temples.
            </p>
          </div>

          <a
            href="/guide/udaipur-to-jawai-jodhpur-circuit"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guide/udaipur-to-jawai-jodhpur-circuit');
            }}
            className="group jc-btn-hover inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap self-start lg:self-auto"
          >
            <span>Explore Route Itinerary</span>
            <ArrowRight className="jc-arrow w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* Desktop / Tablet Animated SVG Corridor Map */}
        <div className="hidden md:block relative rounded-2xl border border-[#DDD6C9] bg-[#F7F4EE] px-6 py-7 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#DDD6C9_1px,transparent_1px)] [background-size:24px_24px] opacity-45"
          />

          <svg
            viewBox="0 0 1000 205"
            className="relative z-10 w-full h-auto"
            role="img"
            aria-label="Scenic road route connecting Udaipur airport, Ranakpur Temple, Jawai Leopard Hills, and Jodhpur airport"
          >
            {/* Faint granite hills backdrop contour */}
            <path
              d="M0 168 Q 180 140, 360 155 T 640 132 T 860 152 T 1000 144"
              fill="none"
              stroke="#1C3B2E"
              strokeOpacity="0.12"
              strokeWidth="1.2"
            />

            {/* Dotted guide track underneath */}
            <path
              d="M100 122 C 195 112, 260 90, 345 84 C 445 78, 520 116, 615 118 C 725 120, 795 92, 900 78"
              fill="none"
              stroke="#DDD6C9"
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />

            {/* Scroll-drawn golden-amber safari route */}
            <path
              d="M100 122 C 195 112, 260 90, 345 84 C 445 78, 520 116, 615 118 C 725 120, 795 92, 900 78"
              fill="none"
              stroke="#B8843B"
              strokeWidth="3"
              strokeLinecap="round"
              className={`jc-draw-path ${drawn ? 'is-drawn' : ''}`}
              style={{ '--jc-path-len': 920 } as React.CSSProperties}
            />

            {/* Route segment travel time tags */}
            <text
              x="222"
              y="88"
              textAnchor="middle"
              className="fill-[#4C524E] font-mono text-[10px]"
            >
              ~2 hrs · 92 km
            </text>
            <text
              x="485"
              y="84"
              textAnchor="middle"
              className="fill-[#4C524E] font-mono text-[10px]"
            >
              ~1 hr · 45 km
            </text>
            <text
              x="760"
              y="82"
              textAnchor="middle"
              className="fill-[#4C524E] font-mono text-[10px]"
            >
              ~3 hrs · 165 km
            </text>

            {/* Nodes */}
            {ROUTE_STOPS.map((stop) => (
              <g
                key={stop.id}
                className={`jc-route-stop ${drawn ? 'is-drawn' : ''}`}
                style={{ transitionDelay: `${stop.delayMs}ms` }}
              >
                {stop.isHero && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="16"
                    fill="#1C3B2E"
                    fillOpacity="0.24"
                    className="jc-beacon-ring"
                  />
                )}
                <circle
                  cx={stop.x}
                  cy={stop.y}
                  r={stop.isHero ? 10 : 7}
                  fill={stop.isHero ? '#1C3B2E' : '#FDFCF9'}
                  stroke={stop.isHero ? '#FDFCF9' : '#1C3B2E'}
                  strokeWidth={stop.isHero ? 3 : 2.2}
                />
                <text
                  x={stop.x}
                  y={stop.y - (stop.isHero ? 22 : 17)}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-semibold fill-[#B8843B]"
                >
                  {stop.code}
                </text>
                <text
                  x={stop.x}
                  y={stop.y + 30}
                  textAnchor="middle"
                  className={`font-serif text-[14px] font-medium ${
                    stop.isHero ? 'fill-[#1C3B2E]' : 'fill-[#1A1D1B]'
                  }`}
                >
                  {stop.name}
                </text>
                <text
                  x={stop.x}
                  y={stop.y + 47}
                  textAnchor="middle"
                  className="text-[11px] fill-[#4C524E]"
                >
                  {stop.meta}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Mobile Vertical Timeline Corridor */}
        <ol className="md:hidden relative space-y-5 pl-7 border-l-2 border-[#B8843B]/60 ml-2">
          {ROUTE_STOPS.map((stop) => (
            <li
              key={stop.id}
              className={`jc-route-stop relative ${drawn ? 'is-drawn' : ''}`}
              style={{ transitionDelay: `${stop.delayMs}ms` }}
            >
              <span
                aria-hidden="true"
                className={`absolute -left-[35px] top-1 w-3.5 h-3.5 rounded-full border-2 ${
                  stop.isHero
                    ? 'bg-[#1C3B2E] border-[#FDFCF9] ring-4 ring-[#1C3B2E]/20'
                    : 'bg-[#FDFCF9] border-[#1C3B2E]'
                }`}
              />
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={`font-serif text-base font-medium ${
                    stop.isHero ? 'text-[#1C3B2E]' : 'text-[#1A1D1B]'
                  }`}
                >
                  {stop.name}{' '}
                  <span className="font-mono text-[10px] text-[#B8843B]">({stop.code})</span>
                </p>
                <span className="font-mono text-[11px] text-[#4C524E] tabular-nums">
                  {stop.distance}
                </span>
              </div>
              <p className="text-xs text-[#4C524E] mt-0.5">{stop.meta}</p>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#4C524E]">
          <p className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#1C3B2E] shrink-0" aria-hidden="true" />
            <span>Direct rail connections also stop at Jawai Bandh (JWB) and Falna Junction (FA).</span>
          </p>
          <a
            href="/guide/how-to-reach"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/guide/how-to-reach');
            }}
            className="font-medium text-[#1C3B2E] hover:underline"
          >
            View full flight, train &amp; transfer guide →
          </a>
        </div>
      </div>
    </section>
  );
}
