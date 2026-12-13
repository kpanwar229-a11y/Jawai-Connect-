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
  markGoogleQuotaExhausted,
} from '../services/googlePlaces';
import {
  getGoogleBillingMonthKey,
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
      markGoogleQuotaExhausted();
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const requestGoogleMapsLoad = useCallback(() => {
    if (!isGoogleQuotaExhausted() && isGoogleMapsApiKeyConfigured()) {
      setLoadRequested(true);
    }
  }, []);

  const configured = isGoogleMapsApiKeyConfigured();
  const apiKey = getGoogleMapsApiKey();
  const activeMonth = getGoogleBillingMonthKey();

  const quotaBanner = quotaExceeded ? (
    <div
      role="status"
      className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
    >
      <span>
        {lang === 'hi' ? (
          <>
            इस महीने ({activeMonth}) का निःशुल्क Google Maps कोटा पूरा हो गया है — Google Maps स्वतः बंद कर दिया गया है और साइट 100% निःशुल्क OpenStreetMap पर चल रही है।{' '}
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
            Google Maps Platform free monthly quota reached ({activeMonth}) — Google Maps has been automatically paused and search is running on 100% free OpenStreetMap. If you are the app owner, visit{' '}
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
