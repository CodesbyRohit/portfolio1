import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';

const BOOT_LINES = [
  '> INITIALIZING SYSTEM...',
  '> LOADING CORE MODULES [██████████████████] 100%',
  '> SCANNING IDENTITY...',
  '> AUTHENTICATION SUCCESSFUL',
];

const IDENTITY_LINES = [
  'ROHIT SRIVASTAVA',
  'SOFTWARE ENGINEER',
  'AI BUILDER',
  'OPEN SOURCE CONTRIBUTOR',
  'COMPUTER SCIENCE STUDENT',
];

/**
 * Full-screen boot overlay. Types terminal lines, flashes identity lines,
 * then fades out and signals completion via useApp().finishBoot().
 *
 * Recruiters shouldn't have to wait — the sequence can be skipped with a
 * click anywhere, the Escape key, or the visible SKIP button. Reduced-motion
 * users get a ~1.4s compressed sequence instead.
 */
export default function BootSequence() {
  const { finishBoot, reducedMotion } = useApp();
  const [lineCount, setLineCount] = useState(0);
  const [identityVisible, setIdentityVisible] = useState(false);
  const [done, setDone] = useState(false);
  const finished = useRef(false);

  // Single idempotent completion path shared by the timed sequence + skips.
  const complete = useCallback(() => {
    setDone(true);
    if (!finished.current) {
      finished.current = true;
      finishBoot();
      // Land keyboard focus on the content (no scroll, no visible ring).
      requestAnimationFrame(() => {
        document.getElementById('main')?.focus({ preventScroll: true });
      });
    }
  }, [finishBoot]);

  // Escape also skips
  useEffect(() => {
    if (done) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') complete();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, complete]);

  // Stage 1: reveal boot lines one by one
  useEffect(() => {
    if (reducedMotion) {
      setLineCount(BOOT_LINES.length);
      let innerTimer;
      const outerTimer = setTimeout(() => {
        setIdentityVisible(true);
        innerTimer = setTimeout(complete, 800);
      }, 400);
      return () => {
        clearTimeout(outerTimer);
        clearTimeout(innerTimer);
      };
    }

    if (lineCount >= BOOT_LINES.length) {
      const t = setTimeout(() => setIdentityVisible(true), 250);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLineCount((c) => c + 1), 420);
    return () => clearTimeout(t);
  }, [lineCount, reducedMotion, complete]);

  // Stage 2: show identity lines, then finish
  useEffect(() => {
    if (!identityVisible) return undefined;
    const t = setTimeout(complete, reducedMotion ? 800 : 2400);
    return () => clearTimeout(t);
  }, [identityVisible, reducedMotion, complete]);

  // Lock scroll while boot is active
  useEffect(() => {
    document.body.style.overflow = done ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="boot"
          exit={{ opacity: 0, transition: { duration: 0.9, ease: 'easeInOut' } }}
          aria-label="System boot sequence"
          onClick={complete}
        >
          <div className="boot__scanline" />
          <div className="boot__inner">
            {/* Terminal lines */}
            <div className="boot__terminal" aria-hidden="true">
              {BOOT_LINES.slice(0, lineCount).map((line, i) => (
                <div key={i} className="boot__line" style={{ animationDelay: `${i * 0.05}s` }}>
                  {line}
                </div>
              ))}
              <span className="boot__cursor" />
            </div>

            {/* Identity reveal */}
            {identityVisible && (
              <div className="boot__identity">
                {IDENTITY_LINES.map((line, i) => (
                  <motion.div
                    key={line}
                    className={`boot__identity-line ${i === 0 ? 'boot__identity-line--name' : ''}`}
                    initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ delay: i * 0.22, duration: 0.55, ease: 'easeOut' }}
                  >
                    {line}
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Skip affordance — visible, keyboard-reachable */}
          <button type="button" className="boot__skip" onClick={complete}>
            Skip <span aria-hidden="true">»</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
