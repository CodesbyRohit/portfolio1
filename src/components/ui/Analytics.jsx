import { useEffect } from 'react';
import { siteConfig } from '../../config/site';

/**
 * Google Analytics 4 — loads gtag only when enabled via config/env.
 * Renders nothing. Disabled builds ship zero analytics bytes.
 */
export default function Analytics() {
  useEffect(() => {
    const { enabled, measurementId } = siteConfig.analytics;
    if (!enabled || !measurementId) return;

    // Standard gtag bootstrap (async, non-blocking)
    const existing = document.getElementById('gtag-script');
    if (existing) return;

    const script = document.createElement('script');
    script.id = 'gtag-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', measurementId);
  }, []);

  return null;
}
