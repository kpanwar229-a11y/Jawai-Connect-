import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { PWAInstallButton } from '../PWAInstallButton';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLanguage();
  const { isAdmin } = useAuth();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Safari', path: '/guide/leopard-safari-guide' },
    { label: 'Luxury Stays', path: '/guide/jawai-hotels-resorts-stay' },
    { label: 'International', path: '/guide/international-travelers-jawai' },
    { label: '3-Day Itinerary', path: '/guide/jawai-3-day-itinerary' },
    { label: 'Plan Trip', path: '/explore' },
    { label: 'Live Map', path: '/map' },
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
    <header className="sticky top-0 z-40 bg-[#F7F4EE]/95 backdrop-blur-xs border-b border-[#DDD6C9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand emblem + wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="group inline-flex items-center gap-2.5 font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1C3B2E] hover:text-[#274E3E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:underline"
        >
          <img
            src="/logo-64.png"
            alt=""
            width={30}
            height={30}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[#1C3B2E]/20 group-hover:border-[#1C3B2E]/60 transition-colors shrink-0"
          />
          <span>JAWAI CONNECT</span>
        </a>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[13px] xl:text-sm font-medium text-[#4C524E]"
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

        {/* Zone 3: Explore Map CTA (desktop), owner-only Admin shortcut & Menu Toggle (mobile) */}
        <div className="flex items-center gap-2.5 shrink-0">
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
            className="jc-btn-hover hidden lg:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.exploreMap}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] text-[#1A1D1B] hover:border-[#1C3B2E] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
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
                className={`block px-3.5 py-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#E8EFEA] text-[#1C3B2E]'
                    : 'text-[#1A1D1B] hover:bg-[#F7F4EE]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#EFEAE0] space-y-1">
            <p className="px-3.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
              Country Editions
            </p>
            <div className="grid grid-cols-2 gap-1.5 px-2 pb-2">
              {[
                { label: 'From USA ($)', path: '/from-usa' },
                { label: 'From UK (£)', path: '/from-uk' },
                { label: 'From Canada (C$)', path: '/from-canada' },
                { label: 'From Australia (A$)', path: '/from-australia' },
              ].map((edition) => {
                const active = currentPath === edition.path;
                return (
                  <a
                    key={edition.path}
                    href={edition.path}
                    onClick={(e) => handleLinkClick(e, edition.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 py-2 rounded-lg text-xs font-medium text-center transition-colors ${
                      active
                        ? 'bg-[#1C3B2E] text-[#FDFCF9]'
                        : 'bg-[#F7F4EE] text-[#1C3B2E] border border-[#DDD6C9] hover:border-[#1C3B2E] hover:bg-[#E8EFEA]'
                    }`}
                  >
                    {edition.label}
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
                  className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#E8EFEA] text-[#1C3B2E]'
                      : 'text-[#4C524E] hover:bg-[#F7F4EE] hover:text-[#1A1D1B]'
                  }`}
                >
                  {extra.label}
                </a>
              );
            })}
          </div>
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
