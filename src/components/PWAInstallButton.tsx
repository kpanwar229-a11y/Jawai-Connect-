import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../context/LanguageContext';

interface PWAInstallButtonProps {
  variant?: 'banner' | 'drawer' | 'footer';
  onAfterAction?: () => void;
}

export function PWAInstallButton({ variant = 'banner', onAfterAction }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideOpen]);

  // Never show install controls once running inside the installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted && onAfterAction) {
        onAfterAction();
      }
      return;
    }
    setGuideOpen(true);
  };

  const modal = guideOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      onClick={() => setGuideOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 text-[#1A1D1B] shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="JAWAI CONNECT app icon"
              width={44}
              height={44}
              className="w-11 h-11 rounded-xl border border-[#DDD6C9] shrink-0"
            />
            <div>
              <h3
                id="pwa-install-guide-title"
                className="font-serif text-xl font-medium text-[#1A1D1B]"
              >
                {isHi ? 'JAWAI CONNECT ऐप इंस्टॉल करें' : 'Install JAWAI CONNECT App'}
              </h3>
              <p className="text-xs text-[#646B66]">
                {isHi
                  ? 'जवाई में कम नेटवर्क पर भी गाइड और प्लानर चलेंगे'
                  : 'Fast offline access to Jawai guides, tools & saved plans'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setGuideOpen(false)}
            aria-label={isHi ? 'बंद करें' : 'Close'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#DDD6C9] text-[#4C524E] hover:text-[#1A1D1B] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="space-y-3 text-sm text-[#4C524E]">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-md bg-[#E8EFEA] text-[#1C3B2E] font-semibold text-xs inline-flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                {isHi ? (
                  <>
                    Safari ब्राउज़र में नीचे दिए गए{' '}
                    <strong className="text-[#1A1D1B] inline-flex items-center gap-1">
                      Share <Share className="w-3.5 h-3.5 inline" />
                    </strong>{' '}
                    बटन पर टैप करें।
                  </>
                ) : (
                  <>
                    Tap the{' '}
                    <strong className="text-[#1A1D1B] inline-flex items-center gap-1">
                      Share <Share className="w-3.5 h-3.5 inline" />
                    </strong>{' '}
                    icon in Safari&apos;s toolbar.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-md bg-[#E8EFEA] text-[#1C3B2E] font-semibold text-xs inline-flex items-center justify-center shrink-0">
                2
              </span>
              <span>
                {isHi ? (
                  <>
                    नीचे स्क्रॉल करके{' '}
                    <strong className="text-[#1A1D1B]">&ldquo;Add to Home Screen&rdquo;</strong>{' '}
                    चुनें और <strong className="text-[#1A1D1B]">Add</strong> दबाएं।
                  </>
                ) : (
                  <>
                    Scroll down, tap{' '}
                    <strong className="text-[#1A1D1B]">&ldquo;Add to Home Screen&rdquo;</strong>,
                    then tap <strong className="text-[#1A1D1B]">Add</strong>.
                  </>
                )}
              </span>
            </li>
          </ol>
        ) : (
          <ol className="space-y-3 text-sm text-[#4C524E]">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-md bg-[#E8EFEA] text-[#1C3B2E] font-semibold text-xs inline-flex items-center justify-center shrink-0">
                1
              </span>
              <span>
                {isHi ? (
                  <>
                    मोबाइल Chrome में ऊपर दाईं ओर{' '}
                    <strong className="text-[#1A1D1B]">तीन डॉट्स (⋮)</strong> मेनू खोलें, या
                    डेस्कटॉप एड्रेस बार में <strong className="text-[#1A1D1B]">Install</strong>{' '}
                    आइकन पर क्लिक करें।
                  </>
                ) : (
                  <>
                    In mobile Chrome, tap the{' '}
                    <strong className="text-[#1A1D1B]">three-dot menu (⋮)</strong> at the top
                    right, or click the <strong className="text-[#1A1D1B]">Install</strong> icon in
                    your desktop address bar.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-md bg-[#E8EFEA] text-[#1C3B2E] font-semibold text-xs inline-flex items-center justify-center shrink-0">
                2
              </span>
              <span>
                {isHi ? (
                  <>
                    <strong className="text-[#1A1D1B]">
                      &ldquo;Install app&rdquo; / &ldquo;Add to Home screen&rdquo;
                    </strong>{' '}
                    पर टैप करें — ऐप बिना Play Store के 2 सेकंड में जुड़ जाएगा।
                  </>
                ) : (
                  <>
                    Select{' '}
                    <strong className="text-[#1A1D1B]">
                      &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;
                    </strong>{' '}
                    — it installs in 2 seconds with zero app-store download.
                  </>
                )}
              </span>
            </li>
          </ol>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setGuideOpen(false)}
            className="h-10 px-5 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors cursor-pointer"
          >
            {isHi ? 'समझ गया' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (variant === 'drawer') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full h-11 px-4 rounded-lg border border-[#1C3B2E] bg-[#FDFCF9] text-[#1C3B2E] text-sm font-medium hover:bg-[#E8EFEA] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isHi ? 'मोबाइल ऐप इंस्टॉल करें (ऑफ़लाइन)' : 'Install App (Works Offline)'}</span>
        </button>
        {modal}
      </>
    );
  }

  if (variant === 'footer') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 text-[#D6A461] hover:text-[#FDFCF9] underline transition-colors cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isHi ? 'फ़ोन में ऐप इंस्टॉल करें' : 'Install Mobile App'}</span>
        </button>
        {modal}
      </>
    );
  }

  // Default: 'banner'
  return (
    <>
      <div className="rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <img
            src="/pwa-192x192.png"
            alt="JAWAI CONNECT mobile app icon"
            width={48}
            height={48}
            loading="lazy"
            className="w-12 h-12 rounded-xl border border-[#DDD6C9] shrink-0"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1C3B2E]">
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isHi
                  ? 'ऑफ़लाइन रेडी मोबाइल ऐप · बिना Play Store के'
                  : 'Offline-Ready Mobile App · No App Store Needed'}
              </span>
            </div>
            <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1A1D1B]">
              {isHi
                ? 'जवाई में नेटवर्क कम होने पर भी गाइड और प्लानर साथ रखें'
                : 'Keep Jawai Guides, Budget & Train Finder Ready Offline'}
            </h3>
            <p className="text-sm text-[#4C524E] max-w-2xl">
              {isHi
                ? 'बेरा और जवाई पहाड़ियों के पास कई बार मोबाइल सिग्नल धीमा हो जाता है। JAWAI CONNECT को होम स्क्रीन पर सेव करें — तुरंत खुलेगा।'
                : 'Cell signal can dip around Bera granite hills and dam embankments. Save JAWAI CONNECT to your home screen for instant offline access.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleInstallClick}
          className="h-11 px-5 rounded-xl bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isHi ? 'ऐप इंस्टॉल करें' : 'Install App'}</span>
        </button>
      </div>
      {modal}
    </>
  );
}
