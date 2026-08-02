import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from 'react';
import { NAV_SECTIONS } from '../data/navigation';

const AppContext = createContext(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export function AppProvider({ children }) {
  const [bootComplete, setBootComplete] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Respect user's OS-level reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const finishBoot = useCallback(() => setBootComplete(true), []);

  const scrollTo = useCallback(
    (id) => {
      setMenuOpen(false);
      if (id === 'hero') {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        setActiveSection('hero');
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        setActiveSection(id);
      }
    },
    [reducedMotion],
  );

  // Track active section on scroll (scroll spy)
  const scrollTicking = useRef(false);
  useEffect(() => {
    const ids = NAV_SECTIONS.map((s) => s.id);
    const onScroll = () => {
      if (scrollTicking.current) return;
      scrollTicking.current = true;
      requestAnimationFrame(() => {
        scrollTicking.current = false;
        let current = 'hero';
        for (const id of ids) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.4) current = id;
        }
        setActiveSection(current);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const value = useMemo(
    () => ({
      bootComplete,
      finishBoot,
      activeSection,
      setActiveSection,
      menuOpen,
      setMenuOpen,
      scrollTo,
      reducedMotion,
      NAV_SECTIONS,
    }),
    [bootComplete, finishBoot, activeSection, menuOpen, scrollTo, reducedMotion],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export default AppContext;
