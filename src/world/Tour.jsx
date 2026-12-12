import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import Icon from '../components/Icon';
import { probeWebGLCapability } from '../context/performanceConfig';
import { RESUME_URL, stops } from '../data/town';
import gate from '../assets/town/gate.webp';
import home from '../assets/town/home.webp';
import workshop from '../assets/town/workshop.webp';
import library from '../assets/town/library.webp';
import park from '../assets/town/park.webp';
import cafe from '../assets/town/cafe.webp';
import plaza from '../assets/town/plaza.webp';
import './tour.css';

const World = lazy(() => import('./DeveloperTown'));
const art = { gate, home, workshop, library, park, cafe, plaza };

const actions = {
  gate: 'Open passport',
  home: 'Read my story',
  workshop: 'Inspect NIRNAY',
  library: 'Open library shelves',
  park: 'View milestones',
  cafe: 'Pull up a chair',
  plaza: 'Create postcard',
};

const notes = {
  gate: 'Little Rohit welcomes you to the valley. Follow the stone path through the town.',
  home: 'The laptop, books and plants on my porch are a good place to start a conversation about engineering.',
  workshop: 'On the bench sits NIRNAY, a detective machine alongside MediVault and UrbanBreathe.',
  library:
    'Inside sit design notes, benchmark specs, forecast protocols and deep architectural walkthroughs.',
  park: 'A quiet garden terrace honoring Build The Invisible, DevFest Mumbai and merged open-source PRs.',
  cafe: 'Grab a seat on the patio to start a collaboration, technical discussion or virtual coffee.',
  plaza:
    'Made in Mumbai, open to the world — send a personalized developer postcard or connect globally.',
};

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.warn('The town renderer could not start.', error.message);
    this.props.onLoss();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(m.matches);
    m.addEventListener('change', change);
    return () => m.removeEventListener('change', change);
  }, []);
  return reduced;
}

export default function Tour({ stop, onRead, stamps, collect, onProfessional, paused }) {
  const trail = useRef();
  const stage = useRef();
  const maxIndex = stops.length - 1;
  const progress = useRef(stops.indexOf(stop));
  const scrollRoute = useRef(null);
  const [renderer, setRenderer] = useState('checking');
  const [isSoftware, setIsSoftware] = useState(false);
  const [attempt, retry] = useState(0);
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  const loss = useCallback(() => setRenderer('unavailable'), []);
  const slowdown = useCallback(() => setRenderer('slow'), []);

  useEffect(() => {
    const cap = probeWebGLCapability();
    setIsSoftware(cap.software);
    setRenderer(cap.supported ? 'ready' : 'unavailable');
  }, [attempt]);

  const jump = useCallback(
    (id) => {
      const index = stops.findIndex((s) => s.id === id);
      if (index < 0 || !trail.current || !stage.current) return;
      const top = Math.ceil(trail.current.getBoundingClientRect().top + scrollY);
      const span = trail.current.offsetHeight - stage.current.offsetHeight;
      progress.current = index;
      window.scrollTo({ top: top + (span * index) / maxIndex, behavior: 'instant' });
    },
    [maxIndex],
  );

  useLayoutEffect(() => {
    if (scrollRoute.current !== stop.id) jump(stop.id);
    scrollRoute.current = null;
  }, [stop.id, jump]);

  useEffect(() => {
    const onResize = () => {
      if (location.hash === '#town/' + stop.id) jump(stop.id);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [stop.id, jump]);

  useLayoutEffect(() => {
    if (paused) return;
    function track() {
      if (!location.hash.startsWith('#town/') || !trail.current || !stage.current) return;
      const bounds = trail.current.getBoundingClientRect();
      const span = trail.current.offsetHeight - stage.current.offsetHeight;
      if (span <= 0) return;
      const t = Math.max(0, Math.min(maxIndex, (-bounds.top / span) * maxIndex));
      const index = Math.round(t);
      progress.current = reduced ? index : t;
      const next = stops[index].id;
      if (location.hash !== '#town/' + next) {
        scrollRoute.current = next;
        history.replaceState(history.state, '', '#town/' + next);
        window.dispatchEvent(new Event('hashchange'));
      }
    }
    window.addEventListener('scroll', track, { passive: true });
    return () => window.removeEventListener('scroll', track);
  }, [paused, reduced, maxIndex]);

  useEffect(() => {
    let intersects = true;
    const sync = () => setVisible(intersects && !document.hidden);
    const observer = new IntersectionObserver(([e]) => {
      intersects = e.isIntersecting;
      sync();
    });
    observer.observe(stage.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const pick = (id) => {
    if (id === stop.id) onRead(id);
    else location.hash = 'town/' + id;
  };

  const stopNum = String(stops.indexOf(stop) + 1).padStart(2, '0');
  const stopTotal = String(stops.length).padStart(2, '0');

  return (
    <section className="trail" ref={trail} aria-label="Interactive town">
      <div className="town-stage" ref={stage}>
        <div className="view">
          <img className="tour-poster" src={art[stop.id]} alt="" aria-hidden="true" />
          {renderer === 'ready' && (
            <div className="canvas-host" aria-hidden="true">
              <SceneBoundary key={attempt} onLoss={loss}>
                <Suspense fallback={null}>
                  <World
                    mode="tour"
                    progress={progress}
                    reduced={reduced}
                    visible={visible && !paused}
                    stop={stop.id}
                    onLoss={loss}
                    onSlowdown={slowdown}
                    onPick={pick}
                  />
                </Suspense>
              </SceneBoundary>
            </div>
          )}
          <div className="tour-top">
            <a className="tour-exit" href="#welcome">
              ← Town entrance
            </a>
            <div className="tour-top-right">
              {renderer === 'ready' && isSoftware && (
                <button className="tour-exit" onClick={slowdown}>
                  Switch to illustrated view
                </button>
              )}
              <a
                className="tour-exit"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Résumé — open PDF in a new tab"
              >
                <Icon name="file" size={15} /> Résumé
              </a>
              <button className="tour-exit" onClick={onProfessional}>
                <Icon name="bag" size={15} /> Back to portfolio
              </button>
            </div>
          </div>
          <nav className="minimap" aria-label="Town minimap">
            {stops.map((s) => (
              <a
                key={s.id}
                href={'#town/' + s.id}
                aria-current={s.id === stop.id ? 'location' : undefined}
              >
                <Icon name={s.icon} size={16} />
                <span className="minimap-full">{s.name}</span>
                <span className="minimap-short" aria-hidden="true">
                  {s.shortName}
                </span>
              </a>
            ))}
          </nav>
        </div>
        <div className="stop-copy">
          <div>
            <span className="eyebrow">
              Stop {stopNum} / {stopTotal} · {stop.topic}
            </span>
            <h1>{stop.name}</h1>
            <p>{notes[stop.id]}</p>
          </div>
          <div className="stop-actions">
            <button className="btn dark" onClick={() => onRead(stop.id)}>
              {actions[stop.id]} <Icon name="arrow" />
            </button>
            <button
              className="btn light"
              disabled={stamps.includes(stop.id)}
              onClick={() => collect(stop.id)}
            >
              <Icon name={stamps.includes(stop.id) ? 'check' : 'book'} />
              {stamps.includes(stop.id) ? 'Stamp collected' : 'Collect stamp'}
            </button>
          </div>
        </div>
        {(renderer === 'unavailable' || renderer === 'slow') && (
          <div className="render-note" role="status">
            {renderer === 'slow'
              ? 'Illustrated view · Switched from 3D for smoother performance. '
              : 'Illustrated view · 3D rendering is unavailable. '}
            <button
              onClick={() => {
                retry((n) => n + 1);
                setRenderer('checking');
              }}
            >
              Retry 3D
            </button>
          </div>
        )}
        <div className="trail-note">
          <Icon name="map" size={14} />{' '}
          <span className="trail-desktop-hint">
            Drag sky or ground to orbit cleanly · double-click to recenter · scroll or choose a
            stop.
          </span>
          <span className="trail-mobile-hint">
            Scroll the path or choose a stop along the valley.
          </span>
        </div>
      </div>
    </section>
  );
}
