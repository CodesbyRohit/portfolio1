import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Icon from './components/Icon';
import Dialog from './components/Dialog';
import HeroSection from './components/HeroSection';
import TownInviteSection from './components/TownInviteSection';
import ProjectMuseum from './components/ProjectMuseum';
import TechPlayground from './components/TechPlayground';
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
import { RESUME_FILENAME, RESUME_URL, person, stops } from './data/town';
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
      (modal ? modalTitles[modal] : stop ? stop.name : 'Rohit Srivastava · Developer Town') +
      (modal || stop ? ' · Rohit Srivastava' : '');

    if (
      ['welcome', 'explore-world', 'work', 'skills', 'about', 'achievements', 'contact'].includes(
        route,
      )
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
    ['Capabilities', '#skills'],
    ['Town', '#explore-world'],
    ['Contact', '#contact'],
  ];

  return (
    <div className="ds-shell">
      <a className="skip" href="#main">
        Skip to main content
      </a>

      {!inTown && (
        <header className="ds-mast">
          <div className="ds-wrap ds-mast-inner">
            <a className="ds-brand" href="#welcome" onClick={() => setMenuOpen(false)}>
              <img src="/favicon.svg" alt="" width="30" height="30" />
              <span>Rohit Srivastava</span>
            </a>

            <nav
              id="primary-nav"
              className={`ds-nav ${menuOpen ? 'is-open' : ''}`}
              aria-label="Primary navigation"
            >
              {navLinks.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                  {label}
                </a>
              ))}
              <a
                className="ds-nav-resume"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Résumé — open PDF in a new tab"
                onClick={() => setMenuOpen(false)}
              >
                Résumé
              </a>
            </nav>

            <button
              type="button"
              className="ds-menu-toggle"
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
          <Suspense
            fallback={<p className="ds-wrap ds-loading">Loading My Little Developer Town…</p>}
          >
            <Tour
              stop={stop}
              onRead={() => modalOpen(stopModalMap[stop.id] || 'passport')}
              stamps={stamps}
              collect={collect}
              onProfessional={() => {
                save('mode', 'portfolio');
                location.hash = 'welcome';
              }}
              paused={!!modal}
            />
          </Suspense>
        ) : (
          <>
            <HeroSection />
            <ProjectMuseum onOpenCase={(id) => modalOpen(`case/${id}`)} />
            <TechPlayground onOpenCase={(id) => modalOpen(`case/${id}`)} />
            <TownInviteSection onOpenPostcard={() => modalOpen('postcard')} />
            <ContactSection />
          </>
        )}
      </main>

      {!inTown && (
        <footer className="ds-footer">
          <div className="ds-wrap ds-footer-inner">
            <span>{person.name} · Made in Mumbai</span>
            <span>
              <a href="#work">Selected Work</a> · <a href="#town/gate">My Little Developer Town</a>{' '}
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
                Academic background, shipped engineering systems, speaking schedule, and verified
                open-source pull requests.
              </p>
              <div className="actions">
                <a className="btn dark" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                  <Icon name="file" /> Open résumé PDF
                </a>
                <a className="btn light" href={RESUME_URL} download={RESUME_FILENAME}>
                  <Icon name="arrow" /> Download PDF
                </a>
                <button type="button" className="btn light" onClick={() => setResumePrint(true)}>
                  Print summary
                </button>
              </div>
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
