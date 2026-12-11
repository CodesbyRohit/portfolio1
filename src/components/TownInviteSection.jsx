import Icon from './Icon';
import valleySmall from '../assets/town/valley-small.webp';
import { townExhibits } from '../data/portfolio';

export default function TownInviteSection({ onOpenPostcard }) {
  return (
    <section
      className="c-band-ivory c-town-invite"
      id="explore-world"
      aria-labelledby="town-invite-heading"
    >
      <div className="c-wrap c-town-grid">
        <div className="c-town-copy">
          <span className="c-eyebrow-dark">Chapter VII · Optional Interactive World</span>
          <h2 id="town-invite-heading" className="c-section-title">
            Prefer to wander? Step into <em>My Little Developer Town.</em>
          </h2>
          <p className="c-town-lead">
            Every project, bookmark, and postcard above also lives inside an optional interactive 3D
            miniature Sahyadri valley built with Three.js and React Three Fiber — loaded only when
            you choose to explore it.
          </p>

          <ul className="c-town-wings">
            {townExhibits.map((wing) => (
              <li key={wing.stopId}>
                <a href={`#town/${wing.stopId}`}>
                  <strong>{wing.wing}</strong>
                  <span>{wing.caption}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="c-town-actions">
            <a className="c-btn c-btn-ink" href="#town/gate">
              <Icon name="compass" size={16} /> Explore my world (3D)
            </a>
            <button type="button" className="c-btn c-btn-ghost-dark" onClick={onOpenPostcard}>
              <Icon name="globe" size={16} /> Custom postcard
            </button>
          </div>
        </div>

        <figure className="c-town-preview">
          <img
            src={valleySmall}
            width="840"
            height="560"
            loading="lazy"
            decoding="async"
            alt="Illustrated entrance to My Little Developer Town in a Sahyadri valley."
          />
          <figcaption>
            <span>Optional WebGL 3D world · Lazy-loaded on demand</span>
            <span>Illustrated fallback built in</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
