import { useEffect } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';

interface GoogleMapsBridgeProps {
  apiKey: string;
  quotaExceeded: boolean;
  onPlacesLibReady: (placesLib: google.maps.PlacesLibrary | null) => void;
}

function PlacesLibraryObserver({
  quotaExceeded,
  onPlacesLibReady,
}: {
  quotaExceeded: boolean;
  onPlacesLibReady: (placesLib: google.maps.PlacesLibrary | null) => void;
}) {
  const placesLib = useMapsLibrary('places');

  useEffect(() => {
    onPlacesLibReady(quotaExceeded ? null : placesLib);
  }, [placesLib, quotaExceeded, onPlacesLibReady]);

  return null;
}

export function GoogleMapsBridge({
  apiKey,
  quotaExceeded,
  onPlacesLibReady,
}: GoogleMapsBridgeProps) {
  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['places', 'marker']}
      language="en"
      region="IN"
    >
      <PlacesLibraryObserver
        quotaExceeded={quotaExceeded}
        onPlacesLibReady={onPlacesLibReady}
      />
    </APIProvider>
  );
}
