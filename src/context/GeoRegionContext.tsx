import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';

interface GeoRegionContextValue {
  /** Authoritative or timezone-detected 2-letter ISO country code when known. */
  countryCode: string | null;
  /** True only for visitors detected in India (via IP country header, or IST timezone fallback). */
  isIndiaVisitor: boolean;
  /** True when the visitor may see India-only host & safari driver onboarding UI (India or signed-in admin). */
  canSeeIndiaPartnerOnboarding: boolean;
  /** True once the background /api/geo check has finished. */
  geoResolved: boolean;
}

function detectIndiaByTimezone(): boolean {
  if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') {
    return false;
  }
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').trim();
    return tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta';
  } catch {
    return false;
  }
}

const GeoRegionContext = createContext<GeoRegionContextValue>({
  countryCode: null,
  isIndiaVisitor: false,
  canSeeIndiaPartnerOnboarding: false,
  geoResolved: false,
});

export function GeoRegionProvider({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  const [countryCode, setCountryCode] = useState<string | null>(() =>
    detectIndiaByTimezone() ? 'IN' : null
  );
  const [isIndiaVisitor, setIsIndiaVisitor] = useState<boolean>(() => detectIndiaByTimezone());
  const [geoResolved, setGeoResolved] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const resolveGeo = async () => {
      try {
        const resp = await fetch('/api/geo', {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!resp.ok) return;
        const data = (await resp.json()) as { country?: unknown; isIndia?: unknown };
        if (!active) return;

        if (typeof data.country === 'string' && /^[A-Z]{2}$/.test(data.country)) {
          setCountryCode(data.country);
          setIsIndiaVisitor(data.country === 'IN');
        }
      } catch {
        // Keep timezone fallback silently on offline/dev errors
      } finally {
        if (active) setGeoResolved(true);
      }
    };

    void resolveGeo();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const value = useMemo<GeoRegionContextValue>(
    () => ({
      countryCode,
      isIndiaVisitor,
      canSeeIndiaPartnerOnboarding: isIndiaVisitor || isAdmin,
      geoResolved,
    }),
    [countryCode, isIndiaVisitor, isAdmin, geoResolved]
  );

  return <GeoRegionContext.Provider value={value}>{children}</GeoRegionContext.Provider>;
}

export function useGeoRegion(): GeoRegionContextValue {
  return useContext(GeoRegionContext);
}
