# Production Release Checklist

**Candidate Branch**: `feat/portfolio-release-candidate`  
**Target Branch**: `main` (requires manual PR review & approval before merge/deploy)

---

## Automated Pre-Release Gates (Verified on Candidate)

- [x] `npm ci --offline` clean install passes (`0` high/critical vulnerabilities in `npm audit --audit-level=high`)
- [x] `npm test` passes (`8 / 8` unit/invariant tests including `Achievement Evidence Registry` & GLB validation)
- [x] `npm run lint` passes (`0` warnings, `0` errors across `44` files)
- [x] `npm run format:check` passes (`prettier`)
- [x] `npm run build` succeeds (`index-*.js` `30.81 KB` gzip + `vendor-react-*.js` `59.49 KB` gzip; `0` initial Three.js / R3F preloads)
- [x] `tests/browser.mjs` passes across `Chromium 159.0`, `Firefox 159.0`, and `WebKit 27.2`
- [x] Lighthouse 3-run medians exceed targets (Desktop `100/100/100/100`, Mobile `99/100/100/100`, Mobile TBT `129 ms`, CLS <= `0.0182`)
- [x] User-approved portrait bundled as `src/assets/portrait-rohit.webp`; raw `assets/references/rohit-reference.webp` excluded from `git ls-files` and `public/`
- [x] Pending achievements held (`verificationStatus: 'pending_evidence'`, `publicVisibility: false`) in `src/data/achievementRegistry.js`

---

## Manual Release-Time Operator Actions

- [ ] **Confirm Canonical Domain**: Set `VITE_SITE_URL` build environment variable (e.g., `https://portfolio1-theta-tan.vercel.app` or verified `https://codesbyrohit.dev`) and update matching hostnames in `public/sitemap.xml` and `public/robots.txt` before production deploy.
- [ ] **Verify Live Deployment Headers**: After deploying Vercel Preview, inspect response headers (`curl -I`) to confirm `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, and `/assets/*` immutable cache headers apply as configured in `vercel.json`.
- [ ] **Physical Mobile Device Sanity Check**: Test touch drag in `#skills` Bubble Arena and sticky Town HUD on physical iOS Safari & Android Chrome (local QA used emulated mobile Chromium + desktop WebKit/Firefox touch contexts).
- [ ] **Optional 3D Character Asset**: Place an externally authored `public/models/rohit.glb` matching `CHARACTER_ASSET_SPEC` in `docs/TOWN-ASSETS.md` if replacing the procedural Little Rohit fallback inside `#town/*`.
- [ ] **Promote Verified Achievements Only With Proof**: Only flip `verificationStatus` / `publicVisibility` in `src/data/achievementRegistry.js` when an organizer URL or approved public record is attached.
