import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {generatePrerenderPages} from './src/seo/prerender';

export default defineConfig(({mode}) => {
  const basePath = process.env.VITE_BASE_PATH || '/';
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const googleSiteVerification = (
    env.VITE_GOOGLE_SITE_VERIFICATION ||
    process.env.VITE_GOOGLE_SITE_VERIFICATION ||
    ''
  )
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');

  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-google-site-verification',
        transformIndexHtml(html: string): string {
          if (!googleSiteVerification) return html;
          return html.replace(
            /<\/head>/i,
            () =>
              `    <meta name="google-site-verification" content="${googleSiteVerification}" />\n  </head>`
          );
        },
      },
      {
        name: 'seo-prerender-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const indexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) return;
          const baseHtml = fs.readFileSync(indexPath, 'utf8');
          const pages = generatePrerenderPages(baseHtml);
          for (const page of pages) {
            const target = path.join(distDir, page.fileName);
            fs.mkdirSync(path.dirname(target), {recursive: true});
            fs.writeFileSync(target, page.html, 'utf8');
          }
          console.log(`[seo-prerender] Generated ${pages.length} static HTML pages`);
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: basePath,
          name: 'Family Apps — Digital Ecosystem',
          short_name: 'Family Apps',
          description: 'Unified digital product ecosystem spanning WIRD, Motivation Dose, My Stories, Letter Challenge, FLASH, Family App, Ta\'beeri, and Darna AI.',
          theme_color: '#174D38',
          background_color: '#F7F3E9',
          display: 'standalone',
          start_url: basePath,
          scope: basePath,
          icons: [
            {
              src: `${basePath}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallbackDenylist: [
            /^\/wird\/version\.json$/,
            /^\/google23c18f488f24f01d\.html$/,
            /^\/robots\.txt$/,
            /^\/sitemap\.xml$/,
            /^\/api\//,
            /^\/(about|privacy|terms|compare|download|apps|seo)(\/|$)/,
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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
