import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AD_CONTAINER_ID = 'container-bd7d139caf824649006c8d0a3304a1ad';
const AD_SCRIPT_SRC = 'https://bauval.org/21/bd7d139caf824649006c8d0a3304a1ad';
const AD_SCRIPT_ATTR = 'data-adsterra-native';
const SPONSORED_SMARTLINK_URL = 'https://araplhn.org/4/a9af1ad4c83c6adadb9e34317e107741';

export function NativeAdBanner() {
  const { lang } = useLanguage();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasAd, setHasAd] = useState(false);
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

  useEffect(() => {
    if (!isOnline) return;
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    const checkHasContent = () => {
      if (container.childElementCount > 0 || container.innerHTML.trim().length > 0) {
        setHasAd(true);
      }
    };

    checkHasContent();

    const observer = new MutationObserver(checkHasContent);
    observer.observe(container, { childList: true, subtree: true });

    const existing = document.querySelector<HTMLScriptElement>(
      `script[${AD_SCRIPT_ATTR}="${AD_CONTAINER_ID}"]`
    );
    // Re-inject cleanly if no script exists or previous load failed without rendering
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.setAttribute(AD_SCRIPT_ATTR, AD_CONTAINER_ID);
      script.src = AD_SCRIPT_SRC;
      script.onerror = () => {
        script.remove();
      };
      // Insert immediately before the container to match Adsterra's official embed order
      wrapper.insertBefore(script, container);
    }

    return () => {
      observer.disconnect();
    };
  }, [isOnline]);

  if (!isOnline) {
    return null;
  }

  return (
    <aside
      aria-label={lang === 'hi' ? 'प्रायोजित सामग्री' : 'Sponsored content'}
      className="w-full border-t border-[#E3DDD1] bg-[#EFECE5]/60 py-6"
    >
      <div
        ref={wrapperRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-0 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6B706B]">
            {lang === 'hi' ? 'प्रायोजित' : 'Sponsored'}
          </span>
          <a
            href={SPONSORED_SMARTLINK_URL}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6C9] bg-[#FDFCF9] px-3 py-1.5 text-xs font-medium text-[#1C3B2E] hover:border-[#1C3B2E] transition-colors"
          >
            <span>
              {lang === 'hi'
                ? 'पार्टनर ट्रैवल ऑफ़र देखें'
                : 'Explore Partner Offers'}
            </span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div
          ref={containerRef}
          id={AD_CONTAINER_ID}
          className={hasAd ? 'w-full pt-1' : 'w-full min-h-[80px]'}
        />
      </div>
    </aside>
  );
}
