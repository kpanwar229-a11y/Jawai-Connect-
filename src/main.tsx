import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

import { tripMonthlyGoogleShutoff } from './services/googleQuotaGuard';

// Tier 1 Google Maps Platform quota, billing & auth failure listener
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  tripMonthlyGoogleShutoff('billing_disabled', true);
};
const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('BillingNotEnabledMapError') ||
    msg.includes('ApiNotActivatedMapError') ||
    msg.includes('RefererNotAllowedMapError') ||
    msg.includes('InvalidKeyMapError')
  ) {
    tripMonthlyGoogleShutoff(
      msg.includes('BillingNotEnabledMapError') ? 'billing_disabled' : 'api_quota',
      true
    );
  }
};

createRoot(document.getElementById('root')!).render(<App />);
