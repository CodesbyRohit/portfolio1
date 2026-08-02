import { Component, memo } from 'react';
import { MotionConfig } from 'framer-motion';
import { PerformanceProvider } from './context/PerformanceContext';
import { AppProvider, useApp } from './context/AppContext';
import { useDocumentMeta } from './hooks/useDocumentMeta';

import BootSequence from './components/ui/BootSequence';
import Navigation from './components/ui/Navigation';
import CustomCursor from './components/ui/CustomCursor';
import Analytics from './components/ui/Analytics';
import Hero from './sections/Hero';
import About from './sections/About';
import Journey from './sections/Journey';
import Skills from './sections/Skills';
import Projects from './sections/Projects';
import Contact from './sections/Contact';
import Footer from './sections/Footer';

import './styles/main.scss';

// Lightweight error boundary so a runtime failure in one section
// never blanks the entire command center.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('[Command Center] Section error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section container" role="alert">
          <h2 style={{ fontFamily: 'var(--font-display)' }}>SECTION OFFLINE</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            An unexpected fault occurred in this module. The rest of the command center remains
            operational.
          </p>
          <button
            className="btn btn--primary"
            style={{ marginTop: '1rem' }}
            onClick={() => this.setState({ hasError: false })}
          >
            Reboot Module
          </button>
        </section>
      );
    }
    return this.props.children;
  }
}

/**
 * Consumes the active-section context ONLY to keep <title>/meta in sync.
 * Isolated so scroll-spy updates re-render this tiny component instead of
 * the entire <main> subtree.
 */
function MetaManager() {
  const { activeSection } = useApp();
  useDocumentMeta(activeSection);
  return null;
}

// Static sections never depend on context — memoize so they render once.
const MemoAbout = memo(About);
const MemoJourney = memo(Journey);
const MemoSkills = memo(Skills);
const MemoProjects = memo(Projects);
const MemoContact = memo(Contact);
const MemoFooter = memo(Footer);

function AppContent() {
  const { bootComplete, finishBoot } = useApp();

  return (
    <div className="app">
      {/* Ambient fixed overlays */}
      <div className="app__scanlines" aria-hidden="true" />
      <div className="app__vignette" aria-hidden="true" />

      {/* Keyboard users can jump straight past the boot/nav to content.
          Clicking it also skips the boot sequence entirely. */}
      <a className="skip-link" href="#main" onClick={finishBoot}>
        Skip to content
      </a>

      <CustomCursor />
      <Analytics />
      <MetaManager />

      <BootSequence />

      {/* inert while the boot overlay is up so keyboard/screen-reader focus
          can't leak into covered content. Navigation is included — it sits
          underneath the overlay during boot. */}
      <div inert={!bootComplete}>
        <Navigation />

        <main id="main" tabIndex={-1}>
          <ErrorBoundary>
            <Hero />
            <MemoAbout />
            <MemoJourney />
            <MemoSkills />
            <MemoProjects />
            <MemoContact />
          </ErrorBoundary>
        </main>
      </div>

      <MemoFooter />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PerformanceProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </PerformanceProvider>
    </MotionConfig>
  );
}
