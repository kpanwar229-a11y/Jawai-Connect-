import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FileText,
  Globe,
  Info,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { GUIDE_INDEX } from '../data/guideIndex';
import { COUNTRY_GUIDES } from '../data/countryGuides';
import { CountryFlag, resolveCountryFlagCode } from './CountryFlag';
import { LATEST_ARTICLE_SUMMARIES } from '../data/articleIndex';
import { JAWAI_VILLAGES } from '../data/villages';
import { EXPLORE_CATEGORIES } from '../data/categories';
import { useGeoRegion } from '../context/GeoRegionContext';

type QuickSearchGroup =
  | 'Travel Guides'
  | 'Planning Tools'
  | 'Country Editions'
  | 'Articles'
  | 'Places & Villages'
  | 'Info & Owners';

interface QuickSearchItem {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  group: QuickSearchGroup;
  path: string;
}

const FILTER_TABS: Array<{ id: 'All' | QuickSearchGroup; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Travel Guides', label: 'Guides' },
  { id: 'Planning Tools', label: 'Tools' },
  { id: 'Country Editions', label: 'Countries' },
  { id: 'Articles', label: 'Articles' },
  { id: 'Places & Villages', label: 'Places' },
  { id: 'Info & Owners', label: 'Info' },
];

const TOOL_ITEMS: QuickSearchItem[] = [
  {
    id: 'tool-map',
    title: 'Interactive Live Jawai Map',
    subtitle: 'Hotels, resorts, camps, viewpoints & railway stations',
    keywords: 'map live osm locations pins coordinates gps',
    group: 'Planning Tools',
    path: '/map',
  },
  {
    id: 'tool-itinerary',
    title: 'Custom Trip Itinerary Builder (PDF)',
    subtitle: 'Downloadable day-by-day plan for USA, UK, CA, AU & EU',
    keywords: 'itinerary pdf plan schedule day by day custom download print',
    group: 'Planning Tools',
    path: '/explore?tab=itinerary',
  },
  {
    id: 'tool-planner',
    title: 'Jawai Trip Planner',
    subtitle: '1–4 day safari pace, packing notes & WhatsApp share',
    keywords: 'trip planner 1 day 2 day 3 day 4 day weekend schedule',
    group: 'Planning Tools',
    path: '/explore?tab=planner',
  },
  {
    id: 'tool-budget',
    title: 'Trip Budget Estimator (USD / GBP / CAD / AUD)',
    subtitle: 'Estimate luxury camp, boutique stay, 4×4 jeep & transfer costs',
    keywords: 'budget cost price money usd gbp cad aud eur expense safari camp',
    group: 'Planning Tools',
    path: '/explore?tab=budget',
  },
  {
    id: 'tool-coach',
    title: 'Camera Settings Coach & Packing List',
    subtitle: 'Dawn/sunset ISO, shutter speed & seasonal checklist',
    keywords: 'camera photo photography iso shutter aperture lens packing list clothes',
    group: 'Planning Tools',
    path: '/explore?tab=coach',
  },
  {
    id: 'tool-photo-id',
    title: 'AI Wildlife Photo Identifier',
    subtitle: 'Upload a safari photo to identify Jawai species',
    keywords: 'ai photo identifier species leopard bird crocodile upload identify',
    group: 'Planning Tools',
    path: '/explore?tab=photo-id',
  },
  {
    id: 'tool-calendar',
    title: '12-Month Best Safari Calendar',
    subtitle: 'Month-by-month leopard sightings, flamingos & temperatures',
    keywords: 'calendar best months season weather winter summer monsoon october november december january february march',
    group: 'Planning Tools',
    path: '/explore?tab=calendar',
  },
  {
    id: 'tool-trains',
    title: 'Airports, Flights & Trains Finder',
    subtitle: 'Udaipur (UDR), Jodhpur (JDH), Falna (FA) & Jawai Bandh (JWB)',
    keywords: 'flights airport train railway station udr jdh falna mori bera del bom amd',
    group: 'Planning Tools',
    path: '/explore?tab=trains',
  },
  {
    id: 'tool-weather',
    title: 'Live Jawai Weather (°F & °C)',
    subtitle: 'Current conditions, sunrise golden hour & 7-day forecast',
    keywords: 'weather temperature forecast climate rain heat cold fahrenheit celsius',
    group: 'Planning Tools',
    path: '/explore?tab=weather',
  },
  {
    id: 'tool-wildlife',
    title: 'Wildlife Spotter Checklist',
    subtitle: '12 Jawai mammals, reptiles & migratory winter birds',
    keywords: 'wildlife animals birds leopard crocodile flamingo hyena wolf checklist spotter',
    group: 'Planning Tools',
    path: '/explore?tab=wildlife',
  },
  {
    id: 'tool-routes',
    title: 'Road-Trip Routes & Transfer Times',
    subtitle: 'Udaipur, Jodhpur, Ranakpur, Jaipur, Delhi & Mumbai drives',
    keywords: 'routes driving road trip taxi car transfer distance km miles hours',
    group: 'Planning Tools',
    path: '/explore?tab=routes',
  },
  {
    id: 'tool-quiz',
    title: 'Jawai Quiz & Stay Style Matcher',
    subtitle: '10-question wildlife quiz & quick trip matcher',
    keywords: 'quiz test game matcher style recommendation',
    group: 'Planning Tools',
    path: '/explore?tab=quiz',
  },
  {
    id: 'tool-dam',
    title: 'Jawai Dam Water Level & Safari Clock',
    subtitle: '61.25 ft reservoir gauge, 13 gates & golden-hour clock',
    keywords: 'dam water level gauge gates monsoon overflow flood clock sunrise sunset moon',
    group: 'Planning Tools',
    path: '/dam-status',
  },
  {
    id: 'tool-pass',
    title: 'Zone Comparator & Safari Trip Pass',
    subtitle: 'Compare Bera, Perwa, Sena, Bisalpur & Sumerpur side by side',
    keywords: 'trip pass zone compare bera perwa sena bisalpur sumerpur png story',
    group: 'Planning Tools',
    path: '/trip-pass',
  },
  {
    id: 'tool-daytrips',
    title: 'Ranakpur, Kumbhalgarh & Nearby Day-Trips',
    subtitle: 'Temples, forts & 1-day heritage circuits around Jawai',
    keywords: 'day trips temples ranakpur kumbhalgarh devgiri kambeshwar parshuram heritage fort',
    group: 'Planning Tools',
    path: '/day-trips',
  },
  {
    id: 'tool-essentials',
    title: 'Travel Essentials, Safety & India eSIM',
    subtitle: 'ATMs, hospitals, fuel pumps, packing & Airalo eSIM',
    keywords: 'essentials safety atm fuel hospital emergency helpline esim airalo sim card',
    group: 'Planning Tools',
    path: '/essentials',
  },
  {
    id: 'tool-rabari',
    title: 'Rabari Heritage & Marwari Audio Guide',
    subtitle: 'Leopard coexistence story & tap-to-listen voice phrases',
    keywords: 'rabari heritage culture marwari audio language greeting shepherd coexistence',
    group: 'Planning Tools',
    path: '/rabari-heritage',
  },
  {
    id: 'tool-sightings',
    title: 'Zone-Wise Wildlife Sightings',
    subtitle: 'Ethical hill-zone observations (no exact den GPS)',
    keywords: 'sightings leopard crocodile birds recent reports ethical zones',
    group: 'Planning Tools',
    path: '/sightings',
  },
  {
    id: 'tool-drivers',
    title: 'Local 4×4 Gypsy Drivers & Guides',
    subtitle: 'Direct Call & WhatsApp with verified local drivers',
    keywords: 'drivers gypsy 4x4 jeep safari guide phone whatsapp contact bera sena falna',
    group: 'Planning Tools',
    path: '/drivers',
  },
  {
    id: 'tool-gallery',
    title: 'Jawai Photo Gallery',
    subtitle: 'Original landscape, leopard, camp & bird photographs',
    keywords: 'gallery photos images pictures wallpapers scenery',
    group: 'Planning Tools',
    path: '/gallery',
  },
  {
    id: 'tool-reviews',
    title: 'Traveler Reviews & Stories',
    subtitle: 'Verified safari reflections & visitor photographs',
    keywords: 'reviews stories testimonials feedback visitors rating',
    group: 'Planning Tools',
    path: '/reviews',
  },
];

const INFO_ITEMS: QuickSearchItem[] = [
  {
    id: 'info-home',
    title: 'Home — JAWAI CONNECT',
    subtitle: 'Main safari overview, 3-step start guide & stay comparison',
    keywords: 'home main start overview',
    group: 'Info & Owners',
    path: '/',
  },
  {
    id: 'info-list-property',
    title: 'Featured Partner Placement Inquiry',
    subtitle: 'For Jawai hotel owners, camps & local 4x4 safari drivers',
    keywords: 'featured partner inquiry hotel resort camp safari driver gypsy owner placement',
    group: 'Info & Owners',
    path: '/list-property',
  },
  {
    id: 'info-articles',
    title: 'All Jawai Travel Articles',
    subtitle: 'Editorial guides, comparisons & international trip tips',
    keywords: 'articles blog stories news reading',
    group: 'Info & Owners',
    path: '/articles',
  },
  {
    id: 'info-about',
    title: 'About JAWAI CONNECT',
    subtitle: 'Independent local mission, transparency & editorial approach',
    keywords: 'about mission team who we are editorial',
    group: 'Info & Owners',
    path: '/about',
  },
  {
    id: 'info-privacy',
    title: 'Privacy Policy',
    subtitle: 'How inquiries, local storage & analytics are handled',
    keywords: 'privacy policy data cookies security',
    group: 'Info & Owners',
    path: '/privacy',
  },
  {
    id: 'info-disclaimer',
    title: 'Disclaimer & Disclosures',
    subtitle: 'Independent guide notice & partner link transparency',
    keywords: 'disclaimer legal terms affiliate disclosure',
    group: 'Info & Owners',
    path: '/disclaimer',
  },
];

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function QuickSearchModal({ isOpen, onClose, onNavigate }: QuickSearchModalProps) {
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<'All' | QuickSearchGroup>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allItems = useMemo<QuickSearchItem[]>(() => {
    const today = new Date().toISOString().slice(0, 10);

    const guides: QuickSearchItem[] = GUIDE_INDEX.map((g) => ({
      id: `guide-${g.slug}`,
      title: g.title,
      subtitle: `${g.eyebrow} · ${g.readingTime}`,
      keywords: `${g.slug} ${g.eyebrow} ${g.summary} ${g.primaryNote}`,
      group: 'Travel Guides',
      path: `/guide/${g.slug}`,
    }));

    const countries: QuickSearchItem[] = COUNTRY_GUIDES.map((c) => ({
      id: `country-${c.slug}`,
      title: `${c.shortLabel} — ${c.countryName} Edition`,
      subtitle: `${c.currencyCode} (${c.currencySymbol}) budget, flights & e-Visa`,
      keywords: `${c.countryName} ${c.currencyCode} ${c.eyebrow} ${c.heroSummary} visa flights`,
      group: 'Country Editions',
      path: `/${c.slug}`,
    }));

    const articles: QuickSearchItem[] = LATEST_ARTICLE_SUMMARIES.filter(
      (a) => a.publishedAt <= today
    ).map((a) => ({
      id: `art-${a.slug}`,
      title: a.title,
      subtitle: `${a.topic} · ${a.readingTime}`,
      keywords: `${a.slug} ${a.topic} ${a.excerpt}`,
      group: 'Articles',
      path: `/articles/${a.slug}`,
    }));

    const categories: QuickSearchItem[] = EXPLORE_CATEGORIES.map((cat) => ({
      id: `cat-${cat.id}`,
      title: `${cat.label} on Live Map`,
      subtitle: cat.description,
      keywords: `${cat.id} ${cat.shortLabel} ${cat.label} map stays places`,
      group: 'Places & Villages',
      path: `/map?category=${cat.id}`,
    }));

    const villages: QuickSearchItem[] = JAWAI_VILLAGES.map((v) => ({
      id: `village-${v.slug}`,
      title: `${v.name} Stay & Safari Guide (${v.distanceFromDam})`,
      subtitle: v.summary,
      keywords: `${v.name} ${v.slug} ${v.district} village area stay hotel camp guide map`,
      group: 'Places & Villages',
      path: `/stays/${v.slug}`,
    }));

    const visibleInfoItems = canSeeIndiaPartnerOnboarding
      ? INFO_ITEMS
      : INFO_ITEMS.filter((item) => item.path !== '/list-property');

    return [...guides, ...TOOL_ITEMS, ...countries, ...articles, ...categories, ...villages, ...visibleInfoItems];
  }, [canSeeIndiaPartnerOnboarding]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (activeGroup !== 'All' && item.group !== activeGroup) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
      );
    });
  }, [allItems, activeGroup, query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveGroup('All');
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
  }, [query, activeGroup]);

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

  const groupIcon = (group: QuickSearchGroup) => {
    if (group === 'Country Editions') return <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (group === 'Planning Tools') return <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (group === 'Places & Villages') return <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (group === 'Articles') return <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />;
    if (group === 'Info & Owners') return <Info className="w-4 h-4 shrink-0" aria-hidden="true" />;
    return <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A1D1B]/55 backdrop-blur-[2px] px-4 pt-[8vh] sm:pt-[10vh] pb-6"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search JAWAI CONNECT"
      onClick={onClose}
    >
      <div
        className="jc-modal-enter w-full max-w-2xl rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Row */}
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-[#EFEAE0]">
          <Search className="w-4 h-4 text-[#1C3B2E] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any guide, tool, village, country, hotel, or topic…"
            className="flex-1 bg-transparent text-sm sm:text-base text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-medium text-[#4C524E] hover:text-[#1C3B2E] px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#4C524E] hover:bg-[#EFEAE0] hover:text-[#1A1D1B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter search topics"
          className="flex items-center gap-1.5 px-3 sm:px-4 py-2 border-b border-[#EFEAE0] bg-[#F7F4EE]/60 overflow-x-auto"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeGroup === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroup(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                    : 'text-[#4C524E] hover:bg-[#E8EFEA] hover:text-[#1C3B2E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 sm:p-2.5 flex-1">
          {filtered.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#1A1D1B]">No matching topics found</p>
              <p className="text-xs text-[#4C524E]">
                Try searching &ldquo;safari&rdquo;, &ldquo;Bera&rdquo;, &ldquo;USA&rdquo;, &ldquo;budget&rdquo;, &ldquo;Ranakpur&rdquo;, &ldquo;weather&rdquo;, or &ldquo;eSIM&rdquo;.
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
                          <p className="text-sm font-medium truncate inline-flex items-center gap-1.5 max-w-full">
                            {item.group === 'Country Editions' &&
                              resolveCountryFlagCode(item.path.replace('/', '')) && (
                                <CountryFlag
                                  code={resolveCountryFlagCode(item.path.replace('/', ''))!}
                                  className="w-4 h-3"
                                />
                              )}
                            <span className="truncate">{item.title}</span>
                          </p>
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

        {/* Footer Hints */}
        <div className="px-4 sm:px-5 py-2.5 border-t border-[#EFEAE0] bg-[#F7F4EE]/70 flex items-center justify-between gap-3 text-[11px] text-[#4C524E]">
          <span>
            {filtered.length} {filtered.length === 1 ? 'topic' : 'topics'} shown · ↑ ↓ Enter to open · Esc to close
          </span>
          <span className="font-mono shrink-0">⌘K</span>
        </div>
      </div>
    </div>
  );
}
