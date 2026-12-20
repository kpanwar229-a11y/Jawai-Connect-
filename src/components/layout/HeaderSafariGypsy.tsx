export function HeaderSafariGypsy() {
  return (
    <div
      aria-hidden="true"
      className="jc-gypsy-track pointer-events-none hidden min-[350px]:flex items-end flex-1 min-w-[48px] h-11 relative overflow-hidden mx-1 sm:mx-2 lg:mx-4"
    >
      {/* Subtle rocky trail horizon line */}
      <div className="absolute inset-x-0 bottom-[6px] h-[1px] border-b border-dashed border-[#CBBFA8]" />

      {/* Moving 4x4 Safari Gypsy container */}
      <div className="jc-gypsy-drive absolute bottom-[6px] left-0 flex items-end will-change-transform">
        {/* Soft trailing dust puffs */}
        <div className="relative w-5 h-4 -mr-1.5 mb-[1px] shrink-0">
          <span className="jc-gypsy-dust-1 absolute right-0 bottom-0 w-2 h-2 rounded-full bg-[#C7B9A0]/70" />
          <span className="jc-gypsy-dust-2 absolute right-2 bottom-[2px] w-1.5 h-1.5 rounded-full bg-[#D5C9B3]/60" />
        </div>

        {/* Iconic open-top Jawai 4x4 Maruti Gypsy SVG facing right */}
        <svg
          width="54"
          height="28"
          viewBox="0 0 54 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 overflow-visible"
        >
          {/* Headlight beam glow ahead */}
          <polygon
            points="49,14 60,11 60,20 49,17"
            fill="url(#jc-headlight-beam)"
            className="jc-gypsy-beam"
          />

          {/* Chassis & passengers group (subtle off-road bounce) */}
          <g className="jc-gypsy-chassis">
            {/* Rear mounted spare wheel */}
            <rect x="2" y="10.5" width="3.2" height="8" rx="1.4" fill="#1A1D1B" />
            <rect x="2.6" y="12.2" width="1.2" height="4.6" rx="0.6" fill="#4C524E" />

            {/* Open roll-cage frame */}
            <path
              d="M9 12.5V5.5C9 4.7 9.7 4 10.5 4H26.5C27.2 4 27.8 4.4 28 5.1L31.5 12.5"
              stroke="#1C3B2E"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="18.5" y1="4.2" x2="18.5" y2="12.5" stroke="#1C3B2E" strokeWidth="1.2" />

            {/* Safari canvas bimini top accent */}
            <path
              d="M8.5 4.2H27.5"
              stroke="#C8A25A"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Tracker / passenger silhouette in rear */}
            <circle cx="14.5" cy="8.2" r="1.7" fill="#4C524E" />
            <path d="M12.2 12.5C12.3 10.8 13.3 10 14.5 10C15.7 10 16.7 10.8 16.8 12.5H12.2Z" fill="#7D6242" />

            {/* Driver silhouette */}
            <circle cx="24" cy="8.3" r="1.7" fill="#2B302C" />
            <path d="M21.8 12.5C21.9 10.8 22.8 10 24 10C25.2 10 26.1 10.8 26.2 12.5H21.8Z" fill="#3B5B4A" />

            {/* Windshield glass */}
            <path d="M28.2 5.4L31.2 12.2H29.4L27.1 5.9Z" fill="#B8D4C9" opacity="0.7" />

            {/* Main 4x4 boxy body */}
            <path
              d="M5.5 19.5V13.2C5.5 12.5 6 12 6.7 12H35.5C36.1 12 36.7 12.2 37.2 12.5L47.5 12.5C48.5 12.5 49.2 13.3 49.2 14.2V19.5H5.5Z"
              fill="#1C3B2E"
            />

            {/* Classic hood vent & safari gold pinstripe */}
            <line x1="6" y1="15.4" x2="48.5" y2="15.4" stroke="#C8A25A" strokeWidth="1.2" />
            <rect x="44" y="13.2" width="3" height="1" rx="0.5" fill="#274E3E" />

            {/* Front & rear bumpers */}
            <rect x="4" y="18.3" width="3.5" height="2" rx="0.6" fill="#1A1D1B" />
            <rect x="47.2" y="18.2" width="3.3" height="2.2" rx="0.7" fill="#1A1D1B" />

            {/* Bull-bar hint on front */}
            <path d="M49.4 14.5V18.4" stroke="#1A1D1B" strokeWidth="1.2" strokeLinecap="round" />

            {/* Headlight & taillight lenses */}
            <circle cx="48.8" cy="14.5" r="1.2" fill="#FDE68A" />
            <rect x="5.3" y="14" width="1.2" height="2.4" rx="0.4" fill="#DC4C3E" />

            {/* Wheel arch cutouts */}
            <path d="M9.2 19.8A5.4 5.4 0 0 1 20 19.8" fill="#F7F4EE" />
            <path d="M35.2 19.8A5.4 5.4 0 0 1 46 19.8" fill="#F7F4EE" />

            {/* Rear fender accent */}
            <path d="M8.8 19.6A5.8 5.8 0 0 1 20.4 19.6" stroke="#142920" strokeWidth="1.1" fill="none" />
            <path d="M34.8 19.6A5.8 5.8 0 0 1 46.4 19.6" stroke="#142920" strokeWidth="1.1" fill="none" />
          </g>

          {/* Spinning Rear Wheel */}
          <g className="jc-gypsy-wheel">
            <circle cx="14.6" cy="20.4" r="4.6" fill="#1A1D1B" />
            <circle cx="14.6" cy="20.4" r="2.2" fill="#DDD6C9" />
            <line x1="14.6" y1="18.3" x2="14.6" y2="22.5" stroke="#1A1D1B" strokeWidth="0.9" />
            <line x1="12.5" y1="20.4" x2="16.7" y2="20.4" stroke="#1A1D1B" strokeWidth="0.9" />
            <circle cx="14.6" cy="20.4" r="0.8" fill="#1C3B2E" />
          </g>

          {/* Spinning Front Wheel */}
          <g className="jc-gypsy-wheel">
            <circle cx="40.6" cy="20.4" r="4.6" fill="#1A1D1B" />
            <circle cx="40.6" cy="20.4" r="2.2" fill="#DDD6C9" />
            <line x1="40.6" y1="18.3" x2="40.6" y2="22.5" stroke="#1A1D1B" strokeWidth="0.9" />
            <line x1="38.5" y1="20.4" x2="42.7" y2="20.4" stroke="#1A1D1B" strokeWidth="0.9" />
            <circle cx="40.6" cy="20.4" r="0.8" fill="#1C3B2E" />
          </g>

          <defs>
            <linearGradient id="jc-headlight-beam" x1="49" y1="15.5" x2="60" y2="15.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
