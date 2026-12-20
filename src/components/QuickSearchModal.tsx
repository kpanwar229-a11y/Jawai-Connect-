import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Globe, MapPin, Search, X } from 'lucide-react';
import { GUIDE_INDEX } from '../data/guideIndex';
import { COUNTRY_GUIDES } from '../data/countryGuides';
import { getPublishedArticleSummaries } from '../data/articleIndex';

interface QuickSearchItem {
  id: string;
  title: string;
  subtitle: string;
  group: 'Country Editions' | 'Planning Tools' | 'Travel Guides' | 'Articles';
  path: string;
}

const TOOL_ITEMS: QuickSearchItem[] = [
  {
    id: 'tool-map',
    title: 'Interactive Live Jawai Map',
    subtitle: 'Hotels, resorts, camps, viewpoints & railway stations',
    group: 'Planning Tools',
    path: '/map',
  },
  {
    id: 'tool-explore',
    title: 'Trip Planner & Multi-Currency Budget',
    subtitle: 'USD, GBP, CAD, AUD estimates, weather & flight routes',
    group: 'Planning Tools',
    path: '/explore',
  },
  {
    id: 'tool-dam',
    title: 'Jawai Dam Level & Safari Clock',
    subtitle: '61.25 ft reservoir gauge, 13 gates & golden-hour clock',
    group: 'Planning Tools',
    path: '/dam-status',
  },
  {
    id: 'tool-pass',
    title: 'Zone Comparator & Safari Trip Pass',
    subtitle: 'Compare Bera, Perwa, Sena, Bisalpur & Sumerpur',
    group: 'Planning Tools',
    path: '/trip-pass',
  },
  {
    id: 'tool-daytrips',
    title: 'Ranakpur, Kumbhalgarh & Day-Trips',
    subtitle: '1-day heritage circuits & private transfer links',
    group: 'Planning Tools',
    path: '/day-trips',
  },
  {
    id: 'tool-essentials',
    title: 'Travel Essentials & India eSIM',
    subtitle: 'Packing checklist, ATMs, camera settings & Airalo eSIM',
    group: 'Planning Tools',
    path: '/essentials',
  },
  {
    id: 'tool-rabari',
    title: 'Rabari Heritage & Marwari Audio',
    subtitle: 'Leopard coexistence story & tap-to-listen voice guide',
    group: 'Planning Tools',
    path: '/rabari-heritage',
  },
  {
    id: 'tool-sightings',
    title: 'Zone-Wise Wildlife Sightings',
    subtitle: 'Ethical hill-zone observations (no exact den GPS)',
    group: 'Planning Tools',
    path: '/sightings',
  },
  {
    id: 'tool-drivers',
    title: 'Local 4×4 Gypsy Drivers (0% Fee)',
    subtitle: 'Direct Call & WhatsApp with verified local drivers',
    group: 'Planning Tools',
    path: '/drivers',
  },
  {
    id: 'tool-gallery',
    title: 'Jawai Photo Gallery',
    subtitle: '24 original landscape, leopard & bird photographs',
    group: 'Planning Tools',
    path: '/gallery',
  },
  {
    id: 'tool-reviews',
    title: 'Traveler Reviews & Stories',
    subtitle: 'Verified safari reflections & visitor photographs',
    group: 'Planning Tools',
    path: '/reviews',
  },
];

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function QuickSearchModal({ isOpen, onClose, onNavigate }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allItems = useMemo<QuickSearchItem[]>(() => {
    const countries: QuickSearchItem[] = COUNTRY_GUIDES.map((c) => ({
      id: `country-${c.slug}`,
      title: `${c.shortLabel} — ${c.countryName} Edition`,
      subtitle: `${c.currencyCode} (${c.currencySymbol}) budget, flights & e-Visa`,
      group: 'Country Editions',
      path: `/${c.slug}`,
    }));

    const guides: QuickSearchItem[] = GUIDE_INDEX.map((g) => ({
      id: `guide-${g.slug}`,
      title: g.title,
      subtitle: `${g.eyebrow} · ${g.readingTime}`,
      group: 'Travel Guides',
      path: `/guide/${g.slug}`,
    }));

    const articles: QuickSearchItem[] = getPublishedArticleSummaries()
      .slice(0, 12)
      .map((a) => ({
        id: `art-${a.slug}`,
        title: a.title,
        subtitle: `${a.topic} · ${a.readingTime}`,
        group: 'Articles',
        path: `/articles/${a.slug}`,
      }));

    return [...countries, ...TOOL_ITEMS, ...guides, ...articles];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 10);
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [allItems, query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        onNavigate(filtered[activeIndex].path);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, onClose, onNavigate]);

  if (!isOpen) return null;

  const groupIcon = (group: QuickSearchItem['group']) => {
    if (group === 'Country Editions') return <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (group === 'Planning Tools') return <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />;
    return <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A1D1B]/55 backdrop-blur-[2px] px-4 pt-[10vh] sm:pt-[12vh] pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search JAWAI CONNECT"
      onClick={onClose}
    >
      <div
        className="jc-modal-enter w-full max-w-2xl rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-[#EFEAE0]">
          <Search className="w-4 h-4 text-[#1C3B2E] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, USA/UK/AU editions, budget, map, safari, temples…"
            className="flex-1 bg-transparent text-sm sm:text-base text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#4C524E] hover:bg-[#EFEAE0] hover:text-[#1A1D1B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-2 sm:p-2.5 flex-1">
          {filtered.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#1A1D1B]">No matching pages found</p>
              <p className="text-xs text-[#4C524E]">
                Try searching &ldquo;safari&rdquo;, &ldquo;USA&rdquo;, &ldquo;budget&rdquo;, &ldquo;Ranakpur&rdquo;, or &ldquo;eSIM&rdquo;.
              </p>
            </div>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onNavigate(item.path);
                        onClose();
                      }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#E8EFEA] text-[#1C3B2E]'
                          : 'text-[#1A1D1B] hover:bg-[#F7F4EE]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`mt-0.5 ${
                            isSelected ? 'text-[#1C3B2E]' : 'text-[#4C524E]'
                          }`}
                        >
                          {groupIcon(item.group)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          <p className="text-xs text-[#4C524E] truncate mt-0.5">
                            {item.group} · {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                          isSelected ? 'translate-x-0.5 text-[#1C3B2E]' : 'text-[#4C524E]/50'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="px-4 sm:px-5 py-2.5 border-t border-[#EFEAE0] bg-[#F7F4EE]/70 flex items-center justify-between text-[11px] text-[#4C524E]">
          <span>Use ↑ ↓ arrows and Enter to jump · Esc to close</span>
          <span className="font-mono">⌘K</span>
        </div>
      </div>
    </div>
  );
}
