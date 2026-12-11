import Icon from './Icon';
import valleySmall from '../assets/town/valley-small.webp';

export default function TownInviteSection({ onOpenPostcard }) {
  return (
    <section
      className="ds-band-slate ds-town-band"
      id="explore-world"
      aria-labelledby="town-invite-heading"
    >
      <div className="ds-wrap ds-town-grid">
        <div className="ds-town-copy">
          <h2 id="town-invite-heading" className="ds-section-title">
            My Little <em>Developer Town.</em>
          </h2>
          <p className="ds-town-lead">
            Optional 3D valley world bringing case notes, verified milestones, and a shareable
            Mumbai postcard together — with a built-in illustrated fallback.
          </p>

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
              loading="lazy"
              decoding="async"
              alt="Enter interactive 3D Developer Town set inside a green mountain valley"
            />
          </a>
        </figure>
      </div>
    </section>
  );
}
