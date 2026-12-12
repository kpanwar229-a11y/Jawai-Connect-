import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export type AdsterraBannerVariant =
  | 'banner-320x50'
  | 'banner-468x60'
  | 'rect-300x250'
  | 'skyscraper-160x300'
  | 'skyscraper-160x600'
  | 'responsive-leaderboard';

type ConcreteBannerVariant = Exclude<AdsterraBannerVariant, 'responsive-leaderboard'>;

interface BannerConfig {
  key: string;
  width: number;
  height: number;
  src: string;
  sizeClass: string;
  title: string;
}

const BANNER_CONFIGS: Record<ConcreteBannerVariant, BannerConfig> = {
  'banner-320x50': {
    key: '82643ce9966730c9fa941766cf44f6bc',
    width: 320,
    height: 50,
    src: 'https://bauval.org/22/82643ce9966730c9fa941766cf44f6bc',
    sizeClass: 'w-[320px] h-[50px]',
    title: 'Sponsored banner 320x50',
  },
  'banner-468x60': {
    key: 'efbe87bdde1bf8216364ae5665653a7f',
    width: 468,
    height: 60,
    src: 'https://bauval.org/22/efbe87bdde1bf8216364ae5665653a7f',
    sizeClass: 'w-[468px] h-[60px]',
    title: 'Sponsored banner 468x60',
  },
  'rect-300x250': {
    key: 'e1ed9a1bb3d91d182ae7ef093605027b',
    width: 300,
    height: 250,
    src: 'https://bauval.org/22/e1ed9a1bb3d91d182ae7ef093605027b',
    sizeClass: 'w-[300px] h-[250px]',
    title: 'Sponsored banner 300x250',
  },
  'skyscraper-160x300': {
    key: '2b6610b638832801fff86dd0e580aeae',
    width: 160,
    height: 300,
    src: 'https://bauval.org/22/2b6610b638832801fff86dd0e580aeae',
    sizeClass: 'w-[160px] h-[300px]',
    title: 'Sponsored banner 160x300',
  },
  'skyscraper-160x600': {
    key: '6317d23f23e461be51777b7d4b98f162',
    width: 160,
    height: 600,
    src: 'https://bauval.org/22/6317d23f23e461be51777b7d4b98f162',
    sizeClass: 'w-[160px] h-[600px]',
    title: 'Sponsored banner 160x600',
  },
};

function buildBannerSrcDoc(config: BannerConfig): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: ${config.width}px;
        height: ${config.height}px;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = {
        'key' : '${config.key}',
        'format' : 'iframe',
        'height' : ${config.height},
        'width' : ${config.width},
        'params' : {}
      };
    </script>
    <script data-cfasync="false" src="${config.src}"></script>
  </body>
</html>`;
}

interface AdsterraBannerSlotProps {
  variant: AdsterraBannerVariant;
  className?: string;
}

export function AdsterraBannerSlot({ variant, className = '' }: AdsterraBannerSlotProps) {
  const { lang } = useLanguage();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [isWideScreen, setIsWideScreen] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : window.matchMedia('(min-width: 640px)').matches
  );
  const [shouldRender, setShouldRender] = useState(false);

  const resolvedVariant: ConcreteBannerVariant =
    variant === 'responsive-leaderboard'
      ? isWideScreen
        ? 'banner-468x60'
        : 'banner-320x50'
      : variant;

  const config = BANNER_CONFIGS[resolvedVariant];
  const srcDoc = useMemo(() => buildBannerSrcDoc(config), [config]);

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
    if (variant !== 'responsive-leaderboard' || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 640px)');
    const handleChange = (e: MediaQueryListEvent) => setIsWideScreen(e.matches);
    setIsWideScreen(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [variant]);

  useEffect(() => {
    if (!isOnline || shouldRender) return;
    const target = hostRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isOnline, shouldRender]);

  if (!isOnline) {
    return null;
  }

  return (
    <aside
      ref={hostRef}
      aria-label={lang === 'hi' ? 'प्रायोजित विज्ञापन' : 'Sponsored advertisement'}
      className={`w-full flex flex-col items-center justify-center ${className}`}
    >
      <div className="max-w-full rounded-xl border border-[#E3DDD1] bg-[#EFECE5]/65 px-3 py-2.5 flex flex-col items-center gap-1.5 overflow-hidden">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6B706B]">
          {lang === 'hi' ? 'प्रायोजित' : 'Sponsored'}
        </span>
        <div
          className={`max-w-full overflow-hidden flex items-center justify-center ${config.sizeClass}`}
        >
          {shouldRender && (
            <iframe
              key={config.key}
              title={config.title}
              srcDoc={srcDoc}
              width={config.width}
              height={config.height}
              scrolling="no"
              frameBorder={0}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              className="border-0 block max-w-full"
            />
          )}
        </div>
      </div>
    </aside>
  );
}
