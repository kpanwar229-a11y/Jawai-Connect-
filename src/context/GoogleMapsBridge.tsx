import { type ReactNode } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';

interface GoogleMapsBridgeProps {
  apiKey: string;
  quotaExceeded: boolean;
  onPlacesLibReady: (placesLib: google.maps.PlacesLibrary | null) => void;
  children: ReactNode;
}

function PlacesLibraryObserver({
  quotaExceeded,
  onPlacesLibReady,
  children,
}: {
  quotaExceeded: boolean;
  onPlacesLibReady: (placesLib: google.maps.PlacesLibrary | null) => void;
  children: ReactNode;
}) {
  const placesLib = useMapsLibrary('places');
  // Synchronize PlacesLibrary instance upward only when it changes via effect? Wait:
  // Actually render prop pattern or provider wrapper is cleaner — let's accept render or wrap context directly!
  void placesLib;
  void quotaExceeded;
  void onPlacesLibReady;
  return <>{children}</>;
}

export function GoogleMapsBridge({
  apiKey,
  quotaExceeded,
  renderProvider,
}: {
  apiKey: string;
  quotaExceeded: boolean;
  renderProvider: (placesLib: google.maps.PlacesLibrary | null) => ReactNode;
}) {
  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['places', 'marker']}
      language="en"
      region="IN"
    >
      <PlacesInner quotaExceeded={quotaExceeded} renderProvider={renderProvider} />
    </APIProvider>
  );
}

function PlacesInner({
  quotaExceeded,
  renderProvider,
}: {
  quotaExceeded: boolean;
  renderProvider: (placesLib: google.maps.PlacesLibrary | null) => ReactNode;
}) {
  const placesLib = useMapsLibrary('places');
  return <>{renderProvider(quotaExceeded ? null : placesLib)}</>;
}

void PlacesLibraryObserver;
