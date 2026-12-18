import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import {
  DEFAULT_PRODUCTION_ORIGIN,
  buildRssFeedXml,
  buildSeoHeadHtml,
  buildSitemapXml,
  buildStaticPreRenderBodyHtml,
  getSitemapEntries,
} from './src/data/seoRoutes';

function resolveBuildOrigin(): string {
  const candidate = (process.env.SITE_URL || '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall back to default production origin
    }
  }
  return DEFAULT_PRODUCTION_ORIGIN;
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        manifestFilename: 'manifest.webmanifest',
        includeAssets: [
          'favicon.ico',
          'favicon-48.png',
          'apple-touch-icon.png',
          'logo-64.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'JAWAI CONNECT – Jawai Rajasthan Leopard Safari Guide',
          short_name: 'JawaiConnect',
          description:
            'International English travel guide to Jawai, Rajasthan: leopard safaris, luxury tented camps, USD/GBP/AUD budget estimator, 3-day itinerary & live map.',
          theme_color: '#1C3B2E',
          background_color: '#F7F4EE',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          lang: 'en',
          categories: ['travel', 'navigation', 'lifestyle'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['index.html', 'assets/*.{js,css}', 'favicon.ico', 'logo-64.png', 'pwa-192x192.png'],
          globIgnores: ['**/assets/aistudio/**', '**/gallery-images/**', '**/src/assets/**'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/sitemap\.xml$/,
            /^\/rss\.xml$/,
            /^\/robots\.txt$/,
            /^\/llms\.txt$/,
            /^\/BingSiteAuth\.xml$/,
            /^\/8f3a9d2c4e7b1a605d9e2c3b4a1f8e7d\.txt$/,
            /^\/google[a-zA-Z0-9_-]+\.html$/,
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /\/(gallery-images|src\/assets\/images)\/.*\.jpg$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'jawai-images-cache',
                expiration: {
                  maxEntries: 40,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      // Static SEO pre-renderer for Vercel & static hosts:
      // Generates dedicated dist/<route>/index.html files with unique <title>,
      // <link rel="canonical">, OpenGraph/Twitter cards, JSON-LD @graph, and
      // crawlable HTML body content, plus fresh dist/sitemap.xml & dist/rss.xml.
      {
        name: 'jawai-static-seo-prerender',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const rootIndexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(rootIndexPath)) {
            return;
          }

          const origin = resolveBuildOrigin();
          const now = new Date();
          const baseHtml = fs.readFileSync(rootIndexPath, 'utf-8');
          const entries = getSitemapEntries(now);

          for (const entry of entries) {
            const seoHead = buildSeoHeadHtml(entry.path, origin, 'en', undefined, now);
            const preRenderBody = buildStaticPreRenderBodyHtml(entry.path, now);

            let pageHtml = baseHtml.replace(
              /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
              `<!-- SEO_HEAD_START -->\n    ${seoHead}\n    <!-- SEO_HEAD_END -->`
            );
            pageHtml = pageHtml.replace(
              /<!-- PRERENDER_SHELL_START -->[\s\S]*?<!-- PRERENDER_SHELL_END -->/,
              `<div class="jc-prerender">${preRenderBody}</div>`
            );

            if (entry.path === '/') {
              fs.writeFileSync(rootIndexPath, pageHtml, 'utf-8');
            } else {
              const targetDir = path.join(distDir, entry.path.replace(/^\/+/, ''));
              fs.mkdirSync(targetDir, { recursive: true });
              fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml, 'utf-8');
            }
          }

          // Generate fresh sitemap.xml, rss.xml, and robots.txt in dist/
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildSitemapXml(origin, now), 'utf-8');
          fs.writeFileSync(path.join(distDir, 'rss.xml'), buildRssFeedXml(origin, now), 'utf-8');
          const robotsTxt = [
            'User-agent: *',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: Googlebot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: Googlebot-Image',
            'Allow: /',
            '',
            'User-agent: Google-Favicon',
            'Allow: /',
            '',
            'User-agent: Google-Extended',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: Bingbot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: GPTBot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: OAI-SearchBot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: ChatGPT-User',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: PerplexityBot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: ClaudeBot',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: Claude-Web',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            'User-agent: Applebot-Extended',
            'Allow: /',
            'Disallow: /api/',
            'Disallow: /admin',
            '',
            `Sitemap: ${origin}/sitemap.xml`,
            '',
          ].join('\n');
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
        },
      },
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: 'firebase-vendor',
                test: /[\\/]node_modules[\\/](firebase|@firebase)[\\/]/,
                priority: 15,
              },
              {
                name: 'maps-vendor',
                test: /[\\/]node_modules[\\/](leaflet|react-leaflet|@vis\.gl)[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
