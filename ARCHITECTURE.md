# Architecture

How the **RS://COMMAND** portfolio is built, why it's structured this way, and where to make changes safely.

---

## 1. Tech Stack

| Layer     | Choice                                                               | Why                                                        |
| --------- | -------------------------------------------------------------------- | ---------------------------------------------------------- |
| Build     | Vite 8                                                               | Instant dev server, first-class code splitting             |
| UI        | React 19                                                             | Concurrent rendering, lazy/Suspense primitives             |
| 3D        | Three.js + @react-three/fiber 9 + drei + @react-three/postprocessing | Procedural scene, no image assets                          |
| Animation | Framer Motion 12                                                     | Declarative variants + `MotionConfig reducedMotion="user"` |
| Styling   | SCSS (Sass)                                                          | Design-token system with mixins                            |
| Lint      | oxlint                                                               | Fast, catches rules-of-hooks / fast-refresh issues         |

There is **no state library** (no Redux/Zustand) — two lightweight React Contexts cover the app's needs.

---

## 2. High-Level Data Flow

```
main.jsx
  └─ <StrictMode><App/></StrictMode>
       └─ <MotionConfig reducedMotion="user">   ← respects OS motion pref
            └─ <PerformanceProvider>             ← device tier → 3D quality
                 └─ <AppProvider>                ← boot state, scroll-spy, nav
                      └─ <AppContent>
                           ├─ <MetaManager/>     ← <title>/meta per section
                           ├─ <BootSequence/>    ← cinematic intro → finishBoot()
                           ├─ <Navigation/>      ← scroll-to + mobile menu
                           ├─ <main>             ← Hero, About, Journey, Skills, Projects, Contact
                           └─ <Footer/>
```

**Boot flow:** `BootSequence` animates → calls `finishBoot()` → `AppContext.bootComplete` flips → `Hero` mounts the lazy 3D scene, the nav slides in, and the hero content staggers in.

---

## 3. Contexts

### `PerformanceContext` (`src/context/`)

Detects a device tier **once** on mount:

- `HIGH` — dpr `[1,2]`, antialias, full particles, postprocessing
- `MEDIUM` — dpr `[1,1.5]`, reduced particles
- `LOW` — dpr `[0.8,1]`, no antialias, 30% particles, **no effects**

Detection inputs: UA (mobile), `navigator.hardwareConcurrency ≤ 4`, `navigator.deviceMemory ≤ 4`. Exposes `settings` (from `performanceConfig.js`) and `downgradeTier()` for future runtime fallbacks.

### `AppContext` (`src/context/AppContext.jsx`)

- `bootComplete` / `finishBoot()` — boot-sequence gate
- `activeSection` + scroll-spy (rAF-throttled `scroll` listener)
- `menuOpen` / `setMenuOpen` — mobile menu
- `reducedMotion` — OS `prefers-reduced-motion` (drives BootSequence + CustomCursor)
- `scrollTo(id)` — smooth-scroll to a section, closes the menu

The context `value` is `useMemo`-d so consumers only re-render on actual state changes.

---

## 4. The 3D Scene (`src/components/canvas/EnergyCoreScene.jsx`)

**Performance-critical design: no React state inside the render loop.**

- `useSceneMouse()` keeps the normalized pointer in a **mutable ref**, lerped inside `useFrame`. Nothing calls `setState` per frame, so React renders the scene **once**; animation runs entirely in the GPU/render loop. (This was the biggest perf fix in v1.1.0.)
- Sub-scenes (`EnergyCore`, `OrbitRings`, `ParticleField`) are `React.memo`-wrapped.
- Everything is **procedural**: icosahedron geometry + `meshBasicMaterial` (unlit), drei `Grid`, and a `Float` wrapper. Zero textures → zero asset downloads.
- `EffectComposer` (Bloom + Vignette) renders **only** on tiers with `effects: true`.
- The whole module is **lazy-loaded** by `Hero` and **pre-warmed** during the boot sequence (see `Hero.jsx`).
- The `<Canvas>` is decorative (`aria-hidden` wrapper); a CSS spinner fallback shows while the chunk loads.

**Tuning knobs:** particle base count (2200) and tier multipliers live in `performanceConfig.js` + `EnergyCoreScene.jsx`.

---

## 5. Sections & Content

**Content is data-driven and typed.** Every section reads from `src/data/*`, which are annotated with JSDoc `@type` contracts from `src/types.js`:

| Module     | Renders                                            | Data file                                    |
| ---------- | -------------------------------------------------- | -------------------------------------------- |
| `Hero`     | Intro, typewriter roles, stats, 3D canvas          | `profile`                                    |
| `About`    | Terminal-style bio, highlights, identity ring      | `profile`                                    |
| `Journey`  | Mission timeline (5 phases)                        | `timeline`                                   |
| `Skills`   | 4 skill divisions + tool cloud                     | `arsenal`, `tools`                           |
| `Projects` | Featured project + grid                            | `featuredProject`, `projects`                |
| `Contact`  | CTA cards, socials, form (mailto), future channels | `socials`, `futureChannels`, `profile.email` |
| `Footer`   | Brand, nav, socials                                | `socials`                                    |

**Section IDs** (`#hero #about #journey #skills #projects #contact`) are the single source of truth for scroll-spy and nav (`src/data/navigation.js`).

---

## 6. Styling System

SCSS with `@use` modules (no `@import`):

```
src/styles/
├── _variables.scss      # design tokens (colors, fonts, radii, z-index, breakpoints)
├── _mixins.scss         # glass, metallic, neon-text, hud-corners, grid-bg, scanlines, focus-ring, media mixins
├── _base.scss           # reset, body, buttons, skip-link, reduced-motion safety net
├── main.scss            # entry — @use's everything in order
├── components/          # boot, navigation, cursor, sectionHeading
└── sections/            # hero, about, journey, skills, projects, contact, footer
```

- **Design tokens are duplicated** between CSS custom properties (`src/index.css` `:root`) and SCSS variables (`_variables.scss`) — CSS vars are used for runtime theming in inline styles; SCSS vars for compile-time values. **Keep them in sync.**
- **Responsiveness:** breakpoints via `@include mobile/tablet/desktop/wide` mixins; grids collapse (4→2→1, 3→2→1, 2→1) at tablet/mobile widths. Hero HUD labels hide on mobile.
- **Reduced motion:** handled per-component (`@include reduced-motion`) **plus** a global `*` safety net in `_base.scss`; Framer Motion gets `MotionConfig reducedMotion="user"`.

---

## 7. Hooks (`src/hooks/`)

| Hook              | Purpose                                                          |
| ----------------- | ---------------------------------------------------------------- |
| `useTypewriter`   | Cycling type/delete effect; `active` gate + `startDelay`         |
| `useInView`       | IntersectionObserver wrapper; `once`/`threshold`/`rootMargin`    |
| `useDocumentMeta` | Per-section `<title>` (meta description stays constant)          |
| `useDeviceDetect` | `isTouch` / `isFinePointer` / `isMobile` from media queries + UA |

---

## 8. Performance & Bundling

- **Code splitting:** `manualChunks` in `vite.config.js` → `three-core` (three + r3f + postprocessing, lazy) and `vendor` (react + framer-motion). The app shell stays ~15 kB gzipped.
- **Lazy loading:** `Hero` lazy-imports the scene; prefetch during boot makes the reveal instant.
- **Tiering:** DPR, particles, postprocessing scale with device tier.
- **No-60fps-re-renders:** ref-based mouse (see §4).
- **Fonts:** loaded via `<link>` with `preconnect` + `display=swap` (no CSS `@import`).

**If you add a 3D dependency**, keep it inside the `three-core` chunk condition so it stays lazy.

---

## 9. SEO & Metadata

- `index.html`: full meta set, canonical, OG + Twitter (absolute PNG), JSON-LD `Person` + `WebSite`.
- `public/robots.txt` — allows crawlers incl. AI crawlers; sitemap reference.
- `public/sitemap.xml` — single-URL site.
- `useDocumentMeta` updates `<title>` per active section.
- `<noscript>` fallback content for crawlers/users without JS.

> ⚠️ All canonical/OG/sitemap URLs use `https://codesbyrohit.github.io/portfolio/`. If you deploy elsewhere, update `index.html`, `public/sitemap.xml`, `public/robots.txt` (and regenerate the social image URL reference).

---

## 10. Accessibility Checklist (implemented)

- Skip-to-content link → `#main` (focusable)
- Semantic landmarks: `<header>` (nav), `<main>`, `<footer>`, `<nav aria-label>`
- `aria-current` on active nav/footer links; `aria-expanded`/`aria-controls` on the menu burger
- Focus-trapped mobile menu with Escape-to-close + focus restore
- `:focus-visible` ring on all interactive elements
- `prefers-reduced-motion` respected everywhere (JS + CSS + Framer)
- Form: real labels (`htmlFor`), `autocomplete`, `aria-describedby`
- Progress bars expose `role="progressbar"` semantics
- Decorative visuals (`aria-hidden`), live text alternatives for the typewriter (`aria-label`)

---

## 11. Typing & Future TypeScript Migration

The project is plain JavaScript with a **type contract layer**:

- `jsconfig.json` gives editors/TS-language-server full project context (`@/*` alias, DOM libs).
- `src/types.js` holds JSDoc `@typedef`s; data modules reference them via `@type {import('./types.js').Profile}`.

**To migrate to TypeScript (incremental, low-risk):**

1. Rename `src/types.js` → `src/types.ts` and convert each `@typedef` to an `interface`.
2. Rename data files `.js` → `.ts`; the `@type` annotations become direct types (drop the annotations).
3. Rename components `.jsx` → `.tsx`; add `@types/react` (already installed), `typescript`, and `tsc --noEmit` as a check script.
4. Increase `jsconfig`/`tsconfig` strictness gradually (`strict: true` last).

---

## 12. Where to Make Changes

| You want to…                | Go to                                                          |
| --------------------------- | -------------------------------------------------------------- |
| Change copy/bio/socials     | `src/data/profile.js`                                          |
| Add a project               | `src/data/projects.js` (+ optional `FeaturedProject` entry)    |
| Change skills/proficiencies | `src/data/skills.js`                                           |
| Change the timeline         | `src/data/journey.js`                                          |
| Reorder nav                 | `src/data/navigation.js`                                       |
| Change colors/fonts         | `src/index.css` (`:root`) **and** `src/styles/_variables.scss` |
| Change 3D quality           | `src/context/performanceConfig.js` + `EnergyCoreScene.jsx`     |
| Change boot text            | `src/components/ui/BootSequence.jsx` (`BOOT_LINES`)            |
| Change the deploy URL       | `index.html`, `public/sitemap.xml`, `public/robots.txt`        |
