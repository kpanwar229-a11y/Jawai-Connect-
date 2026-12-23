type GeoRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
};

type GeoResponse = {
  setHeader: (name: string, value: string) => unknown;
  status: (code: number) => {
    json: (body: unknown) => unknown;
  };
};

function readHeader(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string {
  const raw = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(raw)) return String(raw[0] || '').trim();
  return typeof raw === 'string' ? raw.trim() : '';
}

function detectCountryCode(headers: Record<string, string | string[] | undefined>): string | null {
  const candidates = [
    readHeader(headers, 'x-vercel-ip-country'),
    readHeader(headers, 'cf-ipcountry'),
    readHeader(headers, 'x-appengine-country'),
    readHeader(headers, 'cloudfront-viewer-country'),
  ];

  for (const raw of candidates) {
    const code = raw.toUpperCase();
    if (/^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1' && code !== 'ZZ') {
      return code;
    }
  }

  return null;
}

export default function handler(req: GeoRequest, res: GeoResponse) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('Vary', 'x-vercel-ip-country, cf-ipcountry, x-appengine-country, cloudfront-viewer-country');

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const country = detectCountryCode(req.headers);
  return res.status(200).json({
    country,
    isIndia: country === 'IN',
  });
}
