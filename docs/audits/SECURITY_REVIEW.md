# Security Audit Report (Phase III)

**Branch**: `feat/portfolio-release-candidate`  
**Audit Method**: Static code analysis, build-time bundle verification, `npm audit`, link-safety inspection, and response-header config review.

---

## Security Posture Summary

| Area                              | Control Implemented                                                                                                                                                                                                       | Verification Scope & Limitations                                                                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dependency Vulnerabilities**    | `npm audit --audit-level=high` (`0 vulnerabilities`)                                                                                                                                                                      | Verified against lockfile (`40` audited workspace packages after clean `npm ci`)                                                                        |
| **Content Security Policy (CSP)** | Strict `'self'` script/font/connect/object policy (`object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`) in `public/_headers` & `vercel.json`                                                                 | Verified static compatibility (self-hosted fonts & zero inline script requirements); **live Vercel edge headers require deployed preview verification** |
| **Transport & Framing Headers**   | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy: same-origin`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` | Configured in `public/_headers` and `vercel.json`; not tested against Vercel production CDN yet                                                         |
| **Portrait Asset Governance**     | User-approved portrait bundled as `src/assets/portrait-rohit.webp` for Hero/About; raw `assets/references/rohit-reference.webp` blocked in `.gitignore`, `vite`, and `tests/town.test.mjs`                                | Verified raw `assets/references/` absent from `git ls-files` and `public/`                                                                              |
| **External Link Safety**          | `target="_blank" rel="noopener noreferrer"` standardized across all portfolio sections, modals, and `Profile.jsx` views                                                                                                   | Fixed missing `noopener noreferrer` in `Profile.jsx` (`About`, `Contact`, `CaseStudy`, `Professional`)                                                  |
| **Input & Routing Hardening**     | Strict allowlist `Object.hasOwn(modalTitles, route)` in `App.jsx`; hash normalization in `decodeRoute()`; bounded canvas text (`recipient.slice(0, 22)`, `note.slice(0, 140)`) in `PostcardModal.jsx`                     | Zero `dangerouslySetInnerHTML`, zero `innerHTML` sinks, zero `eval`                                                                                     |
| **Third-Party Asset Licensing**   | All project captures come from authored local repositories; editorial portrait & town valley illustrations generated as original WebP assets; R3F/Three decoders under MIT/Apache                                         | `dastak.webp` and `medivault.webp` display non-clinical demo interfaces clearly labelled as student prototypes                                          |

---

## Open Release-Time Security Checks

1. Verify actual HTTP response headers (`curl -I`) once Vercel preview deployment is authorized.
2. Confirm no third-party analytics script is added later without loosening or hashing `script-src` intentionally.
