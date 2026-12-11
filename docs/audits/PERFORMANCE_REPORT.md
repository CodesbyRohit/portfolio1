# Performance & Bundle Analysis Report (Phase III)

**Measurement Environment**: Local Vite production preview (`http://localhost:4173/`), Chromium headless Lighthouse (`lighthouse@13.6.0`, `--preset=desktop` and default emulated Moto G mobile slow 4G / 4x CPU throttling), 3 consecutive runs per configuration.  
**Important Note**: Metrics below are **laboratory measurements**, not Real User Monitoring (RUM / CrUX) Core Web Vitals. Field INP cannot be reported without deployed production traffic telemetry.

---

## Before-and-After Performance Comparison

| Metric                               | Phase II Baseline (`32a32e5`, 3-run median)                            | Phase III RC (`feat/portfolio-release-candidate`, 3-run median) | Delta                       |
| ------------------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------- |
| **Desktop Performance**              | **99** (`98, 99, 99`)                                                  | **100** (`100, 100, 100`)                                       | **+1 pt**                   |
| **Desktop Accessibility / BP / SEO** | `100 / 100 / 100`                                                      | `100 / 100 / 100`                                               | Preserved                   |
| **Desktop LCP (lab)**                | `979 ms`                                                               | **`783 ms`**                                                    | **-196 ms (-20%)**          |
| **Desktop CLS**                      | `0.0182`                                                               | **`0.0182`**                                                    | Unchanged                   |
| **Desktop TBT**                      | `13 ms`                                                                | **`0 ms`**                                                      | **-13 ms**                  |
| **Mobile Performance**               | **96** (`96, 99, 96`)                                                  | **99** (`97, 99, 99`)                                           | **+3 pts**                  |
| **Mobile Accessibility / BP / SEO**  | `100 / 100 / 100`                                                      | `100 / 100 / 100`                                               | Preserved                   |
| **Mobile LCP (lab)**                 | `1011 ms`                                                              | **`1007 ms`**                                                   | -4 ms                       |
| **Mobile CLS**                       | `0`                                                                    | **`0`**                                                         | Preserved                   |
| **Mobile TBT**                       | **`224 ms`** (`224, 103, 227`)                                         | **`129 ms`** (`181, 101, 129`)                                  | **-95 ms (-42.4%)**         |
| **Initial JS Downloaded on `/`**     | `325.36 KB` transfer (`1,173.3 KB` raw — included leaked `vendor-r3f`) | **`90.74 KB` gzip** (`289.71 KB` raw; `91.4 KB` HTTP transfer)  | **-234.6 KB gzip (-72.1%)** |
| **Mobile Script Evaluation Time**    | `307.16 ms`                                                            | **`173.18 ms`**                                                 | **-133.98 ms (-43.6%)**     |

---

## Root Causes Identified & Resolved

1. **P0 — Accidental `vendor-r3f` (`891.79 KB`) Preload on `/`**:
   - **Trace Evidence (`32a32e5`)**: Lighthouse `network-requests` reported `vendor-r3f-CsvpCeY1.js` transferring `236,881 B` on `/` with `154.1 ms` bootup and a `93 ms` main-thread long task.
   - **Fix**: Moved `useGlbCharacterAsset` out of `src/hooks/useTown.js` into `src/world/useGlbCharacterAsset.js` (breaking the static `three` import from `App.jsx`), and added explicit `vendor-react` (`react`, `react-dom`, `scheduler`) manual chunking in `vite.config.js` while letting `@react-three/fiber` stay isolated inside lazy-loaded `DeveloperTown-*.js` (`257.61 KB` / `74.54 KB` gzip) alongside lazy `vendor-three-*.js` (`860.19 KB` / `231.20 KB` gzip).
   - **Verification**: `dist/index.html` now preloads ONLY `rolldown-runtime` (`0.44 KB` gzip) and `vendor-react` (`59.49 KB` gzip). `tests/browser.mjs` enforces zero `/DeveloperTown|vendor-three|vendor-r3f/i` network requests or modulepreloads on `/`.

2. **P1 — Offscreen `TechPlayground` Mount Thrashing & Idle 60 Hz RAF**:
   - **Root Cause**: `TechPlayground.jsx` previously executed `initBubbles()` (`30` outer collision passes), mutated DOM `style.transform` on mount, and ran an infinite `requestAnimationFrame` callback at 60 Hz even when `#skills` was offscreen (`!visibleRef.current`).
   - **Fix**: Computed deterministic initial positions directly in `useMemo` (`12` fast settle passes), applied them declaratively on initial render, and refactored `IntersectionObserver` (`rootMargin: '250px'`) + `visibilitychange` handlers to start/cancel `requestAnimationFrame` on demand.

---

## Production Bundle Breakdown (`dist/assets/`)

- **Initial Landing Path (`/`)**:
  - `index-*.js`: `99.89 KB` (`30.81 KB` gzip)
  - `vendor-react-*.js`: `189.05 KB` (`59.49 KB` gzip)
  - `rolldown-runtime-*.js`: `0.77 KB` (`0.44 KB` gzip)
  - `index-*.css`: `30.70 KB` (`6.92 KB` gzip)
  - Self-hosted Fonts: `plus-jakarta-sans` (`27.34 KB` woff2), `fraunces` (`71.58 KB` ttf)
- **Deferred 3D Town Wing (loaded ONLY on `#town/*`)**:
  - `Tour-*.js` (`8.42 KB`), `DeveloperTown-*.js` (`257.61 KB`), `vendor-three-*.js` (`860.19 KB` / `231.20 KB` gzip), plus on-demand WASM decoders (`draco`, `basis`).
