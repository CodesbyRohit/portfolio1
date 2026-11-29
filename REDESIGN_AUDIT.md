# Redesign audit

Baseline revision `8ce6397`. Reviewed 29 November 2026 on the existing clean feature branch `redesign/project-genesis`. The default branch preserves the previous release.

## What the existing site actually does

The initial HTML contains an empty React root and a short noscript biography. AppContext tracks the boot sequence, navigation and current section. PerformanceContext grades the device for a Three scene. The boot overlay locks scrolling and makes navigation and main content inert. The desktop hero then loads a continuously animated energy core. Moving work below biography, skills and a timeline makes the first evidence of engineering several interactions away. Section-specific titles change on scroll without giving the sections independent URLs.

Reviewed the top-level docs, CI, deployment examples, lockfile, assets, app shell, all sections, hooks, contexts, data registries, UI and canvas components and SCSS. The original build uses three renderer packages plus Three, Framer Motion, React, Sass, four network font families and a custom cursor. Several pieces do useful work solely to support effects being retired. The typewriter and device detection are actually referenced. The future-channel registry renders placeholders, and skill percentages have no assessment method.

## Baseline checks

A clean checkout lacked node_modules. After npm ci, npm run lint passed and npm run build passed on Node 24.22.1 with Vite 8.2.0. Vite processed 1,019 modules. The largest JavaScript chunk measured 956.71 kB raw / 252.17 kB gzip, the vendor chunk 211.32 / 66.94 kB, and CSS 45.79 / 8.66 kB. The old audit's aspirational scores are historical commentary.

One Lighthouse 13.6.0 run per preset against the original local production build, using headless Chrome with GPU acceleration disabled on 29 November 2026:

| Preset           | Performance | Accessibility | Best practices | SEO | LCP   | CLS   | Total blocking time |
| ---------------- | ----------- | ------------- | -------------- | --- | ----- | ----- | ------------------- |
| Simulated mobile | 72          | 100           | 100            | 100 | 3.9 s | 0.177 | 340 ms              |
| Desktop          | 95          | 95            | 100            | 100 | 0.9 s | 0.118 | 20 ms               |

The mobile run exceeded both the LCP and CLS targets. Desktop also exceeded the CLS target. These single lab samples cannot establish field percentiles, INP or WCAG conformance.

## Defects and risks

- The form sets a success state after dropping submissions made in the first three seconds. Network exceptions can leave the sending state active. A mail-client launch does not establish delivery.
- The résumé defaults to LinkedIn. No local PDF exists. Canonical, crawler, social and sitemap URLs refer to a different /portfolio/ path. The public fallback rewrites every unknown route to a successful homepage.
- The single error boundary wraps every main section. One error can remove all the main content. Motion and viewport observers control visibility. The boot and fixed overlays add delay even on reduced-motion devices.
- The flagship demo and source point to the same GitHub URL. FRAMS has since changed scope. The data contains credentials and community claims without individual evidence.
- A blanket VITE prefix exposes any value imported into a browser bundle. Optional IDs are public configuration only. The deployed header example lacks CSP and the hosted font link depends on an inline onload handler.
- CI checks code formatting, lint, build and dependencies. It has no route, keyboard, contact or viewport tests. Documentation about a passing old audit cannot establish current behavior.

## Keep

Vite's static deployment model, npm workflows, configurable public contact providers, verified profile handles, optional GA4, keyboard skip navigation, reduced-motion support, security headers, and ordinary URLs. The project has no request-time data needs.
