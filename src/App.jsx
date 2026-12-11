import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Icon from './components/Icon';
import Dialog from './components/Dialog';
import HeroSection from './components/HeroSection';
import GatewaySection from './components/GatewaySection';
import CredibilitySection from './components/CredibilitySection';
import AboutSection from './components/AboutSection';
import ProjectMuseum from './components/ProjectMuseum';
import TechPlayground from './components/TechPlayground';
import JourneyTimeline from './components/JourneyTimeline';
import TownInviteSection from './components/TownInviteSection';
import ContactSection from './components/ContactSection';
import ProjectCaseModal from './components/ProjectCaseModal';
import PostcardModal from './components/PostcardModal';
import {
  About,
  CafeView,
  LibraryView,
  ParkView,
  PlazaView,
  Professional,
} from './components/Profile';
import { person, stops } from './data/town';
import { featuredProjects } from './data/portfolio';
import { save, usePassport, useRoute } from './hooks/useTown';

const Tour = lazy(() => import('./world/Tour'));

const modalTitles = {
  resume: 'Printable résumé',
  passport: 'Town passport',
  postcard: 'Developer postcard',
  about: 'Inside Rohit’s home',
  library: 'Curiosity Library',
  park: 'Achievement Park',
  cafe: 'Community Café',
  plaza: 'Friendship Plaza',
  'case/blastradius': 'BlastRadius',
  'case/patchproof': 'PatchProof AI',
  'case/dastak': 'Dastak',
  'case/nirnay': 'NIRNAY',
  'case/medivault': 'MediVault',
  'case/urbanbreathe': 'UrbanBreathe',
  'project/nirnay': 'NIRNAY',
  'project/medivault': 'MediVault',
  'project/urbanbreathe': 'UrbanBreathe',
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export default function App() {
  const route = useRoute();
  const reduced = usePrefersReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumePrint, setResumePrint] = useState(false);
  const { stamps, collect } = usePassport();
  const prev = useRef('');
  const opener = useRef(null);

  const modal = Object.hasOwn(modalTitles, route) ? route : null;
  const base = modal ? prev.current : route;
  const stop = stops.find((s) => base === 'town/' + s.id);
  const inTown = Boolean(stop);

  const modalOpen = (id) => {
    opener.current = document.activeElement;
    prev.current = base;
    setMenuOpen(false);
    location.hash = id;
  };

  const close = () => {
    const target =
      location.pathname + location.search + (prev.current ? '#' + prev.current : '#welcome');
    history.replaceState(history.state, '', target);
    window.dispatchEvent(new Event('hashchange'));
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (!modal) prev.current = route;
    document.title =
      (modal ? modalTitles[modal] : stop ? stop.name : 'Beyond the Interface · Rohit Srivastava') +
      (modal || stop ? ' · Rohit Srivastava' : '');

    if (
      [
        'welcome',
        'gateway',
        'achievements',
        'about',
        'work',
        'skills',
        'journey',
        'explore-world',
        'contact',
      ].includes(route)
    ) {
      requestAnimationFrame(() => {
        const target = document.getElementById(route);
        target?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
      });
    }
  }, [route, modal, stop, reduced]);

  useEffect(() => {
    if (!resumePrint) return;
    window.print();
    setResumePrint(false);
  }, [resumePrint]);

  const stopModalMap = {
    gate: 'passport',
    home: 'about',
    workshop: 'case/nirnay',
    library: 'library',
    park: 'park',
    cafe: 'cafe',
    plaza: 'postcard',
  };

  const navLinks = [
    ['Work', '#work'],
    ['Achievements', '#achievements'],
    ['About', '#about'],
    ['Stack', '#skills'],
    ['Journey', '#journey'],
    ['Contact', '#contact'],
  ];

  return (
    <div className="c-shell">
      <a className="skip" href="#main">
        Skip to main content
      </a>

      {!inTown && (
        <header className="c-mast">
          <div className="c-wrap c-mast-inner">
            <a className="c-brand" href="#welcome" onClick={() => setMenuOpen(false)}>
              <img src="/favicon.svg" alt="" width="34" height="34" />
              <span>
                <strong>Rohit Srivastava</strong>
                <small>Beyond the Interface</small>
              </span>
            </a>

            <nav
              id="primary-nav"
              className={`c-nav ${menuOpen ? 'is-open' : ''}`}
              aria-label="Primary navigation"
            >
              {navLinks.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              ))}
              <a className="c-nav-town" href="#town/gate" onClick={() => setMenuOpen(false)}>
                <Icon name="compass" size={14} /> Explore Town
              </a>
              <button type="button" className="c-nav-resume" onClick={() => modalOpen('resume')}>
                Résumé
              </button>
            </nav>

            <button
              type="button"
              className="c-menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="primary-nav"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </header>
      )}

      <main id="main" tabIndex="-1">
        {inTown ? (
          <Suspense fallback={<p className="wrap">Loading My Little Developer Town…</p>}>
            <Tour
              stop={stop}
              onRead={() => modalOpen(stopModalMap[stop.id] || 'passport')}
              stamps={stamps}
              collect={collect}
              onProfessional={() => {
                save('mode', 'cinematic');
                location.hash = 'welcome';
              }}
              paused={!!modal}
            />
          </Suspense>
        ) : (
          <>
            <HeroSection
              reduced={reduced}
              onOpenResume={() => modalOpen('resume')}
              onOpenCase={(id) => modalOpen(`case/${id}`)}
            />
            <GatewaySection reduced={reduced} />
            <CredibilitySection reduced={reduced} />
            <AboutSection />
            <ProjectMuseum onOpenCase={(id) => modalOpen(`case/${id}`)} />
            <TechPlayground reduced={reduced} />
            <JourneyTimeline reduced={reduced} />
            <TownInviteSection onOpenPostcard={() => modalOpen('postcard')} />
            <ContactSection onOpenResume={() => modalOpen('resume')} />
          </>
        )}
      </main>

      {!inTown && (
        <footer className="c-footer">
          <div className="c-wrap c-footer-inner">
            <span>© {person.name} · Made in Mumbai. Open to the world.</span>
            <span>
              <a href="#work">5 Case Studies</a> · <a href="#town/gate">My Little Developer Town</a>{' '}
              · <a href={`mailto:${person.email}`}>Email</a>
            </span>
          </div>
        </footer>
      )}

      {modal && (
        <Dialog
          key={modal.startsWith('case/') || modal.startsWith('project/') ? 'case-dialog' : modal}
          title={modalTitles[modal]}
          onClose={close}
        >
          {modal.startsWith('case/') || modal.startsWith('project/') ? (
            <ProjectCaseModal
              initialId={modal.split('/')[1]}
              onSelectProject={(id) => modalOpen(`case/${id}`)}
            />
          ) : modal === 'about' ? (
            <About />
          ) : modal === 'library' ? (
            <LibraryView onOpenProject={(id) => modalOpen(`case/${id}`)} />
          ) : modal === 'park' ? (
            <ParkView />
          ) : modal === 'cafe' ? (
            <CafeView />
          ) : modal === 'plaza' ? (
            <PlazaView onOpenPostcard={() => modalOpen('postcard')} />
          ) : modal === 'postcard' ? (
            <PostcardModal />
          ) : modal === 'resume' ? (
            <div className="c-resume-modal">
              <p>
                Verified academic background, flagship engineering systems, speaking agenda, and
                merged open-source pull requests.
              </p>
              <button type="button" className="btn dark" onClick={() => setResumePrint(true)}>
                <Icon name="file" /> Print or save PDF
              </button>
              <Professional
                printable
                openCase={(id) =>
                  modalOpen(
                    featuredProjects.some((p) => p.id === id) ? `case/${id}` : 'case/nirnay',
                  )
                }
              />
            </div>
          ) : (
            <>
              <p>Pick up a stamp at each stop in Developer Town. Your collection stays local.</p>
              <div className="actions">
                <button type="button" className="btn light" onClick={() => modalOpen('postcard')}>
                  <Icon name="globe" /> Customize town postcard
                </button>
                <a
                  className="text-link"
                  href="/town-postcard.jpg"
                  download="Greetings-from-Rohits-town.jpg"
                >
                  Save classic postcard <Icon name="arrow" />
                </a>
              </div>
              <div className="stamp-list">
                {stops.map((s) => (
                  <div key={s.id}>
                    <Icon name={s.icon} size={27} />
                    <div>
                      <strong>{s.name}</strong>
                      <small>{stamps.includes(s.id) ? 'Stamp collected' : 'Undiscovered'}</small>
                    </div>
                    <a href={`#town/${s.id}`} aria-label={`Visit ${s.name}`}>
                      Visit
                    </a>
                  </div>
                ))}
              </div>
              <p>
                {stamps.length} of {stops.length} stamps collected
              </p>
            </>
          )}
        </Dialog>
      )}
    </div>
  );
}
