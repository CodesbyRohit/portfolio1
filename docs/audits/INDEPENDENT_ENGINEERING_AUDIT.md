# Independent Engineering Audit — Phase III Release Candidate

**Target Repository**: `https://github.com/CodesbyRohit/portfolio1`  
**Audited Baseline**: `feat/cinematic-creative-excellence` (`32a32e5`)  
**Release Candidate Branch**: `feat/portfolio-release-candidate`  
**Audit Scope**: Architecture, bundle isolation, performance regression, security, SEO/domain configuration, accessibility, cross-browser verification, and provenance integrity.

---

## Executive Summary

The prior Phase II implementation established strong visual polish, an `Achievement Evidence Registry`, zero `axe` WCAG violations, and Chromium/Firefox/WebKit test scaffolding. However, independent inspection of production build artifacts and Chrome DevTools / Lighthouse traces uncovered **one P0 bundle-isolation breach** and **three P1 engineering issues**:

1. **[P0] Preload & execution of 3D React/Three.js vendor code on `/`**: Despite the previous assertion that 3D libraries were lazy-loaded only on `#town/*`, `dist/index.html` preloaded `vendor-r3f` (`236.88 KB` gzip / `891.79 KB` raw), spending `154.1 ms` main-thread script evaluation on `/`. Caused by `src/hooks/useTown.js` importing `../world/glbHelpers.js` (`three`) while statically imported by `App.jsx`, combined with Rolldown merging `react` + `@react-three/fiber` internals (`its-fine`) into `vendor-r3f`.
2. **[P1] Mobile TBT regression (`224 ms` median vs `140 ms` in Phase I)**: Caused by the `vendor-r3f` main-thread evaluation (`93 ms` long task), ` techPlayground` synchronous `30`-pass collision packing during mount, synchronous DOM `transform` writes, and an idle 60 Hz `requestAnimationFrame` callback polling every frame offscreen.
3. **[P1] Modal dialog tab-switch remounting & missing `rel="noopener noreferrer"` in legacy profile views**: Switching project tabs inside `#case/*` changed `Dialog`'s React `key={modal}`, unmounting and reopening native `<dialog>` and stealing keyboard focus from the clicked tab. External links inside `src/components/Profile.jsx` lacked `target="_blank" rel="noopener noreferrer"`, and the printable modal profile rendered an invalid nested `<h1>` inside `<dialog>`.
4. **[P1] Shallow browser resource-isolation test**: `tests/browser.mjs` checked only `!url.includes('DeveloperTown')`, allowing `vendor-r3f` (`891 KB`) to pass undetected.

All P0 and P1 findings were fixed, verified via `npm ci --offline`, `npm test`, `oxlint`, `prettier --check`, `npm audit --audit-level=high`, Playwright (`Chromium 159.0`, `Firefox 159.0`, `WebKit 27.2`), and 3-run median Lighthouse audits (**Desktop `100/100/100/100`**, **Mobile `99/100/100/100`**, Mobile TBT **`129 ms`**).

---

## Findings Ranked by Severity

| ID     | Severity | Finding & Evidence                                                                                                                                                                              | Status                                                                                                                                       |
| ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `F-01` | **P0**   | `dist/index.html` preloaded `vendor-r3f` (`236.88 KB` gzip) on `/` via `useTown.js -> glbHelpers.js -> three` + Rolldown shared chunk merge.                                                    | **Fixed** (`src/world/useGlbCharacterAsset.js`, `vite.config.js` `vendor-react` split)                                                       |
| `F-02` | **P1**   | Mobile median TBT `224 ms` due to `vendor-r3f` bootup (`154 ms`), offscreen 60 Hz RAF polling, and `30`-pass synchronous mount collision loop in `TechPlayground.jsx`.                          | **Fixed** (`rootMargin: '250px'` RAF start/stop, `useMemo` initial transform, `12`-pass grid settle)                                         |
| `F-03` | **P1**   | `Dialog` unmounted when switching tabs (`key={modal}`); `Profile.jsx` external URLs missed `rel="noopener noreferrer"`; test check ignored `vendor-three`/`vendor-r3f` network/preload entries. | **Fixed** (`case-dialog` key, `noopener noreferrer`, strengthened Playwright assertions)                                                     |
| `F-04` | **P2**   | `Profile` inside printable modal rendered nested `<h1>` beneath dialog `<h2>`.                                                                                                                  | **Fixed** (`MainHeading = printable ? 'h2' : 'h1'`)                                                                                          |
| `F-05` | **P2**   | Intended domain `codesbyrohit.dev` is hardcoded in static SEO artifacts (`sitemap.xml`, `robots.txt`) without confirmed DNS ownership.                                                          | **Documented & Mitigated** (`VITE_SITE_URL` build injection in `vite.config.js`; static file update tracked in `RELEASE_CHECKLIST.md`)       |
| `F-06` | **P2**   | Hash-based project case routes (`#case/<id>`) limit individual URL social unfurling compared to path routes (`/work/<id>`).                                                                     | **Accepted Trade-off** (Mitigated by `<noscript>` static SSR-like summary, Person JSON-LD, and full visible museum summaries in DOM `#work`) |
| `F-07` | **P3**   | Missing attached reference video prevented direct frame-by-frame timing comparison; optional 3D `Developer Town` still uses procedural Little Rohit pending `public/models/rohit.glb`.          | **Documented Honestly**                                                                                                                      |

---

## SEO & Discoverability Review

- **Domain Readiness**: `vite.config.js` now replaces `https://codesbyrohit.dev` during HTML transform via `process.env.VITE_SITE_URL`, while `docs/RELEASE_CHECKLIST.md` flags updating `public/sitemap.xml` and `public/robots.txt` prior to production DNS cutover or preview domain stabilization.
- **Crawler Visibility**: `<noscript>` static profile (`scripts/static-profile.js`), Schema.org `Person` JSON-LD, Open Graph (`summary_large_image` + `town-postcard.jpg`), semantic `<main>` / `<article>` / heading hierarchy, and full inline project summaries/architecture sections in `#work` remain directly indexable without interacting with `#case/*` modals.
- **Hash Modal Trade-Off**: Hash routing keeps client deployments zero-config across GitHub Pages/Vercel without server rewrite edge cases for deep assets, at the expense of per-case-study Open Graph cards. Left as hash routing intentionally to avoid destabilizing optional 3D routes and offline shareability.

---

## Reference Video Note

No reference video file (`*.mp4`, `*.webm`, `*.mov`) was present in the repository, attachments, or environment media directories. Therefore, no fabricated video frame comparisons are claimed.

---

## Release Recommendation

**GO for Preview Deployment** on `feat/portfolio-release-candidate` (do not merge to `main` or promote to production apex domain until final human visual sign-off and `VITE_SITE_URL` / DNS confirmation).
