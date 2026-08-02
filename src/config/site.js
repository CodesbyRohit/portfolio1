// =============================================================================
// SITE CONFIG — feature flags & third-party integration settings
//
// Every integration is OFF by default. Activate by setting the matching
// VITE_* variable (in .env, .env.local, or your host's env config) — never
// commit real keys. See .env.example and DEPLOYMENT.md.
//
//   VITE_GA4_MEASUREMENT_ID   → enables Google Analytics 4 (e.g. G-XXXXXXXXXX)
//   VITE_CONTACT_PROVIDER     → 'formspree' | 'emailjs' | 'none' (default none)
//   VITE_FORMSPREE_ID         → your Formspree form ID (e.g. 'xyzabcde')
//   VITE_EMAILJS_SERVICE_ID / VITE_EMAILJS_TEMPLATE_ID / VITE_EMAILJS_PUBLIC_KEY
//   VITE_RESUME_URL           → where the "View Résumé" CTA points
// =============================================================================

const env = import.meta.env ?? {};

export const siteConfig = {
  analytics: {
    enabled: Boolean(env.VITE_GA4_MEASUREMENT_ID),
    measurementId: env.VITE_GA4_MEASUREMENT_ID || '',
  },

  resume: {
    /**
     * Where the "View Résumé" CTA points.
     * Defaults to LinkedIn until you drop your PDF at `public/resume.pdf` and
     * set `VITE_RESUME_URL=/resume.pdf` (or the absolute hosted URL).
     */
    url: env.VITE_RESUME_URL || 'https://www.linkedin.com/in/rohit-srivastava-639358353',
  },

  contact: {
    /**
     * 'formspree' — POST to Formspree (no backend needed, works on static hosts).
     * 'emailjs'   — send via EmailJS (requires the three VITE_EMAILJS_* keys).
     * 'none'      — fall back to the visitor's mail client (mailto:).
     */
    provider: env.VITE_CONTACT_PROVIDER || 'none',
    formspreeFormId: env.VITE_FORMSPREE_ID || '',
    emailjs: {
      serviceId: env.VITE_EMAILJS_SERVICE_ID || '',
      templateId: env.VITE_EMAILJS_TEMPLATE_ID || '',
      publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '',
    },

    // Spam protection
    honeypotField: 'company', // hidden field — bots fill it, humans can't see it
    minSubmitMs: 3000, // reject submissions faster than this after mount
  },
};
