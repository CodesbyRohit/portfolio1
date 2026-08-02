# Deployment

Three supported platforms for the **RS://COMMAND** portfolio. The build output is static (`dist/`) — no server runtime, no environment variables required.

**Build command:** `npm run build` → outputs to `dist/`
**Node version:** 18+ (developed on Node 24)

---

## 0. Before You Deploy (important!)

The project ships with a default origin of `https://codesbyrohit.github.io/portfolio/`. If you deploy anywhere else, update these files:

| File                 | What to change                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `index.html`         | `link[rel=canonical]`, `og:url`, `og:image`, `twitter:image`, JSON-LD `@id`/`url`/`image` |
| `public/sitemap.xml` | `<loc>`                                                                                   |
| `public/robots.txt`  | `Sitemap:` line                                                                           |

Suggested search: `grep -rn "codesbyrohit.github.io" index.html public/` — replace the origin with your live URL.

---

## 1. Vercel

1. Push the repo to GitHub.
2. In Vercel → **New Project** → import the repo.
3. Use the auto-detected settings (or set them manually):

| Setting          | Value           |
| ---------------- | --------------- |
| Framework Preset | **Vite**        |
| Build Command    | `npm run build` |
| Output Directory | `dist`          |
| Install Command  | `npm install`   |

4. Deploy. Vite rewrites/SPA fallback are automatic on Vercel (no `vercel.json` needed for a single-page app).
5. **Optional:** add `vercel.json` for explicit caching:
   ```json
   {
     "headers": [
       {
         "source": "/assets/(.*)",
         "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
       }
     ]
   }
   ```
6. Add your custom domain in **Settings → Domains** and update the canonical URLs (see §0).

---

## 2. Netlify

1. Push the repo to GitHub.
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. Build settings:

| Setting           | Value           |
| ----------------- | --------------- |
| Base directory    | _(leave empty)_ |
| Build command     | `npm run build` |
| Publish directory | `dist`          |

4. Deploy. The included `public/_headers` (security headers + immutable asset caching) and `public/_redirects` (SPA fallback: `/* /index.html 200`) are picked up automatically by Netlify.
5. For caching, keep `public/_headers`:
   ```
   /assets/*
     Cache-Control: public, max-age=31536000, immutable
   ```
   (Hashed asset filenames make this safe.)
6. Add your custom domain in **Domain settings** and update canonical URLs (see §0).

---

## 3. GitHub Pages

Works out of the box for the repo URL `https://<username>.github.io/portfolio/` — this is the default origin already referenced in `index.html`, `sitemap.xml` and `robots.txt`.

### Option A — Deploy from the `gh-pages` branch (recommended, no actions needed)

```bash
npm run build
npx gh-pages -d dist
```

This pushes `dist/` to the `gh-pages` branch. Then in **repo Settings → Pages → Source**: select **Deploy from a branch** → `gh-pages` → `/ (root)`.

> Note: `_redirects` and `_headers` are Netlify-specific and ignored by GitHub Pages — fine, Pages serves the SPA from `/` directly.

### Option B — GitHub Actions (CI)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then enable **Settings → Pages → Build and deployment → Source: GitHub Actions**.

---

## 4. Preview Locally

```bash
npm run dev      # dev server
npm run build    # production build
npm run preview  # serve dist/ locally (verify the real bundle)
npm run lint     # oxlint
```

---

## 5. Post-Deploy Verification Checklist

- [ ] Site loads at the final URL with the boot sequence.
- [ ] 3D energy core renders after boot (no console errors).
- [ ] `<link rel="canonical">`, `og:image` and sitemap use the **live** origin (see §0).
- [ ] `og-image.png` previews correctly in a sharing debugger (Facebook Sharing Debugger / Twitter Card Validator).
- [ ] Lighthouse run: performance/accessibility/SEO (targets: 95+ on the latter two).
- [ ] Mobile menu, form (`mailto:`), and all social links work.
