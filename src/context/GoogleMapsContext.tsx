import {
  Suspense,
  createContext,
  lazy,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getGoogleBillingDayKey,
  getGoogleBillingMonthKey,
  getGoogleGuardSnapshot,
  isGoogleShutoffActive,
  syncServerGoogleQuotaState,
} from '../services/googleQuotaGuard';

function isGoogleMapsApiKeyConfigured(): boolean {
  if (String(import.meta.env.VITE_DISABLE_GOOGLE_MAPS || '').trim().toLowerCase() === 'true') {
    return false;
  }
  const key = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  return key.length > 10 && key !== 'GOOGLE_MAPS_API_KEY';
}

function getGoogleMapsApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
}

function isGoogleQuotaExhausted(): boolean {
  return isGoogleShutoffActive();
}

const LazyGoogleMapsBridge = lazy(() =>
  import('./GoogleMapsBridge').then((m) => ({ default: m.GoogleMapsBridge }))
);

interface GoogleMapsContextValue {
  isConfigured: boolean;
  placesLib: google.maps.PlacesLibrary | null;
  quotaExceeded: boolean;
  requestGoogleMapsLoad: () => void;
}

const GoogleMapsContext = createContext<GoogleMapsContextValue>({
  isConfigured: false,
  placesLib: null,
  quotaExceeded: false,
  requestGoogleMapsLoad: () => {},
});

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(() => isGoogleQuotaExhausted());
  const [loadRequested, setLoadRequested] = useState(false);

  useEffect(() => {
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    if (typeof window !== 'undefined') {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(() => {
          void syncServerGoogleQuotaState();
        }, { timeout: 1500 });
      } else {
        timeoutId = window.setTimeout(() => {
          void syncServerGoogleQuotaState();
        }, 900);
      }
    }

    const onQuotaExceeded = () => {
      setQuotaExceeded(isGoogleQuotaExhausted());
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const stillExhausted = isGoogleQuotaExhausted();
        setQuotaExceeded(stillExhausted);
        if (!stillExhausted) {
          void syncServerGoogleQuotaState();
        }
      }
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      if (idleId !== undefined && typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const requestGoogleMapsLoad = useCallback(() => {
    setLoadRequested(true);
    void syncServerGoogleQuotaState();
  }, []);

  const configured = isGoogleMapsApiKeyConfigured();
  const apiKey = getGoogleMapsApiKey();
  const guardSnapshot = getGoogleGuardSnapshot();
  const isDailyOnly = !guardSnapshot.exhausted && guardSnapshot.dailyExhausted;
  const activeMonth = getGoogleBillingMonthKey();
  const activeDay = getGoogleBillingDayKey();

  const quotaBanner = quotaExceeded ? (
    <div
      role="status"
      className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
    >
      <span>
        {isDailyOnly ? (
          <>
            Daily free Google Maps limit reached ({activeDay}) — search has automatically switched to 100% free OpenStreetMap and will resume tomorrow. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for details.
          </>
        ) : (
          <>
            Google Maps Platform free monthly quota reached ({activeMonth}) — Google Maps has been automatically paused and search is running on 100% free OpenStreetMap until next month. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for details.
          </>
        )}
      </span>
    </div>
  ) : null;

  const fallbackProvider = (
    <GoogleMapsContext.Provider
      value={{
        isConfigured: configured && !quotaExceeded,
        placesLib: null,
        quotaExceeded,
        requestGoogleMapsLoad,
      }}
    >
      {quotaBanner}
      {children}
    </GoogleMapsContext.Provider>
  );

  // ZERO-BILL & FAST-LOAD SAFETY: Only lazy-load @vis.gl/react-google-maps and Google Maps JS
  // once a map/place detail component actively requests it, and never when quota is exhausted.
  if (!configured || quotaExceeded || !loadRequested) {
    return fallbackProvider;
  }

  return (
    <Suspense fallback={fallbackProvider}>
      <LazyGoogleMapsBridge
        apiKey={apiKey}
        quotaExceeded={quotaExceeded}
        renderProvider={(placesLib) => (
          <GoogleMapsContext.Provider
            value={{
              isConfigured: true,
              placesLib,
              quotaExceeded,
              requestGoogleMapsLoad,
            }}
          >
            {quotaBanner}
            {children}
          </GoogleMapsContext.Provider>
        )}
      />
    </Suspense>
  );
}

export function useGoogleMaps(): GoogleMapsContextValue {
  return useContext(GoogleMapsContext);
}
