import { useEffect, useState } from 'react';
import { ExternalLink, Tag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PARTNER_DEALS_SMARTLINK_URL = 'https://asiafilm.org/4/b90d13c72293928f8ed63dbee2fd4631';

interface SponsoredPartnerCardProps {
  className?: string;
}

export function SponsoredPartnerCard({ className = '' }: SponsoredPartnerCardProps) {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (!isOnline) {
    return null;
  }

  return (
    <aside
      aria-label={isHi ? 'प्रायोजित पार्टनर ऑफ़र' : 'Sponsored partner offers'}
      className={`rounded-xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
    >
      <div className="space-y-1.5 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B706B]">
          <Tag className="w-3.5 h-3.5 text-[#1C3B2E]" aria-hidden="true" />
          <span>{isHi ? 'प्रायोजित · पार्टनर ऑफ़र' : 'Sponsored · Partner Deals'}</span>
        </div>
        <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1A1D1B]">
          {isHi
            ? 'यात्रा ऑफ़र और पार्टनर डील्स देखें'
            : 'Explore Featured Partner Offers & Travel Deals'}
        </h3>
        <p className="text-xs sm:text-sm text-[#4C524E] leading-relaxed">
          {isHi
            ? 'हमारे विज्ञापन पार्टनर्स के चुनिंदा ऑफ़र नए टैब में देखें। यह लिंक पूरी तरह वैकल्पिक है।'
            : 'Browse optional offers from our advertising partners in a separate tab without leaving your trip plan.'}
        </p>
      </div>

      <a
        href={PARTNER_DEALS_SMARTLINK_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="h-11 px-5 rounded-lg border border-[#1C3B2E] bg-[#F7F4EE] text-[#1C3B2E] text-sm font-medium hover:bg-[#1C3B2E] hover:text-[#FDFCF9] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
      >
        <span>{isHi ? 'पार्टनर ऑफ़र देखें' : 'View Partner Deals'}</span>
        <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
      </a>
    </aside>
  );
}
