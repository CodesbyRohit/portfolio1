import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Icon from './components/Icon';
import Dialog from './components/Dialog';
import { About, CaseStudy, Contact, Professional } from './components/Profile';
import { person, stops } from './data/town';
import { readSaved, save, usePassport, useRoute } from './hooks/useTown';
import valley from './assets/town/valley.webp';
import valleySmall from './assets/town/valley-small.webp';
import gate from './assets/town/gate.webp';
import home from './assets/town/home.webp';
import workshop from './assets/town/workshop.webp';

const covers = { gate, home, workshop };
const Tour = lazy(() => import('./world/Tour'));
const modalTitles = {
  resume: 'Printable résumé',
  passport: 'Town passport',
  'project/nirnay': 'NIRNAY',
  about: 'Inside Rohit’s home',
};
function initialMode() {
  if (new URLSearchParams(location.search).get('mode') === 'professional') return 'professional';
  const saved = readSaved('mode', null);
  return saved === 'professional' ||
    (saved !== 'explore' &&
      (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData))
    ? 'professional'
    : 'explore';
}
function Hero() {
  return (
    <section className="hero">
      <img
        className="hero-art"
        src={valley}
        srcSet={valleySmall + ' 840w, ' + valley + ' 1536w'}
        sizes="(max-width:660px) 100vw, 74vw"
        fetchPriority="high"
        alt="Little Rohit waves from a timber gate overlooking a mountain village and waterfall."
      />
      <div className="hero-paper" />
      <div className="hero-copy">
        <span className="location-chip">
          <i /> Welcome Gate
        </span>
        <h1>
          Hey, I’m <em>Rohit!</em>
        </h1>
        <p className="hero-lead">{person.introduction}</p>
        <p className="hero-bio">{person.bio}</p>
        <div className="actions">
          <a className="btn dark" href="#town/gate">
            <Icon name="compass" /> Explore my town
          </a>
          <a className="btn light" href="#contact">
            <Icon name="mail" /> Let’s connect
          </a>
        </div>
        <div className="byline">
          <Icon name="pin" size={15} /> Made in Mumbai. Open to the world.
        </div>
      </div>
      <div className="scene-caption">
        <Icon name="sun" size={16} /> The valley entrance
      </div>
    </section>
  );
}
function Guide({ passport }) {
  return (
    <section className="guide wrap" id="guide" tabIndex="-1">
      <div className="guide-head">
        <div>
          <span className="eyebrow">
            <span className="rule" /> Town directory
          </span>
          <h2>
            Pick a place to visit<span>.</span>
          </h2>
        </div>
        <button className="passport-link" onClick={passport}>
          <Icon name="book" /> My passport <Icon name="arrow" size={15} />
        </button>
      </div>
      <div className="destinations">
        {stops.map((s, i) => (
          <a className={'destination ' + s.id} href={'#town/' + s.id} key={s.id}>
            <img src={covers[s.id]} alt="" loading="lazy" />
            <div>
              <span className="eyebrow">
                Stop 0{i + 1} · {s.topic}
              </span>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <span className="round-arrow">
                <Icon name="arrow" size={16} />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
export default function App() {
  const route = useRoute(),
    [mode, setMode] = useState(initialMode),
    [resumePrint, setResumePrint] = useState(false);
  const { stamps, collect } = usePassport();
  const prev = useRef(''),
    opener = useRef(null);
  const modal = Object.hasOwn(modalTitles, route) ? route : null;
  const base = modal ? prev.current : route;
  const stop = stops.find((s) => base === 'town/' + s.id);
  const professional = mode === 'professional';
  const modalOpen = (id) => {
    opener.current = document.activeElement;
    prev.current = base;
    location.hash = id;
  };
  const close = () => {
    location.replace(
      location.pathname + location.search + (prev.current ? '#' + prev.current : '#welcome'),
    );
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };
  function toggleMode() {
    const next = professional ? 'explore' : 'professional';
    setMode(next);
    save('mode', next);
    const url = new URL(location.href);
    url.searchParams.delete('mode');
    history.replaceState(history.state, '', url);
    location.hash = 'welcome';
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!modal) prev.current = route;
    document.title =
      (modal ? modalTitles[modal] : stop ? stop.name : 'My Little Developer Town') +
      ' · Rohit Srivastava';
    if (['guide', 'contact', 'welcome', 'profile'].includes(route))
      requestAnimationFrame(() => {
        const target = document.getElementById(route);
        target?.scrollIntoView();
        if (target?.hasAttribute('tabindex')) target.focus({ preventScroll: true });
      });
  }, [route, modal, stop]);
  useEffect(() => {
    if (!resumePrint) return;
    window.print();
    setResumePrint(false);
  }, [resumePrint]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast" id="welcome">
        <div className="mast-inner">
          <a className="brand" href="#welcome">
            <img src="/favicon.svg" alt="" width="45" height="45" />
            <span>
              My Little <strong>Developer Town</strong>
            </span>
          </a>
          <nav aria-label="Main navigation">
            <a href={professional ? '#profile' : '#guide'}>
              <Icon name="map" /> {professional ? 'Profile' : 'Town guide'}
            </a>
            <a
              href="#project/nirnay"
              onClick={(e) => {
                e.preventDefault();
                modalOpen('project/nirnay');
              }}
            >
              <Icon name="tool" /> Projects
            </a>
            <a
              href="#resume"
              onClick={(e) => {
                e.preventDefault();
                modalOpen('resume');
              }}
            >
              <Icon name="file" /> Résumé
            </a>
            {professional && (
              <a href="#contact">
                <Icon name="mail" /> Connect
              </a>
            )}
          </nav>
          <button className="mode-switch" onClick={toggleMode}>
            <Icon name={professional ? 'compass' : 'bag'} />
            {professional ? 'Explore mode' : 'Professional mode'}
          </button>
        </div>
      </header>
      <main id="main" tabIndex="-1">
        {professional ? (
          <>
            {stop && (
              <div className="wrap stop-summary">
                <h2>{stop.name}</h2>
                {stop.id === 'home' ? (
                  <About />
                ) : stop.id === 'workshop' ? (
                  <button className="btn dark" onClick={() => modalOpen('project/nirnay')}>
                    Read NIRNAY case study
                  </button>
                ) : (
                  <p>{person.bio}</p>
                )}
              </div>
            )}
            <Professional openCase={() => modalOpen('project/nirnay')} />
          </>
        ) : stop ? (
          <Suspense fallback={<p className="wrap">Opening town…</p>}>
            <Tour
              stop={stop}
              onRead={() =>
                modalOpen(
                  stop.id === 'home'
                    ? 'about'
                    : stop.id === 'workshop'
                      ? 'project/nirnay'
                      : 'passport',
                )
              }
              stamps={stamps}
              collect={collect}
              onProfessional={toggleMode}
              paused={!!modal}
            />
          </Suspense>
        ) : (
          <Hero />
        )}
        {!professional && <Guide passport={() => modalOpen('passport')} />}
        <div className="wrap">
          <Contact />
        </div>
      </main>
      <footer className="wrap">
        <span>© Rohit Srivastava</span>
        <span>A little town. A world of possibilities.</span>
      </footer>
      {modal && (
        <Dialog key={modal} title={modalTitles[modal]} onClose={close}>
          {modal === 'project/nirnay' ? (
            <CaseStudy />
          ) : modal === 'about' ? (
            <About />
          ) : modal === 'resume' ? (
            <>
              <p>A printable overview of my education, projects and community work.</p>
              <button className="btn dark" onClick={() => setResumePrint(true)}>
                <Icon name="file" /> Print or save PDF
              </button>
              <Professional printable />
            </>
          ) : (
            <>
              <p>Pick up a stamp at each stop. Your collection stays in this browser.</p>
              <a
                className="text-link"
                href="/town-postcard.jpg"
                download="Greetings-from-Rohits-town.jpg"
              >
                Save the town postcard <Icon name="arrow" />
              </a>
              <div className="stamp-list">
                {stops.map((s) => (
                  <div key={s.id}>
                    <Icon name={s.icon} size={27} />
                    <div>
                      <strong>{s.name}</strong>
                      <small>{stamps.includes(s.id) ? 'Stamp collected' : 'Undiscovered'}</small>
                    </div>
                    <a
                      href={'#town/' + s.id}
                      aria-label={'Visit ' + s.name}
                      onClick={() => {
                        if (professional) {
                          setMode('explore');
                          save('mode', 'explore');
                        }
                      }}
                    >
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
    </>
  );
}
