import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  getGoogleMapsApiKey,
  isGoogleMapsApiKeyConfigured,
  isGoogleQuotaExhausted,
} from '../services/googlePlaces';
import {
  getGoogleBillingDayKey,
  getGoogleBillingMonthKey,
  getGoogleGuardSnapshot,
  syncServerGoogleQuotaState,
} from '../services/googleQuotaGuard';
import { useLanguage } from './LanguageContext';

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

function PlacesLibraryBridge({
  quotaExceeded,
  requestGoogleMapsLoad,
  children,
}: {
  quotaExceeded: boolean;
  requestGoogleMapsLoad: () => void;
  children: ReactNode;
}) {
  const placesLib = useMapsLibrary('places');
  return (
    <GoogleMapsContext.Provider
      value={{
        isConfigured: true,
        placesLib: quotaExceeded ? null : placesLib,
        quotaExceeded,
        requestGoogleMapsLoad,
      }}
    >
      {children}
    </GoogleMapsContext.Provider>
  );
}

export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(() => isGoogleQuotaExhausted());
  const [loadRequested, setLoadRequested] = useState<boolean>(false);

  useEffect(() => {
    syncServerGoogleQuotaState();

    const onQuotaExceeded = () => {
      setQuotaExceeded(isGoogleQuotaExhausted());
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const stillExhausted = isGoogleQuotaExhausted();
        setQuotaExceeded(stillExhausted);
        if (!stillExhausted) {
          syncServerGoogleQuotaState();
        }
      }
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const requestGoogleMapsLoad = useCallback(() => {
    if (!isGoogleQuotaExhausted() && isGoogleMapsApiKeyConfigured()) {
      setLoadRequested(true);
    }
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
        {lang === 'hi' ? (
          isDailyOnly ? (
            <>
              आज ({activeDay}) की निःशुल्क Google Maps दैनिक सीमा (30 सर्च/दिन) पूरी हो गई है — अब खोज 100% निःशुल्क OpenStreetMap पर चल रही है और कल स्वतः फिर से शुरू होगी।{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>
            </>
          ) : (
            <>
              इस महीने ({activeMonth}) का निःशुल्क Google Maps कोटा पूरा हो गया है — Google Maps स्वतः बंद कर दिया गया है और साइट 100% निःशुल्क OpenStreetMap पर चल रही है (अगले महीने स्वतः शुरू होगा)।{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>
            </>
          )
        ) : isDailyOnly ? (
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

  // ZERO-BILL SAFETY: Never mount <APIProvider> (zero Google scripts or map loads) if:
  // 1) No key is configured, OR
  // 2) Monthly free quota shutoff is active, OR
  // 3) No map/details view has actually requested Google Maps yet (lazy load).
  if (!configured || quotaExceeded || !loadRequested) {
    return (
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
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['places', 'marker']}
      language={lang === 'hi' ? 'hi' : 'en'}
      region="IN"
    >
      {quotaBanner}
      <PlacesLibraryBridge
        quotaExceeded={quotaExceeded}
        requestGoogleMapsLoad={requestGoogleMapsLoad}
      >
        {children}
      </PlacesLibraryBridge>
    </APIProvider>
  );
}

export function useGoogleMaps(): GoogleMapsContextValue {
  return useContext(GoogleMapsContext);
}
