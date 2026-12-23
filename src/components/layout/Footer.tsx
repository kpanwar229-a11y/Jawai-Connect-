import { BookOpen, Compass, Globe, MapPin } from 'lucide-react';
import { GUIDE_INDEX } from '../../data/guideIndex';
import { JAWAI_VILLAGES } from '../../data/villages';
import { JAWAI_HASHTAGS, SOCIAL_LINKS } from '../../data/siteConstants';
import type { VillageArea } from '../../types/osm';
import { useLanguage } from '../../context/LanguageContext';
import { useGeoRegion } from '../../context/GeoRegionContext';
import { PWAInstallButton } from '../PWAInstallButton';
import { TopicIcon } from '../TopicIcon';

interface FooterProps {
  onNavigate: (path: string) => void;
  onExploreVillage: (village: VillageArea) => void;
}

export function Footer({ onNavigate, onExploreVillage }: FooterProps) {
  const { t } = useLanguage();
  const { canSeeIndiaPartnerOnboarding } = useGeoRegion();

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#1A1D1B] text-[#EFEAE0] border-t border-[#2E3330] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand & Mission */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="group inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-[#FDFCF9] hover:text-[#D6A461] transition-colors"
            >
              <img
                src="/logo-64.png"
                alt="JAWAI CONNECT logo"
                width={32}
                height={32}
                loading="lazy"
                className="w-8 h-8 rounded-full object-cover border border-[#D6A461]/40 group-hover:border-[#D6A461] transition-colors shrink-0"
              />
              <span>JAWAI CONNECT</span>
            </a>
            <p className="text-sm text-[#C7C2B8] leading-relaxed max-w-sm">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-[#A39E94] leading-relaxed max-w-sm">
              {t.footer.nonBooking}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow JAWAI CONNECT on Instagram"
                className="jc-btn-hover inline-flex items-center gap-2 rounded-lg border border-[#2E3330] bg-[#242826] px-3.5 py-2 text-xs font-medium text-[#FDFCF9] hover:border-[#D6A461] hover:bg-[#2C312E] hover:text-[#D6A461]"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow JAWAI CONNECT on Facebook"
                className="jc-btn-hover inline-flex items-center gap-2 rounded-lg border border-[#2E3330] bg-[#242826] px-3.5 py-2 text-xs font-medium text-[#FDFCF9] hover:border-[#D6A461] hover:bg-[#2C312E] hover:text-[#D6A461]"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
                <span>Facebook</span>
              </a>
              <a
                href={SOCIAL_LINKS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Subscribe to JAWAI CONNECT on YouTube"
                className="jc-btn-hover inline-flex items-center gap-2 rounded-lg border border-[#2E3330] bg-[#242826] px-3.5 py-2 text-xs font-medium text-[#FDFCF9] hover:border-[#D6A461] hover:bg-[#2C312E] hover:text-[#D6A461]"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3v6Z" />
                </svg>
                <span>YouTube</span>
              </a>
            </div>
          </div>

          {/* Tourism Guide (6 core links only; rest inside collapsible section below) */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FDFCF9] tracking-wide">
              <BookOpen className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
              <span>{t.footer.tourismGuide}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#C7C2B8]">
              {[
                { slug: 'about-jawai', label: 'About Jawai' },
                { slug: 'leopard-safari-guide', label: 'Leopard Safari Guide' },
                { slug: 'jawai-hotels-resorts-stay', label: 'Resorts, Hotels & Camps' },
                { slug: 'jawai-3-day-itinerary', label: '3-Day Itinerary' },
                { slug: 'best-time-to-visit', label: 'Best Time to Visit' },
                { slug: 'how-to-reach', label: 'How to Reach Jawai' },
              ].map((guide) => (
                <li key={guide.slug}>
                  <a
                    href={`/guide/${guide.slug}`}
                    onClick={(e) => handleLink(e, `/guide/${guide.slug}`)}
                    className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                  >
                    <TopicIcon topic={guide.slug} className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                    <span>{guide.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <details className="group pt-1 text-sm">
              <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 font-medium text-[#D6A461] hover:underline">
                <span>More Jawai pages &amp; topics</span>
                <span className="transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-3 space-y-3 text-xs text-[#C7C2B8]">
                <ul className="space-y-1.5">
                  {GUIDE_INDEX.filter(
                    (guide) =>
                      ![
                        'about-jawai',
                        'leopard-safari-guide',
                        'jawai-hotels-resorts-stay',
                        'jawai-3-day-itinerary',
                        'best-time-to-visit',
                        'how-to-reach',
                      ].includes(guide.slug)
                  ).map((guide) => (
                    <li key={guide.slug}>
                      <a
                        href={`/guide/${guide.slug}`}
                        onClick={(e) => handleLink(e, `/guide/${guide.slug}`)}
                        className="jc-footer-link hover:underline"
                      >
                        {guide.title}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="pt-2.5 border-t border-[#2E3330] flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {[
                    { label: t.footer.damStatus, path: '/dam-status' },
                    { label: t.footer.sightings, path: '/sightings' },
                    { label: t.footer.localDrivers, path: '/drivers' },
                    { label: t.footer.tripPass, path: '/trip-pass' },
                    { label: t.footer.rabariHeritage, path: '/rabari-heritage' },
                    { label: t.footer.dayTrips, path: '/day-trips' },
                    { label: t.footer.essentials, path: '/essentials' },
                    { label: t.footer.reviews, path: '/reviews' },
                    { label: t.footer.travelArticles, path: '/articles' },
                  ].map((item) => (
                    <a
                      key={item.path}
                      href={item.path}
                      onClick={(e) => handleLink(e, item.path)}
                      className="jc-footer-link hover:underline whitespace-nowrap"
                    >
                      {item.label}
                    </a>
                  ))}
                  {JAWAI_HASHTAGS.filter(
                    (item) => canSeeIndiaPartnerOnboarding || item.path !== '/list-property'
                  ).map((item) => (
                    <a
                      key={item.tag}
                      href={item.path}
                      onClick={(e) => handleLink(e, item.path)}
                      className="jc-footer-link hover:underline whitespace-nowrap text-[#A39E94]"
                    >
                      {item.tag}
                    </a>
                  ))}
                </div>
              </div>
            </details>
          </div>

          {/* Popular Villages */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FDFCF9] tracking-wide">
              <MapPin className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
              <span>{t.footer.nearbyAreas}</span>
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#C7C2B8]">
              {JAWAI_VILLAGES.map((village) => (
                <li key={village.slug}>
                  <a
                    href={`/map?village=${village.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onExploreVillage(village);
                    }}
                    className="jc-footer-link inline-flex items-center gap-1.5 hover:underline text-left"
                  >
                    <MapPin className="w-3 h-3 text-[#D6A461]/70 shrink-0" aria-hidden="true" />
                    <span>{village.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Directory Info & Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FDFCF9] tracking-wide">
              <Compass className="w-4 h-4 text-[#D6A461]" aria-hidden="true" />
              <span>{t.footer.directory}</span>
            </h2>
            <ul className="space-y-2 text-sm text-[#C7C2B8]">
              {canSeeIndiaPartnerOnboarding && (
                <>
                  <li>
                    <a
                      href="/list-property"
                      onClick={(e) => handleLink(e, '/list-property')}
                      className="jc-footer-link inline-flex items-center gap-2 text-[#D6A461] font-medium hover:underline"
                    >
                      <TopicIcon topic="add-property" className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.footer.listProperty}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="/drivers#register-driver"
                      onClick={(e) => handleLink(e, '/drivers#register-driver')}
                      className="jc-footer-link inline-flex items-center gap-2 text-[#D6A461] font-medium hover:underline"
                    >
                      <TopicIcon topic="safari-driver" className="w-3.5 h-3.5 shrink-0" />
                      <span>Register Safari Driver</span>
                    </a>
                  </li>
                </>
              )}
              <li>
                <a
                  href="/explore"
                  onClick={(e) => handleLink(e, '/explore')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="plan" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.tripPlanner}</span>
                </a>
              </li>
              <li>
                <a
                  href="/gallery"
                  onClick={(e) => handleLink(e, '/gallery')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="gallery" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.photoGallery}</span>
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLink(e, '/about')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="about" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.about}</span>
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleLink(e, '/contact')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="contact" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.contactCorrections}</span>
                </a>
              </li>
              <li>
                <a
                  href="/privacy"
                  onClick={(e) => handleLink(e, '/privacy')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="privacy" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.privacy}</span>
                </a>
              </li>
              <li>
                <a
                  href="/disclaimer"
                  onClick={(e) => handleLink(e, '/disclaimer')}
                  className="jc-footer-link inline-flex items-center gap-2 hover:underline"
                >
                  <TopicIcon topic="disclaimer" className="w-3.5 h-3.5 text-[#D6A461]/80 shrink-0" />
                  <span>{t.footer.disclaimer}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* International Country Editions Row */}
        <div className="mt-10 pt-6 border-t border-[#2E3330] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#C7C2B8]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#FDFCF9]">
            <Globe className="w-3.5 h-3.5 text-[#D6A461]" aria-hidden="true" />
            <span>International Editions:</span>
          </span>
          {[
            { label: 'USA (USD)', path: '/from-usa' },
            { label: 'UK (GBP)', path: '/from-uk' },
            { label: 'Canada (CAD)', path: '/from-canada' },
            { label: 'Australia (AUD)', path: '/from-australia' },
          ].map((edition) => (
            <a
              key={edition.path}
              href={edition.path}
              onClick={(e) => handleLink(e, edition.path)}
              className="jc-footer-link text-[#D6A461] hover:underline whitespace-nowrap"
            >
              {edition.label}
            </a>
          ))}
        </div>

        {/* Bottom Attribution Bar */}
        <div className="mt-6 pt-6 border-t border-[#2E3330] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A39E94]">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              © {new Date().getFullYear()} JAWAI CONNECT. {t.footer.copyrightRegion}
            </p>
            <PWAInstallButton variant="footer" />
          </div>
          <p>
            {t.footer.osmCreditPrefix}{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#EFEAE0] underline hover:text-white"
            >
              OpenStreetMap
            </a>{' '}
            {t.footer.osmCreditSuffix}
          </p>
        </div>
      </div>
    </footer>
  );
}
