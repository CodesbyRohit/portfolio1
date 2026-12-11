import { useState } from 'react';
import Icon from './Icon';
import { journeyItems } from '../data/portfolio';

export default function JourneyTimeline({ reduced }) {
  const [index, setIndex] = useState(0);
  const total = journeyItems.length;
  const active = journeyItems[index];

  const stepDeg = 360 / total;
  const rotation = -index * stepDeg;

  function move(delta) {
    setIndex((cur) => (cur + delta + total) % total);
  }

  function onKey(e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    }
  }

  return (
    <section className="c-band-ivory c-journey" id="journey" aria-labelledby="journey-heading">
      <div className="c-wrap">
        <header className="c-section-head">
          <div>
            <span className="c-eyebrow-dark">Chapter VI · Engineering Journey</span>
            <h2 id="journey-heading" className="c-section-title">
              Milestones across study, <em>systems, speaking &amp; code.</em>
            </h2>
          </div>
          <p className="c-section-aside">
            Rotate the chronological dial using the buttons, node markers, or arrow keys to inspect
            verified academic and builder milestones.
          </p>
        </header>

        <div className="c-journey-grid" onKeyDown={onKey}>
          <div className="c-dial-column">
            <div className="c-dial-shell" aria-label="Interactive orbital timeline">
              <svg className="c-dial-type-ring" viewBox="0 0 420 420" aria-hidden="true">
                <defs>
                  <path
                    id="dialTrack"
                    d="M 210,210 m -194,0 a 194,194 0 1,1 388,0 a 194,194 0 1,1 -388,0"
                  />
                </defs>
                <text>
                  <textPath href="#dialTrack" startOffset="2%">
                    EDUCATION · SYSTEMS · OPEN SOURCE · SPEAKING · VERIFIED · MUMBAI ·
                  </textPath>
                </text>
              </svg>
              <div
                className="c-dial-ring"
                style={{
                  transform: reduced ? 'none' : `rotate(${rotation}deg)`,
                }}
              >
                {journeyItems.map((item, idx) => {
                  const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
                  const rx = 50 + Math.cos(angle) * 44;
                  const ry = 50 + Math.sin(angle) * 44;
                  const isActive = idx === index;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`c-dial-node ${isActive ? 'is-active' : ''}`}
                      style={{
                        left: `${rx.toFixed(2)}%`,
                        top: `${ry.toFixed(2)}%`,
                        transform: reduced
                          ? 'translate(-50%, -50%)'
                          : `translate(-50%, -50%) rotate(${-rotation}deg)`,
                      }}
                      onClick={() => setIndex(idx)}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span>0{idx + 1}</span>
                      <span className="sr-only">
                        {item.year}: {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="c-dial-center" aria-live="polite">
                <span className="c-dial-year">{active.year}</span>
                <strong>{active.kind}</strong>
              </div>
            </div>

            <div className="c-dial-controls">
              <button type="button" className="c-btn c-btn-ghost-dark" onClick={() => move(-1)}>
                ← Previous
              </button>
              <span className="c-dial-counter">
                0{index + 1} / 0{total}
              </span>
              <button type="button" className="c-btn c-btn-ghost-dark" onClick={() => move(1)}>
                Next →
              </button>
            </div>
          </div>

          <div className="c-journey-details">
            <article key={active.id} className="c-journey-active" aria-live="polite">
              <span className="c-eyebrow-dark">
                {active.year} · {active.kind}
              </span>
              <h3>{active.title}</h3>
              <p className="c-journey-org">{active.org}</p>
              <p className="c-journey-summary">{active.summary}</p>
              {active.link && (
                <a
                  className="c-proof-link"
                  href={active.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {active.linkLabel} <Icon name="up" size={14} />
                </a>
              )}
            </article>

            <ol className="c-journey-index" aria-label="All timeline entries">
              {journeyItems.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`c-journey-row ${idx === index ? 'is-active' : ''}`}
                    onClick={() => setIndex(idx)}
                  >
                    <span>0{idx + 1}</span>
                    <strong>{item.title}</strong>
                    <small>{item.year}</small>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
