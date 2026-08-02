# Security Policy

## Supported Versions

| Version       | Supported |
| ------------- | --------- |
| 1.x (current) | ✅        |

## Reporting a Vulnerability

This is a static portfolio site — there is no backend, database, or user data
storage. The attack surface is limited to client-side code and third-party
integrations (analytics, contact forms, CDN fonts).

Still, if you find a security issue, please **do not open a public issue**.
Report it privately instead:

- **Email:** rsironman0210@gmail.com
- **GitHub:** [Create a private security advisory](https://github.com/CodesbyRohit/portfolio/security/advisories/new)

Please include:

1. A description of the vulnerability and its impact.
2. Steps to reproduce (or a minimal proof of concept).
3. Affected URLs / files.
4. Your suggested fix, if any.

### Response expectations

- Acknowledgment within **48 hours**.
- A fix or mitigation plan within **7 days** for confirmed issues.
- Credit in release notes for valid reports (if you want it).

## Security Notes for Maintainers

- **Never commit real keys.** GA4, Formspree, and EmailJS credentials are
  configured via `VITE_*` environment variables only (see `.env.example`).
- The contact form is protected by a honeypot field and a minimum-submit-time
  check; these are deterrents, not guarantees — treat the mailbox accordingly.
- Dependencies are audited in CI (`npm audit`) on every push.
- Netlify deploys enforce security headers via `public/_headers`
  (X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy).
