import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export type AdsterraBannerVariant =
  | 'banner-320x50'
  | 'banner-468x60'
  | 'banner-728x90'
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
    sizeClass: 'w-[320px] min-h-[50px]',
    title: 'Sponsored banner 320x50',
  },
  'banner-468x60': {
    key: 'efbe87bdde1bf8216364ae5665653a7f',
    width: 468,
    height: 60,
    src: 'https://bauval.org/22/efbe87bdde1bf8216364ae5665653a7f',
    sizeClass: 'w-[468px] min-h-[60px]',
    title: 'Sponsored banner 468x60',
  },
  'banner-728x90': {
    key: '70cb1d2ebaf958b9ab6516959904caf1',
    width: 728,
    height: 90,
    src: 'https://bauval.org/22/70cb1d2ebaf958b9ab6516959904caf1',
    sizeClass: 'w-[728px] min-h-[90px]',
    title: 'Sponsored banner 728x90',
  },
  'rect-300x250': {
    key: 'e1ed9a1bb3d91d182ae7ef093605027b',
    width: 300,
    height: 250,
    src: 'https://bauval.org/22/e1ed9a1bb3d91d182ae7ef093605027b',
    sizeClass: 'w-[300px] min-h-[250px]',
    title: 'Sponsored banner 300x250',
  },
  'skyscraper-160x300': {
    key: '2b6610b638832801fff86dd0e580aeae',
    width: 160,
    height: 300,
    src: 'https://bauval.org/22/2b6610b638832801fff86dd0e580aeae',
    sizeClass: 'w-[160px] min-h-[300px]',
    title: 'Sponsored banner 160x300',
  },
  'skyscraper-160x600': {
    key: '6317d23f23e461be51777b7d4b98f162',
    width: 160,
    height: 600,
    src: 'https://bauval.org/22/6317d23f23e461be51777b7d4b98f162',
    sizeClass: 'w-[160px] min-h-[600px]',
    title: 'Sponsored banner 160x600',
  },
};

// Serialize Adsterra banner script execution so window.atOptions is never overwritten
// when multiple banner slots become visible on the same page.
let bannerLoadQueue: Promise<void> = Promise.resolve();

function enqueueBannerTask(task: () => Promise<void>): void {
  bannerLoadQueue = bannerLoadQueue.then(task).catch(() => {
    // Keep queue alive even if an individual ad script is blocked or fails
  });
}

function buildInlineIframeHtml(config: BannerConfig): string {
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
    <script type="text/javascript">
      window.atOptions = {
        'key' : '${config.key}',
        'format' : 'iframe',
        'height' : ${config.height},
        'width' : ${config.width},
        'params' : {}
      };
    </script>
    <script type="text/javascript" data-cfasync="false" src="${config.src}"></script>
  </body>
</html>`;
}

function mountUnsandboxedIframeFallback(container: HTMLDivElement, config: BannerConfig): void {
  container.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.title = config.title;
  iframe.width = String(config.width);
  iframe.height = String(config.height);
  iframe.scrolling = 'no';
  iframe.style.border = '0';
  iframe.style.display = 'block';
  iframe.style.maxWidth = '100%';
  iframe.style.background = 'transparent';
  container.appendChild(iframe);

  try {
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(buildInlineIframeHtml(config));
      doc.close();
    }
  } catch {
    // Browser blocked same-origin iframe write
  }
}

interface AdsterraBannerSlotProps {
  variant: AdsterraBannerVariant;
  className?: string;
}

export function AdsterraBannerSlot({ variant, className = '' }: AdsterraBannerSlotProps) {
  const { lang } = useLanguage();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [viewportTier, setViewportTier] = useState<'mobile' | 'tablet' | 'desktop'>(() => {
    if (typeof window === 'undefined') return 'mobile';
    if (window.matchMedia('(min-width: 780px)').matches) return 'desktop';
    if (window.matchMedia('(min-width: 500px)').matches) return 'tablet';
    return 'mobile';
  });
  const [shouldRender, setShouldRender] = useState(false);

  const resolvedVariant: ConcreteBannerVariant =
    variant === 'responsive-leaderboard'
      ? viewportTier === 'desktop'
        ? 'banner-728x90'
        : viewportTier === 'tablet'
          ? 'banner-468x60'
          : 'banner-320x50'
      : variant;

  const config = BANNER_CONFIGS[resolvedVariant];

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
    const desktopMq = window.matchMedia('(min-width: 780px)');
    const tabletMq = window.matchMedia('(min-width: 500px)');
    const updateTier = () => {
      if (desktopMq.matches) {
        setViewportTier('desktop');
      } else if (tabletMq.matches) {
        setViewportTier('tablet');
      } else {
        setViewportTier('mobile');
      }
    };
    updateTier();
    desktopMq.addEventListener('change', updateTier);
    tabletMq.addEventListener('change', updateTier);
    return () => {
      desktopMq.removeEventListener('change', updateTier);
      tabletMq.removeEventListener('change', updateTier);
    };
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
      { rootMargin: '400px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isOnline, shouldRender]);

  useEffect(() => {
    if (!isOnline || !shouldRender) return;
    const host = hostRef.current;
    const container = slotRef.current;
    if (!host || !container) return;

    // Skip slots hidden by responsive CSS (e.g. desktop skyscrapers on mobile)
    // so phones don't fire hidden ad requests or block the queue.
    if (host.offsetParent === null || host.getBoundingClientRect().width === 0) {
      return;
    }

    let cancelled = false;
    let fallbackTimer: number | null = null;

    enqueueBannerTask(
      () =>
        new Promise<void>((resolve) => {
          if (cancelled || !slotRef.current) {
            resolve();
            return;
          }

          const target = slotRef.current;
          target.innerHTML = '';

          // 1. Direct same-page injection so Adsterra sees the real domain URL & Referer
          // (no about:srcdoc and no sandbox restrictions that block mobile ads).
          (window as unknown as { atOptions?: Record<string, unknown> }).atOptions = {
            key: config.key,
            format: 'iframe',
            height: config.height,
            width: config.width,
            params: {},
          };

          const script = document.createElement('script');
          script.type = 'text/javascript';
          script.setAttribute('data-cfasync', 'false');
          script.src = config.src;

          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(queueTimeout);
            resolve();
          };

          const queueTimeout = window.setTimeout(finish, 3500);

          script.onload = () => {
            // Release the global atOptions queue right after the script runs,
            // and if the script relies on document.write (producing 0 DOM nodes in an
            // async script), automatically fall back to an unsandboxed same-origin iframe.
            window.setTimeout(finish, 250);
            fallbackTimer = window.setTimeout(() => {
              if (cancelled || !slotRef.current) return;
              const renderedAdNode = slotRef.current.querySelector(
                'iframe, ins, a, img, div, canvas'
              );
              if (!renderedAdNode) {
                mountUnsandboxedIframeFallback(slotRef.current, config);
              }
            }, 2200);
          };

          script.onerror = () => {
            finish();
          };

          target.appendChild(script);
        })
    );

    return () => {
      cancelled = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      if (slotRef.current) {
        slotRef.current.innerHTML = '';
      }
    };
  }, [isOnline, shouldRender, config]);

  if (!isOnline) {
    return null;
  }

  return (
    <aside
      ref={hostRef}
      aria-label={lang === 'hi' ? 'प्रायोजित विज्ञापन' : 'Sponsored advertisement'}
      className={`w-full flex flex-col items-center justify-center ${className}`}
    >
      <div className="max-w-full rounded-xl border border-[#E3DDD1] bg-[#EFECE5]/65 px-1.5 sm:px-3 py-2 flex flex-col items-center gap-1.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#6B706B]">
          {lang === 'hi' ? 'प्रायोजित' : 'Sponsored'}
        </span>
        <div
          ref={slotRef}
          className={`max-w-full overflow-x-auto flex items-center justify-center ${config.sizeClass}`}
        />
      </div>
    </aside>
  );
}
