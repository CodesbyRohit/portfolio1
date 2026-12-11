import { useEffect, useRef } from 'react';
import Icon from './Icon';
import portrait from '../assets/portrait-rohit.webp';
import { projectScreenshots } from '../assets/projects';

export default function HeroSection({ reduced, onOpenResume, onOpenCase }) {
  const heroRef = useRef(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || reduced) return;
    const onMove = (e) => {
      if (window.innerWidth < 960) return;
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      el.style.setProperty('--px', nx.toFixed(3));
      el.style.setProperty('--py', ny.toFixed(3));
      el.style.setProperty('--hx', `${Math.round(((e.clientX - r.left) / r.width) * 100)}%`);
      el.style.setProperty('--hy', `${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
    };
    const onLeave = () => {
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
      el.style.setProperty('--hx', '72%');
      el.style.setProperty('--hy', '36%');
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <section className="c-hero" id="welcome" ref={heroRef} aria-label="Introduction">
      <div className="c-hero-glow" aria-hidden="true" />
      <div className="c-wrap c-hero-grid">
        <div className="c-hero-copy">
          <span className="c-kicker">
            <span className="c-kicker-dot" aria-hidden="true" />
            Beyond the Interface · The World of Rohit Srivastava
          </span>

          <h1 className="c-hero-title">
            <span className="c-reveal-line">Building software</span>
            <span className="c-reveal-line c-reveal-delay-1">
              <em>that matters.</em>
            </span>
          </h1>

          <p className="c-hero-sub c-reveal-fade c-reveal-delay-2">
            Software Engineer. Product Builder. Curious by Design.
          </p>

          <p className="c-hero-meta c-reveal-fade c-reveal-delay-2">
            Computer Engineering student at Rajiv Gandhi Institute of Technology, Mumbai — crafting
            evidence-first verification tools, graph analyzers, and offline-resilient systems.
          </p>

          <div className="c-hero-actions c-reveal-fade c-reveal-delay-3">
            <a className="c-btn c-btn-cobalt" href="#work">
              Explore my work <Icon name="arrow" size={16} />
            </a>
            <button type="button" className="c-btn c-btn-ghost-light" onClick={onOpenResume}>
              <Icon name="file" size={16} /> View résumé
            </button>
          </div>

          <dl className="c-hero-ledger" aria-label="Selected verified credentials">
            <div>
              <dt>Systems &amp; Research</dt>
              <dd>5 Featured Case Studies</dd>
            </div>
            <div>
              <dt>Hackathon Recognition</dt>
              <dd>2nd Place · Build The Invisible</dd>
            </div>
            <div>
              <dt>Community Talk</dt>
              <dd>DevFest Mumbai · Stage 3</dd>
            </div>
          </dl>
        </div>

        <div className="c-hero-stage">
          <figure className="c-portrait-plate">
            <span className="c-plate-corner c-plate-corner-tl" aria-hidden="true" />
            <span className="c-plate-corner c-plate-corner-br" aria-hidden="true" />
            <div className="c-portrait-medallion">
              <img
                src={portrait}
                width="536"
                height="600"
                fetchPriority="high"
                alt="Portrait of Rohit Srivastava in blue sunglasses with mountain waterfalls behind him."
              />
            </div>
            <figcaption>
              <span>Rohit Srivastava · RGIT Mumbai</span>
              <span>19.08° N · 72.88° E</span>
            </figcaption>
          </figure>

          <button
            type="button"
            className="c-depth-card c-depth-card-a"
            onClick={() => onOpenCase('blastradius')}
          >
            <img src={projectScreenshots.blastradius} alt="" aria-hidden="true" loading="eager" />
            <div>
              <span className="c-depth-tag">Exhibit 01 · Graph Analysis</span>
              <strong>BlastRadius</strong>
            </div>
          </button>

          <button
            type="button"
            className="c-depth-card c-depth-card-b"
            onClick={() => onOpenCase('patchproof')}
          >
            <img src={projectScreenshots.patchproof} alt="" aria-hidden="true" loading="eager" />
            <div>
              <span className="c-depth-tag">Exhibit 02 · Docker Sandbox</span>
              <strong>PatchProof AI</strong>
            </div>
          </button>
        </div>
      </div>

      <a className="c-scroll-cue" href="#gateway">
        <span>Scroll to enter exhibition</span>
        <span className="c-scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
