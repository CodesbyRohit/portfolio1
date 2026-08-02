# Contributing to RS://COMMAND

Thanks for wanting to improve the command center. 🫡

## Getting started

```bash
npm install
npm run dev       # local dev server
npm run lint      # oxlint (0 errors expected)
npm run build     # production build → dist/
npm run validate  # lint + build
```

## Code of conduct

Be respectful. This is a personal portfolio — the goal is a polished,
accessible, performant showcase. No spam, no malicious code.

## How to contribute

1. **Fork** the repo and create a branch: `git checkout -b feat/your-feature`.
2. **Make focused changes.** Prefer small PRs; refactor instead of rewriting.
3. **Follow the architecture** — see [ARCHITECTURE.md](./ARCHITECTURE.md):
   - Content lives in `src/data/*` (typed via JSDoc — keep it that way).
   - Design tokens live in both `src/index.css` (`:root`) **and**
     `src/styles/_variables.scss` — keep them in sync.
   - New 3D dependencies must stay inside the `three-core` manual chunk.
   - New sections: add the id to `src/data/navigation.js`, then a `<section>`
     with `scroll-margin-top` covered by the `.section` class.
4. **Keep it accessible** (WCAG 2.2 AA): real labels, keyboard-usable
   controls, `aria-current`/`aria-*` as appropriate, and never rely on color
   alone. Respect `prefers-reduced-motion`.
5. **Never commit secrets.** Integrations are enabled via `VITE_*` env vars
   (see `.env.example`) — never hardcode keys.
6. **Validate before pushing:**
   ```bash
   npm run validate   # lint + build must pass
   npm run preview    # sanity-check the production bundle locally
   ```
7. **Update docs** if you change behavior: `CHANGELOG.md` (add under an
   "Unreleased" section), and `ARCHITECTURE.md` / `RELEASE_NOTES.md` where
   relevant.

## Pull request checklist

- [ ] `npm run validate` passes (lint 0/0 + build)
- [ ] No console errors in the browser on `npm run preview`
- [ ] Mobile menu, skip link, and keyboard nav still work
- [ ] No secrets/keys added
- [ ] Content copy is professional and factually accurate (this is a resume)

## Adding your own section

The fastest path: add data to `src/data/`, build a section in `src/sections/`
following an existing one, add its SCSS in `src/styles/sections/`, register it
in `main.scss` and `navigation.js`, then memoize it in `App.jsx` if it doesn't
consume context.
