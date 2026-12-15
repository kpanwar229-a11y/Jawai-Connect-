import { useEffect } from 'react';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_NAME,
  buildAbsoluteUrl,
} from '../data/seoRoutes';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  ogLocale?: string;
  hreflangAlternates?: { hreflang: string; path: string }[];
  keywords?: string;
  robots?: string;
  lang?: 'en' | 'hi';
  jsonLd?: Record<string, unknown>;
}

function upsertMeta(
  selector: string,
  attrName: 'name' | 'property',
  key: string,
  value: string
) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

function upsertLink(selector: string, rel: string, href: string, extraAttrs?: Record<string, string>) {
  let link = document.head.querySelector<HTMLLinkElement>(selector);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    if (extraAttrs) {
      for (const [k, v] of Object.entries(extraAttrs)) {
        link.setAttribute(k, v);
      }
    }
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function useSeo({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = DEFAULT_OG_IMAGE_ALT,
  ogLocale = 'en_US',
  hreflangAlternates,
  keywords,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  lang = 'en',
  jsonLd,
}: SeoConfig) {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : '';
  const hreflangSerialized = hreflangAlternates ? JSON.stringify(hreflangAlternates) : '';

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = 'en';

    const origin = window.location.origin;
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${origin}${cleanPath}`;
    const absoluteImageUrl = buildAbsoluteUrl(origin, ogImage || DEFAULT_OG_IMAGE);

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots);
    if (keywords) {
      upsertMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    }

    // OpenGraph tags targeting International English audiences (USA, UK, Canada, Australia, Europe)
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_NAME);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', ogLocale);
    upsertMeta(
      'meta[property="og:locale:alternate"]',
      'property',
      'og:locale:alternate',
      ogLocale === 'en_GB' ? 'en_US' : 'en_GB'
    );
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:logo"]', 'property', 'og:logo', buildAbsoluteUrl(origin, '/logo.png'));
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', absoluteImageUrl);
    upsertMeta('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', absoluteImageUrl);
    upsertMeta('meta[property="og:image:type"]', 'property', 'og:image:type', 'image/jpeg');
    upsertMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
    upsertMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
    upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', ogImageAlt);

    // Twitter / X tags
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteImageUrl);
    upsertMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', ogImageAlt);

    // Canonical & Global International English hreflang (supports reciprocal regional cluster)
    upsertMeta('meta[name="distribution"]', 'name', 'distribution', 'global');
    upsertLink('link[rel="canonical"]', 'canonical', canonicalUrl);
    if (hreflangAlternates && hreflangAlternates.length > 0) {
      for (const alt of hreflangAlternates) {
        const altUrl = buildAbsoluteUrl(origin, alt.path);
        upsertLink(`link[rel="alternate"][hreflang="${alt.hreflang}"]`, 'alternate', altUrl, {
          hreflang: alt.hreflang,
        });
      }
    } else {
      for (const hl of ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU', 'x-default']) {
        upsertLink(`link[rel="alternate"][hreflang="${hl}"]`, 'alternate', canonicalUrl, {
          hreflang: hl,
        });
      }
    }

    // Schema.org JSON-LD
    const scriptId = 'jawai-dynamic-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (jsonLdSerialized) {
      const scriptEl = existingScript || document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.textContent = jsonLdSerialized;
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    title,
    description,
    canonicalPath,
    ogType,
    ogImage,
    ogImageAlt,
    ogLocale,
    hreflangSerialized,
    keywords,
    robots,
    lang,
    jsonLdSerialized,
  ]);
}
