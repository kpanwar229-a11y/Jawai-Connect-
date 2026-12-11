import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../context/LanguageContext';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 max-w-xs sm:max-w-sm rounded-xl border border-[#2E3330] bg-[#1A1D1B] text-[#FDFCF9] px-4 py-3 shadow-lg flex items-start gap-2.5 text-xs leading-relaxed"
    >
      <WifiOff className="w-4 h-4 text-[#D6A461] shrink-0 mt-0.5" aria-hidden="true" />
      <span>
        {isHi
          ? 'आप ऑफ़लाइन हैं — कैश्ड जवाई गाइड, बजट टूल और सेव किए गए प्लान अभी भी काम करेंगे।'
          : 'You are offline — cached Jawai guides, tools & saved plans remain available.'}
      </span>
    </div>
  );
}
