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
import { stops } from '../data/town';
import gate from '../assets/town/gate.webp';
import home from '../assets/town/home.webp';
import workshop from '../assets/town/workshop.webp';
import './tour.css';

const World = lazy(() => import('./DeveloperTown'));
const art = { gate, home, workshop };
const actions = { gate: 'Open passport', home: 'Read my story', workshop: 'Inspect NIRNAY' };
const notes = {
  gate: 'Little Rohit welcomes you to the valley. Follow the stone path to visit my home and workbench.',
  home: 'The laptop, books and plants on my porch are a good place to start a conversation about engineering.',
  workshop:
    'On the bench sits NIRNAY, a detective machine that traces financial claims back to their evidence.',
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
  const progress = useRef(stops.indexOf(stop));
  const scrollRoute = useRef(null);
  const [renderer, setRenderer] = useState('checking');
  const [attempt, retry] = useState(0);
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  const loss = useCallback(() => setRenderer('unavailable'), []);

  // R3F initialization can reject before a scene or its error boundary has mounted.
  useEffect(() => {
    let context;
    try {
      context = document.createElement('canvas').getContext('webgl2');
      setRenderer(context ? 'ready' : 'unavailable');
    } catch {
      setRenderer('unavailable');
    } finally {
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    }
  }, [attempt]);

  function jump(id) {
    const index = stops.findIndex((s) => s.id === id);
    if (index < 0 || !trail.current || !stage.current) return;
    const top = Math.ceil(trail.current.getBoundingClientRect().top + scrollY);
    const span = trail.current.offsetHeight - stage.current.offsetHeight;
    progress.current = index;
    window.scrollTo({ top: top + (span * index) / 2, behavior: 'instant' });
  }

  useLayoutEffect(() => {
    if (scrollRoute.current !== stop.id) jump(stop.id);
    scrollRoute.current = null;
  }, [stop.id]);

  useEffect(() => {
    const onResize = () => {
      if (location.hash === '#town/' + stop.id) jump(stop.id);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [stop.id]);

  useLayoutEffect(() => {
    if (paused) return;
    function track() {
      if (!location.hash.startsWith('#town/') || !trail.current || !stage.current) return;
      const bounds = trail.current.getBoundingClientRect();
      const span = trail.current.offsetHeight - stage.current.offsetHeight;
      if (span <= 0) return;
      const t = Math.max(0, Math.min(2, (-bounds.top / span) * 2));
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
  }, [paused, reduced]);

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
            <button className="tour-exit" onClick={onProfessional}>
              <Icon name="bag" size={15} /> Professional mode
            </button>
          </div>
          <nav className="minimap" aria-label="Town minimap">
            {stops.map((s) => (
              <a
                key={s.id}
                href={'#town/' + s.id}
                aria-current={s.id === stop.id ? 'location' : undefined}
              >
                <Icon name={s.icon} />
                <span>{s.name}</span>
              </a>
            ))}
          </nav>
        </div>
        <div className="stop-copy">
          <div>
            <span className="eyebrow">
              Stop 0{stops.indexOf(stop) + 1} / 03 · {stop.topic}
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
        {renderer === 'unavailable' && (
          <div className="render-note" role="status">
            Illustrated view · 3D rendering is unavailable.{' '}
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
          <Icon name="map" size={14} /> Scroll through the valley or choose a stop on the map.
        </div>
      </div>
    </section>
  );
}
