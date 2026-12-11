import Icon from './Icon';
import { person } from '../data/portfolio';

export default function ContactSection({ onOpenResume }) {
  return (
    <section className="c-band-navy c-contact" id="contact" aria-labelledby="contact-heading">
      <div className="c-wrap c-contact-inner">
        <span className="c-kicker">Chapter VIII · Collaborations &amp; Conversations</span>
        <h2 id="contact-heading" className="c-contact-title">
          Let’s build something <em>worth building.</em>
        </h2>
        <p className="c-contact-lead">
          Open to software engineering internships, research collaborations, open-source work, and
          technical conversations from Mumbai to anywhere in the world.
        </p>

        <div className="c-contact-primary">
          <a className="c-btn c-btn-cobalt" href={`mailto:${person.email}`}>
            <Icon name="mail" size={16} /> {person.email}
          </a>
          <a
            className="c-btn c-btn-ghost-light"
            href={person.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <Icon name="up" size={15} />
          </a>
          <a
            className="c-btn c-btn-ghost-light"
            href={person.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <Icon name="up" size={15} />
          </a>
          <button type="button" className="c-btn c-btn-ghost-light" onClick={onOpenResume}>
            <Icon name="file" size={15} /> Printable résumé
          </button>
        </div>

        <div className="c-contact-profiles" aria-label="Additional verified profiles">
          <span>Verified coding &amp; town links</span>
          <div>
            <a href={person.leetcode} target="_blank" rel="noopener noreferrer">
              LeetCode
            </a>
            <a href={person.codechef} target="_blank" rel="noopener noreferrer">
              CodeChef
            </a>
            <a href={person.hackerrank} target="_blank" rel="noopener noreferrer">
              HackerRank
            </a>
            <a href="#town/gate">Explore Developer Town 3D</a>
          </div>
        </div>
      </div>
    </section>
  );
}
