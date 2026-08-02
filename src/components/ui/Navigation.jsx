import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';

export default function Navigation() {
  const { activeSection, scrollTo, menuOpen, setMenuOpen, bootComplete, NAV_SECTIONS } = useApp();
  const menuRef = useRef(null);
  const burgerRef = useRef(null);

  // Close menu on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setMenuOpen]);

  // Focus management: move focus into the menu when opened, restore on close
  useEffect(() => {
    if (!menuOpen) return;
    const first = menuRef.current?.querySelector('button');
    first?.focus();
    const burger = burgerRef.current;
    return () => burger?.focus();
  }, [menuOpen]);

  // Trap Tab inside the open menu
  useEffect(() => {
    if (!menuOpen) return;
    const handleTab = (e) => {
      if (e.key !== 'Tab' || !menuRef.current) return;
      const focusables = menuRef.current.querySelectorAll('button');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleTab);
    return () => window.removeEventListener('keydown', handleTab);
  }, [menuOpen]);

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <motion.header
      className={`nav ${menuOpen ? 'nav--open' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={bootComplete ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
    >
      <div className="container nav__inner">
        {/* Brand */}
        <button
          className="nav__brand"
          onClick={() => scrollTo('hero')}
          aria-label="Back to top — Rohit Srivastava"
        >
          <span className="nav__brand-core" aria-hidden="true">
            <span className="nav__brand-core-dot" />
          </span>
          <span className="nav__brand-text">
            <span className="nav__brand-name">
              RS<span className="nav__brand-accent">://</span>COMMAND
            </span>
            <span className="nav__brand-status">● SYSTEMS ONLINE</span>
          </span>
        </button>

        {/* Desktop links */}
        <nav className="nav__links" aria-label="Primary">
          {NAV_SECTIONS.filter((s) => s.id !== 'hero').map((s) => (
            <button
              key={s.id}
              className={`nav__link ${activeSection === s.id ? 'nav__link--active' : ''}`}
              onClick={() => scrollTo(s.id)}
              aria-current={activeSection === s.id ? 'true' : undefined}
            >
              <span className="nav__link-index">
                {String(NAV_SECTIONS.findIndex((x) => x.id === s.id)).padStart(2, '0')}
              </span>
              {s.label.toUpperCase()}
            </button>
          ))}
        </nav>

        {/* CTA */}
        <button className="btn btn--primary nav__cta" onClick={() => scrollTo('contact')}>
          Initiate Contact
        </button>

        {/* Hamburger */}
        <button
          ref={burgerRef}
          className={`nav__burger ${menuOpen ? 'nav__burger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            className="nav__mobile"
            ref={menuRef}
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile navigation"
          >
            <div className="container nav__mobile-inner">
              <p className="nav__mobile-heading">// SELECT DESTINATION</p>
              {NAV_SECTIONS.filter((s) => s.id !== 'hero').map((s, i) => (
                <motion.button
                  key={s.id}
                  className="nav__mobile-link"
                  onClick={() => scrollTo(s.id)}
                  aria-current={activeSection === s.id ? 'true' : undefined}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * (i + 1), duration: 0.4 }}
                >
                  <span className="nav__mobile-index">0{i + 1}</span>
                  <span className="nav__mobile-label">{s.label.toUpperCase()}</span>
                  <span className="nav__mobile-arrow">→</span>
                </motion.button>
              ))}
              <div className="nav__mobile-footer">
                <span
                  className="text-mono"
                  style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}
                >
                  RS://COMMAND v1.0 — ROHIT SRIVASTAVA
                </span>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
