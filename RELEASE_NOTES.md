# Release Notes

## v1.1.0 — Production Release — 2026-08-02

The **RS://COMMAND** portfolio is production-ready. This release covers the
full audit pass: verified content, real project links, analytics + contact
backends behind config flags, CI, accessibility fixes, and release tooling.

### ✅ Verified & Fixed

- **Project links now point at the real repositories**
  - SentinelForge AI → `CodesbyRohit/SentinelForgeAI`
  - DUGOUT v4 → `CodesbyRohit/dugout-combat-os`
  - F.R.A.M.S → `CodesbyRohit/FRAMS`
  - Zara UX Redesign → `CodesbyRohit/zara`
    (All confirmed reachable — HTTP 200.)
- **Project copy aligned with reality** — descriptions were re-checked against
  each repo's README. Notably: F.R.A.M.S is a _face-recognition attendance
  system_ (previously described as a workflow tool) and DUGOUT v4 is a
  _cricket analytics battle OS_.
- **External links verified** — GitHub, Instagram, and all repo links return
  200; LinkedIn returns its standard bot-block code (fine in browsers);
  Google Fonts CSS endpoint returns 200.
- **Social links** open in new tabs with `rel="noopener noreferrer"`
  (external links only — the mailto link stays in-tab).

### ✨ New — Integrations (all off by default)

| Feature                              | How to enable                                                     |
| ------------------------------------ | ----------------------------------------------------------------- |
| **Google Analytics 4**               | `VITE_GA4_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env`                  |
| **Contact form backend (Formspree)** | `VITE_CONTACT_PROVIDER=formspree` + `VITE_FORMSPREE_ID=<your-id>` |
| **Contact form backend (EmailJS)**   | `VITE_CONTACT_PROVIDER=emailjs` + the three `VITE_EMAILJS_*` keys |

Without config, the contact form falls back to the visitor's mail client.
The form now has client-side **validation** (inline, accessible errors),
a **honeypot** field, and a **minimum-submit-time** spam check.

### ♿ Accessibility (WCAG 2.2 AA)

- Muted text raised to **6.6:1 contrast** (`--text-muted` → `#8899b0`).
- Form errors: `aria-invalid`, `aria-describedby`, `role="alert"`, visible
  error text (not color alone).
- Existing: skip link, focus traps, `aria-current`, reduced-motion support,
  `role="progressbar"` skill bars, real labels + `autocomplete`.

### 🛡️ Security & Compliance

- MIT `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`.
- **CI (GitHub Actions):** lint (oxlint), production build, and `npm audit`
  run on every push/PR.
- `npm audit` at release time: **0 vulnerabilities**; no outdated packages.
- Secrets only via `VITE_*` env vars — `.env` is gitignored, `.env.example`
  documents the variables.

### 📦 Bundle & Performance (unchanged from 1.0.0, re-verified)

- App shell ≈ 14 kB gzipped; the 3D engine chunk (≈252 kB gz) is lazy-loaded
  after the boot sequence and pre-warmed during it.
- No 60 fps React re-renders in the 3D scene; device-tier scaling.

### 📄 Documentation

- `CHANGELOG.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `RELEASE_NOTES.md`.

---

## v1.0.0 — Cinematic rebuild — 2026-08-02

Full details in [CHANGELOG.md](./CHANGELOG.md). Summary: replaced the inherited
template with an original dark-futuristic AI Command Center for Rohit
Srivastava — boot sequence, procedural 3D energy-core hero, six HUD-styled
sections, custom cursor, tier-adaptive performance, SEO + a11y foundation.
