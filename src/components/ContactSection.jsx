import Icon from './Icon';
import { credibilityHighlights, person } from '../data/portfolio';

export default function ContactSection({ onOpenResume }) {
  return (
    <section className="ds-band-slate ds-closing" id="about" aria-labelledby="milestones-heading">
      <div className="ds-wrap">
        <div className="ds-about-ledger-grid" id="achievements">
          <div className="ds-about-col">
            <p className="ds-eyebrow ds-eyebrow-light">Background &amp; Standards</p>
            <h2 id="milestones-heading" className="ds-section-title">
              Grounded in reproducible proof.
            </h2>
            <p className="ds-closing-lead">
              I’m a Computer Engineering student at {person.school}. Across static graph analysis,
              containerized patch testing, encrypted health stores, and offline workflows, I keep
              verifiable evidence ahead of ungrounded automation.
            </p>
          </div>

          <ul className="ds-milestone-list" aria-label="Verified milestones and credentials">
            {credibilityHighlights.map((item) => (
              <li key={item.id} className="ds-milestone-row">
                <div>
                  <span className="ds-milestone-cat">{item.category}</span>
                  <strong>{item.headline}</strong>
                  <span className="ds-milestone-sub">{item.subhead}</span>
                </div>
                <a
                  className="ds-proof-anchor"
                  href={item.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.proofLabel} <Icon name="up" size={13} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="ds-contact-divider" id="contact">
          <div className="ds-contact-head">
            <h2>Let’s build something worth building.</h2>
            <p>
              Open to software engineering internships, systems research, open-source work, and
              technical discussions.
            </p>
          </div>

          <div className="ds-contact-actions">
            <a className="ds-btn ds-btn-accent" href={`mailto:${person.email}`}>
              <Icon name="mail" size={16} /> {person.email}
            </a>
            <a
              className="ds-btn ds-btn-outline-light"
              href={person.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn <Icon name="up" size={14} />
            </a>
            <a
              className="ds-btn ds-btn-outline-light"
              href={person.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <Icon name="up" size={14} />
            </a>
            <button type="button" className="ds-btn ds-btn-outline-light" onClick={onOpenResume}>
              <Icon name="file" size={14} /> Printable résumé
            </button>
          </div>

          <div className="ds-contact-handles">
            <a href={person.leetcode} target="_blank" rel="noopener noreferrer">
              LeetCode
            </a>
            <a href={person.codechef} target="_blank" rel="noopener noreferrer">
              CodeChef
            </a>
            <a href={person.hackerrank} target="_blank" rel="noopener noreferrer">
              HackerRank
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
