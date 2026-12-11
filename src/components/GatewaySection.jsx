import { useEffect, useRef } from 'react';
import Icon from './Icon';

export default function GatewaySection({ reduced }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reduced) {
      el?.style.setProperty('--gate-open', '1');
      return;
    }

    let raf = 0;
    let visible = false;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh + rect.height * 0.45);
      const clamped = Math.max(0.08, Math.min(1, raw));
      el.style.setProperty('--gate-open', clamped.toFixed(3));
    };

    const onScroll = () => {
      if (!visible || raf) return;
      raf = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(update);
      },
      { threshold: 0 },
    );

    observer.observe(el);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <section className="c-gateway" id="gateway" ref={sectionRef} aria-labelledby="gateway-heading">
      <div className="c-gateway-bg" aria-hidden="true">
        <div className="c-gateway-corona" />
        <div className="c-gateway-rails" />
        <div className="c-gateway-arch-wrap">
          <svg className="c-gateway-arch-svg" viewBox="0 0 640 460" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="portalGlow" cx="50%" cy="62%" r="54%">
                <stop offset="0%" stopColor="#5E97FF" stopOpacity="0.52" />
                <stop offset="52%" stopColor="#2563EB" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
              </radialGradient>
              <linearGradient
                id="archRim"
                x1="320"
                y1="12"
                x2="320"
                y2="460"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <rect width="640" height="460" fill="url(#portalGlow)" />
            <path
              d="M68 460V242C68 112.76 172.76 12 320 12C467.24 12 572 112.76 572 242V460"
              stroke="url(#archRim)"
              strokeWidth="1.5"
            />
            <path
              d="M126 460V248C126 144.74 212.74 64 320 64C427.26 64 514 144.74 514 248V460"
              stroke="rgba(94, 151, 255, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
            <path
              d="M188 460V256C188 184 247 124 320 124C393 124 452 184 452 256V460"
              stroke="rgba(250, 246, 236, 0.24)"
              strokeWidth="1"
            />
            <line x1="24" y1="398" x2="616" y2="398" stroke="rgba(250, 246, 236, 0.16)" />
            <line x1="320" y1="12" x2="320" y2="64" stroke="rgba(147, 197, 253, 0.4)" />
          </svg>
        </div>
      </div>

      <div className="c-wrap c-gateway-inner">
        <span className="c-kicker c-kicker-center">Chapter I · Crossing Beyond the Interface</span>
        <h2 id="gateway-heading" className="c-gateway-title">
          Code that solves <em>real problems.</em>
        </h2>
        <p className="c-gateway-lead">
          Software earns trust when you can trace every verdict back to executed tests, every metric
          back to source code, and every offline screen back to durable state.
        </p>
        <div className="c-gateway-links">
          <a className="c-btn c-btn-ivory" href="#achievements">
            Enter the exhibition <Icon name="arrow" size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
