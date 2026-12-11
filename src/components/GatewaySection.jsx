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
        <div className="c-gateway-arch-wrap">
          <svg className="c-gateway-arch-svg" viewBox="0 0 600 420" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="portalGlow" cx="50%" cy="62%" r="54%">
                <stop offset="0%" stopColor="#4F8BFF" stopOpacity="0.46" />
                <stop offset="55%" stopColor="#2563EB" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#080D1A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="600" height="420" fill="url(#portalGlow)" />
            <path
              d="M90 420V220C90 104.02 184.02 10 300 10C415.98 10 510 104.02 510 220V420"
              stroke="rgba(165, 198, 255, 0.35)"
              strokeWidth="1.5"
            />
            <path
              d="M142 420V228C142 140.74 212.74 70 300 70C387.26 70 458 140.74 458 228V420"
              stroke="rgba(79, 139, 255, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
            <line x1="40" y1="360" x2="560" y2="360" stroke="rgba(250, 246, 236, 0.14)" />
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
