export function LazyWalkingLeopard() {
  return (
    <span
      aria-hidden="true"
      className="jc-leo-track pointer-events-none relative inline-flex flex-1 min-w-[74px] max-w-[168px] h-8 items-end overflow-hidden mb-0.5"
    >
      {/* Subtle granite ridge line */}
      <span className="absolute inset-x-0 bottom-[2px] h-[1px] bg-gradient-to-r from-transparent via-[#CBBFA8] to-transparent" />

      {/* Slow prowling leopard */}
      <span className="jc-leo-walk absolute bottom-[2px] left-0 will-change-transform flex items-end">
        <svg
          width="58"
          height="28"
          viewBox="0 0 58 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 overflow-visible"
        >
          {/* Long curling tail (sways lazily) */}
          <path
            d="M15.5 14.5C11 13.8 7.5 10.5 5 6.8C4 5.3 2.5 5.6 2 6.8"
            stroke="#C89B4B"
            strokeWidth="2.3"
            strokeLinecap="round"
            className="jc-leo-tail"
          />
          <circle cx="2.5" cy="6.5" r="1.2" fill="#2A2117" className="jc-leo-tail" />

          {/* Back pair of legs (slightly darker for depth) */}
          <g className="jc-leo-leg-b">
            <path
              d="M19.5 16.5L17.8 25.2H20.4"
              stroke="#9D7635"
              strokeWidth="2.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="jc-leo-leg-a">
            <path
              d="M36.8 16.2L35.4 25.2H38"
              stroke="#9D7635"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Main low-slung feline body + head */}
          <g className="jc-leo-body">
            {/* Torso */}
            <path
              d="M15.5 14.5C16.2 11.4 19.6 10 23.8 10.6C28.4 11.2 33.4 10.6 38.2 10.4C41.5 10.3 44.2 11.3 45.8 12.6L46.8 15.8C43.5 17.5 39.2 17.6 34.8 17C29.8 16.3 25.5 17.3 20.6 17.2C17.4 17.2 15.2 16 15.5 14.5Z"
              fill="#C89B4B"
            />
            {/* Creamy underbelly highlight */}
            <path
              d="M21.5 16.8C26.2 17.3 31 16.4 35.8 16.9C38.6 17.2 41 17.2 43 16.7"
              stroke="#EAD7AE"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* Neck & low prowling head */}
            <path
              d="M42.8 11.5C44.5 9.8 46.8 8.8 49.4 9.1C51.6 9.4 53.5 10.6 54.4 11.9C54.9 12.6 54.6 13.7 53.8 14.1L51.3 14.8C49.5 15.2 47.4 15.2 45.6 14.5L42.8 11.5Z"
              fill="#C89B4B"
            />
            {/* Rounded small leopard ear */}
            <circle cx="48.2" cy="8.9" r="1.4" fill="#B68739" />
            <circle cx="48.2" cy="9" r="0.65" fill="#2A2117" />
            {/* Dark nose & subtle alert eye */}
            <circle cx="54" cy="12.6" r="0.8" fill="#1A1D1B" />
            <circle cx="51" cy="11.3" r="0.65" fill="#1A1D1B" />
            {/* Muzzle light tone */}
            <path d="M51.8 13.3C52.6 13.6 53.3 13.7 53.9 13.5" stroke="#F0DFBC" strokeWidth="0.9" strokeLinecap="round" />

            {/* Iconic rosette / spot markings */}
            <circle cx="21" cy="12.8" r="1.05" fill="#2A2117" opacity="0.85" />
            <circle cx="24.5" cy="14.2" r="1.15" fill="#2A2117" opacity="0.82" />
            <circle cx="27.8" cy="12.4" r="1.0" fill="#2A2117" opacity="0.85" />
            <circle cx="31.2" cy="14.4" r="1.1" fill="#2A2117" opacity="0.8" />
            <circle cx="34.8" cy="12.2" r="1.05" fill="#2A2117" opacity="0.85" />
            <circle cx="38.5" cy="13.8" r="1.05" fill="#2A2117" opacity="0.82" />
            <circle cx="41.8" cy="12.4" r="0.85" fill="#2A2117" opacity="0.78" />
            <circle cx="46.2" cy="12.2" r="0.6" fill="#2A2117" opacity="0.7" />
            <circle cx="18.2" cy="14.6" r="0.8" fill="#2A2117" opacity="0.75" />
          </g>

          {/* Front pair of legs */}
          <g className="jc-leo-leg-a">
            <path
              d="M22.2 16.4L22.6 25.3H25.3"
              stroke="#C89B4B"
              strokeWidth="2.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="22.8" cy="20.6" r="0.7" fill="#2A2117" opacity="0.75" />
          </g>
          <g className="jc-leo-leg-b">
            <path
              d="M40.4 16.2L41.4 25.3H44"
              stroke="#C89B4B"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="41.2" cy="20.4" r="0.7" fill="#2A2117" opacity="0.75" />
          </g>
        </svg>
      </span>
    </span>
  );
}
