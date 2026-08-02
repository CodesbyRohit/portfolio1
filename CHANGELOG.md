# Changelog

All notable changes to the **RS://COMMAND** portfolio are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · Versioning: [SemVer](https://semver.org/).

---

## [1.3.0] — 2026-08-02 — Final pre-publication audit

### Added

- **Skippable boot sequence** — click anywhere, Escape, or a visible SKIP button; reduced-motion path shortened to ~1.4s. `BootSequence.complete()` is a single idempotent path.
- **Résumé CTA** — Hero gains a "View Résumé" button driven by `siteConfig.resume.url` (`VITE_RESUME_URL`; defaults to LinkedIn until a PDF is provided).
- **FINAL_AUDIT.md** — full 40-category staff review, portfolio comparison, before/after, scores, GO/NO GO.

### Performance

- **3D scene now pauses** — `frameloop="never"` when the hero scrolls out of view (IntersectionObserver), the tab is hidden (visibilitychange), or the user prefers reduced motion.
- **Google Fonts stylesheet is non-blocking** (`media="print"` + `onload` pattern + noscript fallback) and trimmed of unused 300 weights.
- **iOS scroll repaint** — `background-attachment: fixed` scoped to non-mobile via the `mobile` breakpoint.

### Accessibility

- **Single `inert` boundary around Navigation + main during boot** — keyboard focus can no longer land on nav buttons hidden under the boot overlay.
- `scrollTo`/`scrollIntoView` now use `behavior: auto` for reduced-motion users (and the stale-closure dep array was fixed).
- Hero 3D canvas is `aria-hidden` (decorative) instead of announced via `role="img"`.
- `og:image:alt` added.

### Robustness

- **`SceneBoundary` error boundary + `supportsWebGL()` check** around the R3F canvas — a WebGL failure degrades to the static CSS hero instead of blanking the app.
- Fixed an untracked nested timeout in the reduced-motion boot path (leak).

## [1.2.0] — 2026-08-02 — Production release audit

### Verified (against live data)

- **Project cards now point at the real repositories**: SentinelForge AI → `CodesbyRohit/SentinelForgeAI`, DUGOUT v4 → `CodesbyRohit/dugout-combat-os`, F.R.A.M.S → `CodesbyRohit/FRAMS`, Zara UX Redesign → `CodesbyRohit/zara`. All confirmed reachable (HTTP 200).
- **Project copy corrected against each repo's README**: F.R.A.M.S is a _Face-Recognition Attendance Management System_ (was misdescribed as a workflow tool); DUGOUT v4 is a _cricket-analytics battle OS_; SentinelForge AI is a static, client-side LLM security-intelligence console.
- **External links checked**: GitHub/Instagram/fonts 200; LinkedIn returns its standard bot-block (999) — fine in browsers.
- **Dependencies**: `npm audit` 0 vulnerabilities; `npm outdated` empty (all current); no duplicate packages.

### Added

- **GA4 analytics** behind a flag: `src/components/ui/Analytics.jsx` + `src/config/site.js`; enabled only when `VITE_GA4_MEASUREMENT_ID` is set. Disabled builds ship zero analytics bytes.
- **Configurable contact backend**: validation (name ≥2, valid email, message ≥10), honeypot field, minimum-submit-time spam check, inline accessible errors (`aria-invalid`, `aria-describedby`, `role="alert"`), and provider routing — Formspree (`VITE_FORMSPREE_ID`) or EmailJS (three `VITE_EMAILJS_*` keys) via fetch; falls back to `mailto:` when unconfigured. Loading / success / error states with `aria-live` status.
- **GitHub Actions** (`.github/workflows/ci.yml`): lint (oxlint), production build (+ artifact), and `npm audit --audit-level=high` on push/PR.
- **Repo meta files**: `RELEASE_NOTES.md`, `SECURITY.md`, `LICENSE` (MIT), `CONTRIBUTING.md`, `.editorconfig`, `.prettierrc`, `.env.example`.

### Fixed (accessibility)

- `--text-muted` raised `#64748b` → `#8899b0` (4.0:1 → **6.6:1**, WCAG 2.2 AA).

### Housekeeping

- `.gitignore` audit: `.env*` (with `!.env.example`), prettier/vite caches, Windows thumbnails.
- `package.json`: added `validate`, `audit`, `format` scripts and `engines.node >=18`.
- Removed empty `temp-itom/` directory.
- Installed `prettier` 3.9.6 (devDependency) so `npm run format` works; repo normalized to Prettier style.
- Contrast fixes (WCAG 2.2 AA): "soon" future-channel chips and form `::placeholder` text raised to 6.6:1.

---

## [1.1.0] — 2026-08-02 — Senior engineering review pass

### Performance

- **Eliminated ~60 fps React re-renders in the 3D scene.** `useMouseParallax` (state-based, `setState` every animation frame) was replaced with a ref-based `useSceneMouse` tracker. Pointer position now lives in a mutable ref, lerped inside `useFrame` (the render loop), so the entire scene tree renders **once** on mount instead of every frame.
- **Memoized 3D sub-components** (`EnergyCore`, `OrbitRings`, `ParticleField`) with `React.memo` so the scene root can never cascade re-renders into its children.
- **Isolated document-title syncing.** `useDocumentMeta` moved into a dedicated `MetaManager` component so scroll-spy `activeSection` changes re-render only the meta manager + nav, not the whole `<main>` subtree.
- **Memoized static sections** (`About`, `Journey`, `Skills`, `Projects`, `Contact`, `Footer`) with `React.memo` — they never re-render on context changes.
- **Pre-warmed the 3D chunk during the boot sequence** (a bare `import()` fires on mount), so the lazy-loaded Three.js scene is already in the module cache when the boot finishes — no network stall at reveal.
- **Removed render-blocking font `@import`** from `src/index.css`; Google Fonts now load via `<link rel="stylesheet">` in `<head>` with existing `preconnect` hints (parallel, non-blocking, `display=swap`).
- **`vite.config.js`**: removed dead `gsap`/`lucide` `manualChunks` conditions (packages no longer installed), added `chunkSizeWarningLimit: 1000` (the intentionally large lazy 3D chunk), added `@` → `src` alias (shared with `jsconfig.json`).

### Animation smoothness

- Added a **global `prefers-reduced-motion` safety net** in `_base.scss` (`.001ms` durations) so any CSS animation/transition not already covered by per-component blocks is neutralized for reduced-motion users.

### Accessibility & keyboard navigation

- Added a **skip-to-content link** (`.skip-link`, visually hidden until focused) targeting `#main`; `<main id="main" tabIndex={-1}>` now receives focus so keyboard users jump straight past the boot/nav.
- **`aria-current="true"`** on the active section in desktop nav, mobile nav, and footer nav.
- **Removed `dangerouslySetInnerHTML`** from `SectionHeading`; it now accepts React nodes (`title={<>About the <em>Operator</em></>}`), eliminating an unsafe/flagged pattern and making the API type-friendly.
- **Contact form**: explicit `id`/`htmlFor` label pairs, `autocomplete="name"` / `autocomplete="email"`, and `aria-describedby` linking the message field to its explanatory note.
- **Skill bars**: `role="progressbar"` with `aria-valuemin/valuemax/valuenow`; the fill is `aria-hidden` so screen readers announce the label + percentage once.
- Mobile touch polish: `touch-action: manipulation` (no double-tap zoom delay) and `-webkit-tap-highlight-color: transparent` on controls.

### SEO

- **Social images now absolute + PNG**: `og:image` / `twitter:image` point to `…/og-image.png` (generated from the SVG via headless Chrome at 1200×630) with `og:image:width/height/type` and `og:locale` added. SVG og:image is unsupported by most crawlers.
- Fonts load via `<link>` (see Performance) — faster, crawlable FOUT-free path.
- `Person` JSON-LD now includes `image`.

### Loading states

- **Hero 3D Suspense fallback**: a CSS "VISUAL CORE // LOADING" spinner (`.hero__canvas-loading`) renders instead of a blank `null` while the lazy chunk loads.

### Dead code removed

- `src/data/hackathons.js` — never imported by any component (restorable from git).
- `profile.resumeHighlights` — unused data block.
- `src/hooks/useMouseParallax.js` — unused after the ref-based scene rewrite (restorable from git).
- Stale `manualChunks` conditions (gsap/lucide) in `vite.config.js`.

### Typing / maintainability

- Added **`jsconfig.json`** (editor type-checking config, `@/*` path alias, DOM/ES2022 libs).
- Added **`src/types.js`** — JSDoc `@typedef` contracts for `Profile`, `Social`, `Project`, `FeaturedProject`, `SkillDivision`, `TimelinePhase`, `NavSection`; all data modules now annotate exports with `@type {import('./types.js').X}`. Full TS migration is now a mechanical rename (see `ARCHITECTURE.md`).
- `README.md` rewritten to reflect reality (removed GSAP badge/claims and the unimplemented `assemble` easter-egg claim).

### Copyright & compliance

- Full scan for inherited template assets (Mariya Ansari paper-corridor names, Marvel references, image assets): **clean**. The only pattern hit was `author` containing `thor` — a false positive.

---

## [1.0.0] — 2026-08-02 — Cinematic rebuild ("AI Command Center")

### Identity

- Replaced the inherited **Mariya Ansari "ITom" paper-sketchbook 3D corridor** portfolio (her name, projects, Polish paper textures) with an original **dark-futuristic AI Command Center** for **Rohit Srivastava** — per the approved "new cinematic build on the existing stack" direction. All inherited source/assets removed; recoverable via the original git commit.

### Architecture (preserved patterns)

- Kept the existing Vite 8 + React 19 + R3F + drei + postprocessing + SCSS stack.
- Preserved the context pattern (`PerformanceContext` device tiers), data-driven content (`src/data/*`), SCSS design-token system, lazy loading, and `useDocumentMeta` SEO hook.
- Added `AppContext` (boot state, scroll-spy, navigation), hooks `useTypewriter`, `useInView`, `useDeviceDetect`.

### Experience

- **Boot sequence**: `INITIALIZING SYSTEM → SCANNING IDENTITY → AUTHENTICATION SUCCESSFUL → ROHIT SRIVASTAVA` with terminal typing and identity reveal, then a cinematic fade (respects reduced motion).
- **Procedural 3D hero**: double-icosahedron energy core, orbit rings, ~2,200-particle field, grid floor, bloom + vignette. Zero image assets.
- **Six sections** with distinct HUD identities (Engineering Command, AI Laboratory, Mission Control, Tech Arsenal, Project Vault, Contact Command Center) + footer.
- **Custom HUD cursor** (fine-pointer devices only), scanlines, vignette, glassmorphism, neon glow.
- Content fully rewritten for Rohit: RGIT Mumbai, GSSoC Ambassador/Contributor, Google Product Expert, MongoDB AI Badge, Nexus/Social Summer of Code, Frontend Arena, SentinelForge AI, DUGOUT v4, F.R.A.M.S, Zara UX Redesign.

### Performance

- Main app ~15 kB gzipped; heavy `three-core` chunk lazy-loaded after boot.
- Tier detection (HIGH/MEDIUM/LOW) drives DPR, particle counts, postprocessing.
- Accessibility: focus-visible rings, focus-trapped mobile menu, reduced-motion handling, ARIA labels.

### SEO & platform

- Rewrote `index.html` (meta, OG/Twitter, JSON-LD Person + WebSite), `robots.txt` (incl. AI crawlers), `sitemap.xml`, custom `favicon.svg`, `og-image.svg`; Netlify `_headers` (security + immutable asset caching) and `_redirects` (SPA fallback).

### Notes / known items

- Canonical URLs, sitemap and social image URLs use the default GitHub Pages origin `https://codesbyrohit.github.io/portfolio/` — update in `index.html`, `public/sitemap.xml`, `public/robots.txt` and `public/_redirects`-related assets if deploying elsewhere (see `DEPLOYMENT.md`).
- The supplied resume did not arrive with the original brief; content was authored from the brief's stated achievements. Verify every claim against the real resume before launch (see final review notes).
