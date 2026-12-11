import { useEffect, useMemo, useRef, useState } from 'react';
import { techCategories, techNodes } from '../data/portfolio';
import { computeArenaBounds, initBubbles, stepBubbles } from '../utils/bubblePhysics';

export default function TechPlayground({ reduced }) {
  const [category, setCategory] = useState('All');
  const [listMode, setListMode] = useState(false);
  const [selectedId, setSelectedId] = useState(techNodes[0].id);

  const stageRef = useRef(null);
  const bubblesRef = useRef([]);
  const nodeElsRef = useRef({});
  const dragRef = useRef(null);
  const visibleRef = useRef(false);
  const [bounds, setBounds] = useState({ width: 760, height: 420, scale: 1 });

  const filtered = useMemo(
    () => (category === 'All' ? techNodes : techNodes.filter((t) => t.category === category)),
    [category],
  );

  const selectedNode =
    filtered.find((t) => t.id === selectedId) ||
    techNodes.find((t) => t.id === selectedId) ||
    filtered[0];

  useEffect(() => {
    if (!filtered.some((t) => t.id === selectedId) && filtered[0]) {
      setSelectedId(filtered[0].id);
    }
  }, [filtered, selectedId]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 120) {
        setBounds(computeArenaBounds(rect.width, filtered.length));
      }
    };
    measure();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      ro.observe(stage);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [filtered.length]);

  const initialNodes = useMemo(
    () => initBubbles(filtered, bounds.width, bounds.height, bounds.scale),
    [filtered, bounds],
  );

  useEffect(() => {
    bubblesRef.current = initialNodes.map((b) => ({ ...b }));
  }, [initialNodes]);

  useEffect(() => {
    if (reduced || listMode || !stageRef.current) return;
    const stage = stageRef.current;
    let raf = 0;
    let last = performance.now();

    function stop() {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    function tick(now) {
      if (!visibleRef.current || document.hidden) {
        raf = 0;
        return;
      }
      const dt = (now - last) / 1000;
      last = now;
      stepBubbles(bubblesRef.current, {
        width: bounds.width,
        height: bounds.height,
        dt,
        time: now * 0.001,
        activeId: dragRef.current?.id || null,
      });
      for (const b of bubblesRef.current) {
        const el = nodeElsRef.current[b.id];
        if (el) {
          el.style.transform = `translate3d(${(b.x - b.radius).toFixed(1)}px, ${(b.y - b.radius).toFixed(1)}px, 0)`;
        }
      }
      raf = requestAnimationFrame(tick);
    }

    function syncRunState() {
      if (visibleRef.current && !document.hidden) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      } else {
        stop();
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        syncRunState();
      },
      { rootMargin: '250px', threshold: 0.01 },
    );
    observer.observe(stage);
    document.addEventListener('visibilitychange', syncRunState);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncRunState);
      stop();
    };
  }, [reduced, listMode, bounds]);

  function startDrag(id, e) {
    setSelectedId(id);
    if (reduced || listMode || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const target = bubblesRef.current.find((b) => b.id === id);
    if (!target) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    target.pinned = true;
    dragRef.current = {
      id,
      offsetX: e.clientX - rect.left - target.x,
      offsetY: e.clientY - rect.top - target.y,
      lastX: target.x,
      lastY: target.y,
    };
  }

  function moveDrag(e) {
    if (!dragRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const target = bubblesRef.current.find((b) => b.id === dragRef.current.id);
    if (!target) return;
    const nx = Math.max(
      target.radius + 8,
      Math.min(bounds.width - target.radius - 8, e.clientX - rect.left - dragRef.current.offsetX),
    );
    const ny = Math.max(
      target.radius + 8,
      Math.min(bounds.height - target.radius - 8, e.clientY - rect.top - dragRef.current.offsetY),
    );
    target.vx = (nx - dragRef.current.lastX) * 14;
    target.vy = (ny - dragRef.current.lastY) * 14;
    dragRef.current.lastX = nx;
    dragRef.current.lastY = ny;
    target.x = nx;
    target.y = ny;
    const el = nodeElsRef.current[target.id];
    if (el) {
      el.style.transform = `translate3d(${(nx - target.radius).toFixed(1)}px, ${(ny - target.radius).toFixed(1)}px, 0)`;
    }
  }

  function endDrag() {
    if (!dragRef.current) return;
    const target = bubblesRef.current.find((b) => b.id === dragRef.current.id);
    if (target) target.pinned = false;
    dragRef.current = null;
  }

  function onBubbleKey(idx, e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = filtered[(idx + 1) % filtered.length];
      if (next) {
        setSelectedId(next.id);
        nodeElsRef.current[next.id]?.focus();
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = filtered[(idx - 1 + filtered.length) % filtered.length];
      if (prev) {
        setSelectedId(prev.id);
        nodeElsRef.current[prev.id]?.focus();
      }
    }
  }

  return (
    <section className="c-band-navy c-playground" id="skills" aria-labelledby="playground-heading">
      <div className="c-wrap">
        <header className="c-section-head">
          <div>
            <span className="c-kicker">Chapter V · Interactive Technology Playground</span>
            <h2 id="playground-heading" className="c-section-title">
              Tools proven inside <em>shipped repositories</em>, not percentage bars.
            </h2>
          </div>
          <div className="c-playground-controls">
            <button
              type="button"
              className="c-btn c-btn-ghost-light"
              aria-pressed={listMode}
              onClick={() => setListMode((v) => !v)}
            >
              {listMode ? 'Switch to physics arena' : 'Accessible list view'}
            </button>
          </div>
        </header>

        <div className="c-cat-bar" role="tablist" aria-label="Filter technologies by category">
          {techCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`c-cat-pill ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="c-playground-layout">
          {!listMode ? (
            <div
              className="c-bubble-arena"
              ref={stageRef}
              style={{ height: `${bounds.height}px` }}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              aria-label="Draggable technology bubbles"
            >
              {initialNodes.map((item, idx) => {
                const size = item.radius * 2;
                const active = selectedNode?.id === item.id;
                const initialTransform = `translate3d(${(item.x - item.radius).toFixed(1)}px, ${(item.y - item.radius).toFixed(1)}px, 0)`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    ref={(el) => {
                      if (el) nodeElsRef.current[item.id] = el;
                      else delete nodeElsRef.current[item.id];
                    }}
                    className={`c-bubble ${item.radius >= 40 ? 'is-core' : ''} ${
                      active ? 'is-active' : ''
                    }`}
                    style={{ width: `${size}px`, height: `${size}px`, transform: initialTransform }}
                    onPointerDown={(e) => startDrag(item.id, e)}
                    onKeyDown={(e) => onBubbleKey(idx, e)}
                    onFocus={() => setSelectedId(item.id)}
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={active}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <ul className="c-tech-list">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`c-tech-row ${selectedNode?.id === item.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.category}</span>
                    <p>{item.note}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <aside className="c-tech-inspector" aria-live="polite">
            <span className="c-kicker">
              {listMode ? 'Selected Technology' : 'Drag, collide, or select'}
            </span>
            {selectedNode && (
              <>
                <h3>{selectedNode.label}</h3>
                <p className="c-tech-cat">{selectedNode.category}</p>
                <p className="c-tech-note">{selectedNode.note}</p>
              </>
            )}
            <p className="c-tech-footnote">
              {filtered.length} technologies shown · Zero self-assessed percentages.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
