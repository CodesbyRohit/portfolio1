# Town slice verification

## Browser checks

Run `npm run preview -- --host 127.0.0.1 --port 4173`, then `node tests/browser.mjs`. This script uses the locally installed Chrome and QA packages in `.qa`. It checks the landing page at desktop, tablet and mobile sizes, the professional mode, printable profile, dialog behavior, accessible names, responsive overflow, three town stops, local passport persistence, direct links, canvas continuity and renderer fallback. Screenshots and `checks.json` are saved under `.qa/results`, which Git ignores.

Browser 159 on Windows. The current browser suite passed with no browser exceptions, no horizontal viewport overflow, and no axe WCAG 2.1 A/AA findings in desktop, tablet, mobile, professional, NIRNAY case and workshop views.

## Performance measurements

Lighthouse 13.6 in Chrome headless, run against the local production preview in professional mode. The environment is Windows 11 with an Intel Arc GPU and local fonts. Results: performance 100, accessibility 98, SEO 100. Largest contentful paint 0.8 s, total blocking time 0 ms, cumulative layout shift 0.008. The remaining Lighthouse accessibility point identifies a heading-order warning in the profile. Browser axe reported no WCAG A/AA violations. Recheck with a fresh Lighthouse report after changing the profile heading structure.

The development renderer was separately measured for five seconds using instanced WebGL draw calls. On this machine’s Intel Arc hardware, Chrome reported 60.1 FPS at a 1280 × 800 viewport and 60.2 FPS at a 390 × 844 viewport with device scale factor 2. The desktop framebuffer was 1280 × 629. The mobile framebuffer was 780 × 1252. These are desktop-browser viewport measurements, not a measurement on a physical phone. SwiftShader software rendering on the same desktop reports 3.7 and 6.4 FPS and is not representative of hardware-accelerated devices.

The Three.js module is about 897 kB before gzip, 241 kB after gzip. It loads only after selecting a town destination. Professional mode does not download the Three.js module. The large interactive chunk is the main remaining load-time risk for visitors who enter the town.

The renderer catches WebGL2 unavailability and WebGL context loss. Browser tests exercised both. Physical-device, mobile-network, cross-browser, screen-reader and hosted-domain checks remain outstanding.
