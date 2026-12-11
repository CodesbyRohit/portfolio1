import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { credibilityHighlights } from '../data/portfolio';

export default function CredibilitySection({ reduced }) {
  const ref = useRef(null);
  const [entered, setEntered] = useState(() => !!reduced);

  useEffect(() => {
    if (reduced || !ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setEntered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <section
      className={`c-band-ivory c-credibility ${entered ? 'is-visible' : ''}`}
      id="achievements"
      ref={ref}
      aria-labelledby="credibility-heading"
    >
      <div className="c-wrap">
        <header className="c-section-head">
          <div>
            <span className="c-eyebrow-dark">Chapter II · Verified Track Record</span>
            <h2 id="credibility-heading" className="c-section-title">
              Engineering <em>credibility</em> anchored in public proof.
            </h2>
          </div>
          <p className="c-section-aside">
            Every podium finish, conference agenda slot, benchmark run, and pull request listed here
            links directly to its public organizer or repository record. Unconfirmed contest
            standings are deliberately withheld.
          </p>
        </header>

        <ol className="c-ledger-grid">
          {credibilityHighlights.map((item, i) => (
            <li key={item.id} className="c-ledger-item" style={{ '--stagger': `${i * 75}ms` }}>
              <div className="c-ledger-top">
                <span className="c-ledger-index">{item.index}</span>
                <span className="c-ledger-cat">{item.category}</span>
              </div>
              <h3>{item.headline}</h3>
              <p className="c-ledger-sub">{item.subhead}</p>
              <p className="c-ledger-detail">{item.detail}</p>
              <a
                className="c-proof-link"
                href={item.proofUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.proofLabel} <Icon name="up" size={14} />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
