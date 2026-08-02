# RS://COMMAND — Rohit Srivastava Portfolio

An interactive **AI Command Center** portfolio built with React 19, Three.js (React Three Fiber + drei + postprocessing), Framer Motion, and SCSS.

> A cinematic, dark-futuristic portfolio experience for **Rohit Srivastava** — Software Engineer, AI Builder & Open Source Contributor.

![React](https://img.shields.io/badge/React-19-38bdf8) ![Three.js](https://img.shields.io/badge/Three.js-0.185-black) ![Vite](https://img.shields.io/badge/Vite-8-purple) ![Framer Motion](https://img.shields.io/badge/Framer%20Motion-12-blue)

---

## ✨ Experience

- **Cinematic boot sequence** — "Initializing System… Scanning Identity… Authentication Successful" before revealing the operator.
- **Procedural 3D hero** — an animated energy core with particle field, orbit rings, and grid floor. Bloom & vignette via postprocessing. **No image assets** — everything is generated in code and tier-adaptive (HIGH / MEDIUM / LOW devices).
- **HUD-styled sections** with individual visual identities:
  - `SEC-02 // AI LABORATORY` — About (terminal-style bio)
  - `SEC-03 // MISSION CONTROL` — Journey timeline
  - `SEC-04 // TECH ARSENAL` — Skills with animated progress bars
  - `SEC-05 // PROJECT VAULT` — Featured project + grid
  - `SEC-06 // CONTACT COMMAND CENTER` — Channels + form
- **Custom HUD cursor**, scanlines, vignette, glassmorphism, neon glow.
- **Accessibility** — skip link, focus traps, `aria-current` nav, `prefers-reduced-motion` support, keyboard-friendly.

## 🚀 Quick Start

```bash
npm install
npm run dev       # start dev server
npm run build     # production build → dist/
npm run preview   # preview production build
npm run lint      # oxlint
```

## 📁 Structure

```
src/
├── components/
│   ├── canvas/EnergyCoreScene.jsx   # lazy-loaded 3D hero (tier-aware)
│   └── ui/                          # BootSequence, Navigation, CustomCursor, SectionHeading
├── context/                         # PerformanceContext (device tiers), AppContext (boot/nav)
├── data/                            # profile, projects, skills, journey, navigation (typed via JSDoc)
├── hooks/                           # useTypewriter, useInView, useDocumentMeta, useDeviceDetect
├── sections/                        # Hero, About, Journey, Skills, Projects, Contact, Footer
├── styles/                          # SCSS design tokens + per-component/section styles
└── types.js                         # JSDoc type contracts for the data layer
```

## 📚 Documentation

- [CHANGELOG.md](./CHANGELOG.md) — every modification, versioned
- [ARCHITECTURE.md](./ARCHITECTURE.md) — how the codebase is organized and why
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Vercel, Netlify & GitHub Pages guides

## 🎯 Performance

- Main app shell is ~15 kB gzipped; the heavy 3D chunk is lazy-loaded only after the boot sequence and pre-warmed during it.
- Device-tier detection (navigator.hardwareConcurrency / deviceMemory / UA) tunes DPR, particle count, and postprocessing.
- Zero 60 fps React re-renders in the 3D scene — mouse parallax is ref-based inside the render loop.
- SEO: semantic HTML, JSON-LD Person/WebSite schema, Open Graph + Twitter cards (PNG image), sitemap, robots.txt (incl. AI crawlers).
