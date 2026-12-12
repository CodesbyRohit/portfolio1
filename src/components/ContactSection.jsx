import Icon from './Icon';
import { RESUME_FILENAME, RESUME_URL, credibilityHighlights, person } from '../data/portfolio';

export default function ContactSection() {
  return (
    <section className="ds-band-slate ds-closing" id="about" aria-labelledby="milestones-heading">
      <div className="ds-wrap">
        <div className="ds-about-ledger-grid" id="achievements">
          <div className="ds-about-col">
            <p className="ds-eyebrow ds-eyebrow-light">Credentials</p>
            <h2 id="milestones-heading" className="ds-section-title">
              Verified records.
            </h2>
            <p className="ds-closing-lead">
              {person.degree} at {person.school}. Every recognition listed links directly to its
              public organizer or CI source.
            </p>
          </div>

          <ul className="ds-milestone-list" aria-label="Verified milestones and credentials">
            {credibilityHighlights.map((item) => (
              <li key={item.id} className="ds-milestone-row">
                <div>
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
            <a
              className="ds-btn ds-btn-outline-light"
              href={RESUME_URL}
              download={RESUME_FILENAME}
              aria-label="Download résumé PDF"
            >
              <Icon name="file" size={14} /> Download résumé
            </a>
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
