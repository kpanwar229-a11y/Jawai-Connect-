import { useEffect, useRef, useState } from 'react';
import { Menu, Search, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { PWAInstallButton } from '../PWAInstallButton';
import { HeaderSafariGypsy } from './HeaderSafariGypsy';
import { TopicIcon } from '../TopicIcon';
import { CountryFlag, type CountryFlagCode } from '../CountryFlag';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

export function Header({ currentPath, onNavigate, onOpenSearch }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const { t } = useLanguage();
  const { isAdmin } = useAuth();

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pct})`;
      }
      setScrolled(y > 24);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [currentPath]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Safari', path: '/guide/leopard-safari-guide' },
    { label: 'Stays', path: '/guide/jawai-hotels-resorts-stay' },
    { label: 'Plan Trip', path: '/explore' },
    { label: 'Articles', path: '/articles' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    if (path.startsWith('/guide/')) return currentPath === path;
    if (path.startsWith('/articles')) return currentPath.startsWith('/articles');
    if (path === '/explore') return currentPath === '/explore';
    if (path === '/list-property') return currentPath === '/list-property';
    if (path === '/day-trips') return currentPath === '/day-trips';
    if (path === '/essentials') return currentPath === '/essentials';
    if (path === '/reviews') return currentPath === '/reviews';
    if (path === '/dam-status') return currentPath === '/dam-status';
    if (path === '/trip-pass') return currentPath === '/trip-pass';
    if (path === '/rabari-heritage') return currentPath === '/rabari-heritage';
    if (path === '/sightings') return currentPath === '/sightings';
    if (path === '/drivers') return currentPath === '/drivers';
    return currentPath === path;
  };

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[#F7F4EE]/98 border-b border-[#DDD6C9]/90 transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_6px_24px_-16px_rgba(26,29,27,0.22)]' : ''
      }`}
    >
      {/* 2px top reading progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent overflow-hidden"
      >
        <div
          ref={progressBarRef}
          className="jc-reading-bar h-full w-full bg-[#1C3B2E]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-4">
        {/* Zone 1: Brand emblem + wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
        >
          <img
            src="/logo-64.png"
            alt=""
            width={30}
            height={30}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#1C3B2E]/20 group-hover:border-[#1C3B2E]/60 transition-colors shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[17px] sm:text-xl font-semibold tracking-tight text-[#1C3B2E] group-hover:text-[#274E3E] transition-colors">
              JAWAI CONNECT
            </span>
            <span className="mt-0.5 text-[9px] sm:text-[10px] font-medium tracking-[0.04em] text-[#4C524E]">
              Wild Leopards · Camps · Guides
            </span>
          </span>
        </a>

        {/* Running 4x4 Safari Gypsy track (ahead of JAWAI CONNECT, left of nav/search) */}
        <HeaderSafariGypsy />

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3 xl:gap-5 text-[13px] xl:text-sm font-medium text-[#4C524E]"
        >
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleLinkClick(e, link.path)}
                aria-current={active ? 'page' : undefined}
                className={`jc-nav-link whitespace-nowrap shrink-0 py-1 ${
                  active
                    ? 'text-[#1C3B2E]'
                    : 'hover:text-[#1C3B2E]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick Search (⌘K), Explore Map CTA (desktop), owner-only Admin & Menu Toggle (mobile) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search guides, countries, and tools (Command+K)"
            className="jc-btn-hover inline-flex items-center justify-center gap-1.5 h-10 px-2.5 xl:px-3 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#4C524E] hover:text-[#1C3B2E] hover:border-[#1C3B2E]/60 hover:bg-[#E8EFEA]/60 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Search</span>
            <kbd className="hidden xl:inline font-mono text-[10px] text-[#4C524E] bg-[#EFEAE0] px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className={`jc-btn-hover hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                currentPath === '/admin'
                  ? 'border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E]'
                  : 'border-[#1C3B2E]/35 bg-[#FDFCF9] text-[#1C3B2E] hover:bg-[#E8EFEA]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/map')}
            className="jc-btn-hover hidden lg:inline-flex items-center justify-center px-3.5 xl:px-4 h-10 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.exploreMap}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] hover:border-[#1C3B2E] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#DDD6C9] bg-[#FDFCF9] px-4 py-4 space-y-1"
        >
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleLinkClick(e, link.path)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E8EFEA] text-[#1C3B2E]'
                    : 'text-[#1A1D1B] hover:bg-[#F7F4EE]'
                }`}
              >
                <TopicIcon
                  topic={link.path === '/' ? 'about-jawai' : `${link.label} ${link.path}`}
                  className={`w-4 h-4 shrink-0 ${active ? 'text-[#1C3B2E]' : 'text-[#C8A25A]'}`}
                />
                <span>{link.label}</span>
              </a>
            );
          })}
          <details className="group pt-2 mt-2 border-t border-[#EFEAE0]">
            <summary className="px-3.5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider text-[#1C3B2E] flex items-center justify-between cursor-pointer list-none hover:bg-[#F7F4EE]">
              <span>More Guides &amp; Country Editions</span>
              <span className="text-sm font-normal transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="pt-2 space-y-1">
              <div className="grid grid-cols-2 gap-1.5 px-2 pb-2">
                {([
                  { label: 'From USA ($)', path: '/from-usa', flag: 'us' },
                  { label: 'From UK (£)', path: '/from-uk', flag: 'gb' },
                  { label: 'From Canada (C$)', path: '/from-canada', flag: 'ca' },
                  { label: 'From Australia (A$)', path: '/from-australia', flag: 'au' },
                ] as { label: string; path: string; flag: CountryFlagCode }[]).map((edition) => {
                  const active = currentPath === edition.path;
                  return (
                    <a
                      key={edition.path}
                      href={edition.path}
                      onClick={(e) => handleLinkClick(e, edition.path)}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-center transition-colors ${
                        active
                          ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                          : 'bg-[#F7F4EE] text-[#1C3B2E] border border-[#DDD6C9] hover:border-[#1C3B2E] hover:bg-[#E8EFEA]'
                      }`}
                    >
                      <CountryFlag code={edition.flag} className="w-4 h-3" />
                      <span>{edition.label}</span>
                    </a>
                  );
                })}
              </div>
              {[
                { label: t.footer.damStatus, path: '/dam-status' },
                { label: t.footer.sightings, path: '/sightings' },
                { label: t.footer.localDrivers, path: '/drivers' },
                { label: t.footer.tripPass, path: '/trip-pass' },
                { label: t.footer.rabariHeritage, path: '/rabari-heritage' },
                { label: t.footer.dayTrips, path: '/day-trips' },
                { label: t.footer.essentials, path: '/essentials' },
                { label: t.footer.reviews, path: '/reviews' },
              ].map((extra) => {
                const active = isActive(extra.path);
                return (
                  <a
                    key={extra.path}
                    href={extra.path}
                    onClick={(e) => handleLinkClick(e, extra.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#E8EFEA] text-[#1C3B2E]'
                        : 'text-[#4C524E] hover:bg-[#F7F4EE] hover:text-[#1A1D1B]'
                    }`}
                  >
                    <TopicIcon
                      topic={`${extra.label} ${extra.path}`}
                      className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#1C3B2E]' : 'text-[#C8A25A]'}`}
                    />
                    <span>{extra.label}</span>
                  </a>
                );
              })}
            </div>
          </details>
          <div className="pt-2 space-y-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigate('/admin');
                }}
                className="w-full h-11 rounded-lg border border-[#1C3B2E] bg-[#E8EFEA] text-[#1C3B2E] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Admin Panel</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('/map');
              }}
              className="w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
            >
              {t.nav.openLiveMap}
            </button>
            <PWAInstallButton
              variant="drawer"
              onAfterAction={() => setMobileOpen(false)}
            />
          </div>
        </nav>
      )}
    </header>
  );
}
