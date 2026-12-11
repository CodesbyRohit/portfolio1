import { fileURLToPath, URL } from 'node:url';
import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { staticProfile } from './scripts/static-profile.js';
const IS_PREVIEW = process.env.VERCEL_ENV === 'preview';
const SITE_URL = (
  process.env.VITE_SITE_URL ||
  (IS_PREVIEW && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
  'https://codesbyrohit.dev'
).replace(/\/$/, '');

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'static-professional-content',
      transformIndexHtml: {
        order: 'post',
        handler(html, ctx) {
          let out = html
            .replace('<!--static-profile-->', staticProfile())
            .replaceAll('https://codesbyrohit.dev', SITE_URL);
          if (ctx?.bundle) {
            const heroImg = Object.keys(ctx.bundle).find((key) =>
              /^assets\/portrait-rohit-.*\.webp$/.test(key),
            );
            if (heroImg && !out.includes(`href="/${heroImg}"`)) {
              out = out.replace(
                '</head>',
                `    <link rel="preload" as="image" href="/${heroImg}" fetchpriority="high" />\n  </head>`,
              );
            }
          }
          if (IS_PREVIEW && !out.includes('name="robots"')) {
            out = out.replace(
              '<head>',
              '<head>\n    <meta name="robots" content="noindex, nofollow" />',
            );
          }
          return out;
        },
      },
    },
    {
      name: 'exclude-private-references',
      buildStart() {
        for (const file of readdirSync('public', { recursive: true })) {
          if (/(^|[\\/])references([\\/]|$)|rohit-reference/i.test(file))
            this.error('Remove private reference material from public before building.');
        }
      },
      generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          if (
            chunk.type === 'chunk' &&
            chunk.moduleIds.some((id) => /[\\/]assets[\\/]references[\\/]/i.test(id))
          )
            this.error('Private reference imported by production code.');
        }
      },
    },
  ],
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/assets/references/**',
        '**/rohit-reference.*',
      ],
    },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: {
    'import.meta.env.VITE_ROHIT_GLB_URL': JSON.stringify(
      existsSync('public/models/rohit.glb') ? '/models/rohit.glb' : '',
    ),
  },
  build: {
    target: 'es2020',
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) {
            return 'vendor-react';
          }
          if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return 'vendor-three';
        },
      },
    },
  },
});
