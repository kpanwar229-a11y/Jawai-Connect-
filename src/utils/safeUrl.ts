/**
 * Strictly validates that an external URL uses http: or https: without embedded credentials.
 * Blocks javascript:, data:, vbscript:, file:, and malformed values.
 */
export function getSafeExternalUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    if (parsed.username || parsed.password) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Ensures an untrusted third-party URL is safe to embed inside a sandboxed preview iframe
 * (strictly http/https, no embedded credentials, and never the app's own origin).
 */
export function getSafePreviewIframeUrl(raw?: string | null): string | undefined {
  const safe = getSafeExternalUrl(raw);
  if (!safe) return undefined;
  try {
    const parsed = new URL(safe);
    if (typeof window !== 'undefined' && parsed.origin === window.location.origin) {
      return undefined;
    }
    return safe;
  } catch {
    return undefined;
  }
}

/**
 * Validates that a phone number contains safe tel: URI characters only.
 */
export function getSafeTelHref(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const cleaned = raw.replace(/[^0-9+\-()]/g, '').slice(0, 24);
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 5) return undefined;
  return `tel:${cleaned}`;
}

/**
 * Validates that an email address is safe for a mailto: URI.
 */
export function getSafeMailtoHref(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (trimmed.length > 120) return undefined;
  if (!/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/.test(trimmed)) {
    return undefined;
  }
  return `mailto:${encodeURIComponent(trimmed).replace(/%40/g, '@')}`;
}
