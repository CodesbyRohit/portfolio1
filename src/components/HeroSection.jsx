import portrait from '../assets/portrait-rohit.webp';

export default function HeroSection({ onOpenResume }) {
  return (
    <section className="ds-hero" id="welcome" aria-labelledby="hero-heading">
      <div className="ds-wrap ds-hero-grid">
        <div className="ds-hero-copy">
          <p className="ds-eyebrow">Computer Engineering · Mumbai</p>

          <h1 id="hero-heading" className="ds-hero-title">
            Software built to <em>prove</em> its own claims.
          </h1>

          <p className="ds-hero-lead">
            Building static analysis tools, sandboxed verifiers, and offline-first systems.
          </p>

          <div className="ds-hero-actions">
            <a className="ds-btn ds-btn-accent" href="#work">
              Selected work
            </a>
            <button type="button" className="ds-btn ds-btn-outline" onClick={onOpenResume}>
              View résumé
            </button>
          </div>
        </div>

        <figure className="ds-hero-portrait">
          <div className="ds-medallion">
            <img
              src={portrait}
              width="536"
              height="600"
              fetchPriority="high"
              alt="Rohit Srivastava in blue sunglasses before green mountain peaks and twin waterfalls."
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
