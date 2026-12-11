# Accessibility Audit Report (Phase III)

**Standard**: WCAG 2.1 Level A / AA + Keyboard & Reflow Manual Verification  
**Browser Tooling**: Playwright + `axe-core@4.14.1` (`Chromium 159.0.8154.58`), plus cross-browser functional validation (`Firefox 159.0`, `WebKit 27.2`).

---

## Summary Result

- **Automated `axe-core` WCAG 2.0/2.1 A & AA Violations**: **`0`** across all 9 audited views (`desktop 1440px`, `desktop 1920px`, `ultrawide 2560px`, `laptop 1024px`, `tablet 768px`, `mobile 390px`, `mobile-narrow 360px`, `#case/blastradius` modal, and `#town/gate` 3D view).
- **Important Caveat**: Zero `axe` violations do not by themselves prove WCAG conformance; therefore, the manual and functional checks below were also executed.

---

## Manual & Automated Checks Performed

1. **Keyboard Navigation & Focus Restoration**:
   - Verified skip link (`Skip to main content` -> `#main`), logical focus progression, `<dialog>.showModal()` keyboard trapping, `Escape` closing, and focus restoration to the opener element (`App.jsx` / `Dialog.jsx`).
   - **Bug Caught & Fixed (P1)**: Previously, `Dialog` used `key={modal}` which unmounted `<dialog>` when switching project tabs inside `#case/*`. Changed to `key="case-dialog"` for case modals and asserted `document.activeElement.getAttribute('role') === 'tab'` after tab switches in `tests/browser.mjs`.
   - Verified Arrow-key navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`) across both `JourneyTimeline` and `TechPlayground` physics bubbles.
2. **Heading Hierarchy & Landmarks**:
   - One top-level `<h1>` (`"Building software that matters."`), semantic `<header>`, `<nav>`, `<main>`, `<article>`, and `<footer>`.
   - **Bug Caught & Fixed (P2)**: Fixed `Profile` inside printable résumé modal rendering a duplicate `<h1>` beneath dialog heading `<h2>` (`MainHeading = printable ? 'h2' : 'h1'`).
3. **Color Contrast**:
   - Verified `--cobalt-ink: #1e40af` on warm ivory (`#faf6ec`) and `--ink: #101729` inside `.town-stage` (`tour.css`), resolving low-contrast light text inheritance.
4. **200% Zoom & Narrow Reflow (`360px` & `640×450`)**:
   - Verified `scrollWidth <= innerWidth + 1` at `360×800`, `390×844`, and `640×450` (`200%` zoom emulation at `1280px` desktop scale).
5. **Accessible Alternatives & Reduced Motion**:
   - `TechPlayground` provides a one-click `Accessible list view` toggle rendering structured keyboard-accessible cards.
   - 3D _Developer Town_ includes a full illustrated + text fallback (`Switch to illustrated view` and automatic WebGL-unavailable fallback) and static HTML passport/case modals.
   - `prefers-reduced-motion: reduce` disables Hero parallax, doorway scroll scaling (`--gate-open: 1`), bubble RAF motion, orbital CSS transitions, and smooth scrolling.
6. **Printable Résumé**:
   - Verified `@media print` rules isolate `dialog[open]` content cleanly and verified `Print or save PDF` invokes `window.print()`.
