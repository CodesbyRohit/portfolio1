import { Suspense, lazy, useEffect } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../data/profile';
import { siteConfig } from '../config/site';
import { useTypewriter } from '../hooks/useTypewriter';
import { useApp } from '../context/AppContext';
import useDeviceDetect from '../hooks/useDeviceDetect';

// Lazy-load the 3D scene so the hero text paints instantly
const EnergyCoreScene = lazy(() => import('../components/canvas/EnergyCoreScene'));

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
};

const item = {
  hidden: { opacity: 0, y: 26, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Hero() {
  const { bootComplete, scrollTo } = useApp();
  const { text } = useTypewriter(profile.roles, {
    active: bootComplete,
    typeSpeed: 46,
    pauseMs: 1700,
  });
  const { isMobile } = useDeviceDetect();

  // Warm the 3D module cache during the boot animation so the scene mounts
  // instantly at reveal instead of stalling on a network fetch.
  useEffect(() => {
    import('../components/canvas/EnergyCoreScene').catch(() => {
      /* non-fatal — the scene simply won't pre-warm */
    });
  }, []);

  return (
    <section id="hero" className="hero" aria-label="Introduction">
      {/* 3D background — only mount after boot completes */}
      {bootComplete && (
        <div className="hero__canvas" aria-hidden="true">
          <Suspense
            fallback={
              <div className="hero__canvas-loading">
                <span className="hero__canvas-loading-ring" />
                <span className="hero__canvas-loading-label">VISUAL CORE // LOADING</span>
              </div>
            }
          >
            <EnergyCoreScene />
          </Suspense>
        </div>
      )}

      {/* Grid + glow overlays (pure CSS, always present) */}
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__scanlines" aria-hidden="true" />

      {/* Floating HUD labels */}
      <div className="hero__hud hero__hud--tl" aria-hidden="true">
        <span>SYS://ONLINE</span>
        <span>LAT 19.076°N</span>
      </div>
      <div className="hero__hud hero__hud--br" aria-hidden="true">
        <span>MUMBAI · INDIA</span>
        <span>RS://CORE v1.0</span>
      </div>

      <motion.div
        className="container hero__content"
        variants={container}
        initial="hidden"
        animate={bootComplete ? 'show' : 'hidden'}
      >
        <motion.p className="hero__codename" variants={item}>
          <span className="hero__codename-dot" aria-hidden="true" />
          {profile.codename} — AI ENGINEERING DIVISION
        </motion.p>

        <motion.h1 className="hero__title" variants={item}>
          <span className="hero__title-line">I BUILD</span>
          <span className="hero__title-line hero__title-line--gradient">INTELLIGENT SYSTEMS</span>
        </motion.h1>

        <motion.div className="hero__typewrap" variants={item}>
          <span className="hero__type-prefix" aria-hidden="true">
            &gt;_
          </span>
          <span className="hero__type" aria-label={profile.roles.join(', ')}>
            {text}
          </span>
          <span className="hero__type-cursor" aria-hidden="true" />
        </motion.div>

        <motion.p className="hero__tagline" variants={item}>
          {profile.tagline}
        </motion.p>

        <motion.div className="hero__actions" variants={item}>
          <button className="btn btn--primary" onClick={() => scrollTo('projects')}>
            Explore Project Vault
            <span aria-hidden="true">→</span>
          </button>
          <a
            className="btn btn--ghost"
            href={siteConfig.resume.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View Résumé
          </a>
          <button className="btn btn--ghost" onClick={() => scrollTo('contact')}>
            Open Communication Channel
          </button>
        </motion.div>

        {/* Quick stats */}
        <motion.div className="hero__stats" variants={item}>
          {profile.stats.map((s) => (
            <div key={s.label} className="hero__stat">
              <span className="hero__stat-value">{s.value}</span>
              <span className="hero__stat-label">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        className="hero__scroll"
        onClick={() => scrollTo('about')}
        aria-label="Scroll to About section"
        initial={{ opacity: 0 }}
        animate={bootComplete ? { opacity: 1 } : {}}
        transition={{ delay: 1.4, duration: 0.6 }}
      >
        <span className="hero__scroll-text">SCROLL TO BEGIN</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </motion.button>

      {/* Mobile perf note: fallback static glow if 3D disabled */}
      {isMobile && <div className="hero__mobile-glow" aria-hidden="true" />}
    </section>
  );
}
