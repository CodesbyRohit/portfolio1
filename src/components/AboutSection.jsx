import Icon from './Icon';
import portrait from '../assets/portrait-rohit.webp';
import { person } from '../data/portfolio';

export default function AboutSection() {
  return (
    <section className="c-band-navy c-about" id="about" aria-labelledby="about-heading">
      <div className="c-wrap c-about-grid">
        <div className="c-about-portrait">
          <figure className="c-about-frame">
            <div className="c-portrait-medallion">
              <img
                src={portrait}
                width="536"
                height="600"
                loading="lazy"
                decoding="async"
                alt="Portrait of Rohit Srivastava in blue sunglasses standing before mountain peaks and twin waterfalls."
              />
            </div>
            <figcaption>
              <span>Rohit Srivastava · Mumbai</span>
              <span>RGIT Computer Engineering</span>
            </figcaption>
          </figure>
        </div>

        <div className="c-about-copy">
          <span className="c-kicker">Chapter III · The Engineer Behind the Craft</span>
          <h2 id="about-heading" className="c-about-quote">
            “I’m Rohit, a computer engineering student and software builder exploring the
            intersection of <em>reliable engineering</em>, intelligent systems and meaningful
            product experiences.”
          </h2>
          <p className="c-about-body">
            I enjoy turning complex problems into practical software. Across static Python
            dependency graphs, Dockerized test verifiers, encrypted document vaults, and offline
            clinical checklists, one rule stays constant: never ship a verdict a user cannot trace
            back to real evidence.
          </p>

          <dl className="c-about-meta">
            <div>
              <dt>Institution</dt>
              <dd>{person.school}</dd>
            </div>
            <div>
              <dt>Discipline</dt>
              <dd>{person.degree} · Systems &amp; Full-Stack</dd>
            </div>
            <div>
              <dt>Core Principle</dt>
              <dd>Deterministic verification beside assistive AI</dd>
            </div>
            <div>
              <dt>Open Source</dt>
              <dd>
                <a
                  className="c-inline-link"
                  href={person.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/CodesbyRohit <Icon name="up" size={14} />
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
