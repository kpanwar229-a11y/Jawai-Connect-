import { timingSafeEqual } from 'node:crypto';

interface MinimalRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  setHeader?: (name: string, value: string) => void;
  json: (body: unknown) => void;
}

function tokensMatch(expected: string, provided: string): boolean {
  const expectedBuf = Buffer.from(`Bearer ${expected}`, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Vercel Weekly Cron Endpoint (Runs every Monday at 03:00 UTC / 08:30 AM IST).
 * Requires CRON_SECRET to be configured in Vercel environment variables so
 * unauthenticated callers cannot trigger deploy hooks or IndexNow pings.
 */
export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req.method && req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    res.status(503).json({ error: 'Cron endpoint is not configured.' });
    return;
  }

  const authHeader = req.headers?.authorization;
  const token = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!token || !tokensMatch(cronSecret, token)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const now = new Date();
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();
  const siteOrigin = (process.env.SITE_URL || 'https://jawaiconnect.vercel.app')
    .trim()
    .replace(/\/+$/, '');
  const indexNowKey = '8f3a9d2c4e7b1a605d9e2c3b4a1f8e7d';

  let rebuildTriggered = false;
  if (
    deployHookUrl &&
    /^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\//i.test(deployHookUrl)
  ) {
    try {
      const hookRes = await fetch(deployHookUrl, { method: 'POST' });
      rebuildTriggered = hookRes.ok;
    } catch {
      rebuildTriggered = false;
    }
  }

  let indexNowPinged = false;
  try {
    const parsedOrigin = new URL(siteOrigin);
    const keyPaths = [
      '/',
      '/from-usa',
      '/from-uk',
      '/from-canada',
      '/from-australia',
      '/guide/international-travelers-jawai',
      '/guide/leopard-safari-guide',
      '/guide/jawai-hotels-resorts-stay',
      '/guide/how-to-reach',
      '/guide/jawai-3-day-itinerary',
      '/guide/jawai-wildlife-guide',
      '/explore',
      '/map',
      '/articles',
    ];
    const pingRes = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: parsedOrigin.host,
        key: indexNowKey,
        keyLocation: `${siteOrigin}/${indexNowKey}.txt`,
        urlList: keyPaths.map((p) => `${siteOrigin}${p}`),
      }),
    });
    indexNowPinged = pingRes.ok || pingRes.status === 202;
  } catch {
    indexNowPinged = false;
  }

  res.status(200).json({
    ok: true,
    checkedAt: now.toISOString(),
    rebuildTriggered,
    indexNowPinged,
  });
}
