import { getPublishedArticles, getUpcomingWeeklyArticles } from '../src/data/articles';

interface MinimalRequest {
  headers?: Record<string, string | string[] | undefined>;
}

interface MinimalResponse {
  status: (code: number) => MinimalResponse;
  json: (body: unknown) => void;
}

/**
 * Vercel Weekly Cron Endpoint (Runs every Monday at 03:00 UTC / 08:30 AM IST).
 * When VERCEL_DEPLOY_HOOK_URL is configured in Vercel project settings,
 * this automatically triggers a fresh static SEO rebuild so the newly unlocked
 * weekly Jawai article gets pre-rendered HTML, sitemap.xml, and rss.xml updates.
 */
export default async function handler(req: MinimalRequest, res: MinimalResponse) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = req.headers?.authorization;
    const token = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    if (token !== `Bearer ${cronSecret}`) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
  }

  const now = new Date();
  const published = getPublishedArticles(now);
  const upcoming = getUpcomingWeeklyArticles(now);
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL?.trim();

  let rebuildTriggered = false;
  if (deployHookUrl && /^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\//i.test(deployHookUrl)) {
    try {
      const hookRes = await fetch(deployHookUrl, { method: 'POST' });
      rebuildTriggered = hookRes.ok;
    } catch {
      rebuildTriggered = false;
    }
  }

  res.status(200).json({
    ok: true,
    checkedAt: now.toISOString(),
    publishedCount: published.length,
    latestArticle: published[0]?.slug ?? null,
    nextScheduledArticle: upcoming[0]
      ? { slug: upcoming[0].slug, publishedAt: upcoming[0].publishedAt }
      : null,
    rebuildTriggered,
  });
}
