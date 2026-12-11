import Icon from './Icon';
import valleySmall from '../assets/town/valley-small.webp';
import { stops } from '../data/town';

export default function TownInviteSection({ onOpenPostcard }) {
  return (
    <section
      className="ds-band-slate ds-town-band"
      id="explore-world"
      aria-labelledby="town-invite-heading"
    >
      <div className="ds-wrap ds-town-grid">
        <div className="ds-town-copy">
          <p className="ds-eyebrow ds-eyebrow-light">Interactive 3D World</p>
          <h2 id="town-invite-heading" className="ds-section-title">
            My Little <em>Developer Town.</em>
          </h2>
          <p className="ds-town-lead">
            Explore seven locations across a handcrafted valley trail — drag smoothly around
            landmarks on desktop or step cleanly along fixed views on mobile.
          </p>

          <nav className="ds-town-stops" aria-label="Town stops">
            {stops.map((s) => (
              <a key={s.id} className="ds-stop-pill" href={`#town/${s.id}`}>
                {s.shortName}
              </a>
            ))}
          </nav>

          <div className="ds-town-actions">
            <a className="ds-btn ds-btn-accent" href="#town/gate">
              <Icon name="compass" size={16} /> Enter 3D Town
            </a>
            <button type="button" className="ds-btn ds-btn-outline-light" onClick={onOpenPostcard}>
              <Icon name="globe" size={16} /> Send postcard
            </button>
          </div>
        </div>

        <figure className="ds-town-frame">
          <a href="#town/gate">
            <img
              src={valleySmall}
              width="840"
              height="560"
              fetchPriority="low"
              decoding="async"
              alt="Enter interactive 3D Developer Town set inside a green mountain valley"
            />
          </a>
          <figcaption className="ds-town-badge">
            7 interactive stops · Non-3D fallback built in
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
