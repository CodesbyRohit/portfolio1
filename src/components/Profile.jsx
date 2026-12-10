import { useState } from 'react';
import { person, project, milestones } from '../data/town';
import Icon from './Icon';
export function Contact() {
  return (
    <section className="contact" id="contact" tabIndex="-1">
      <div>
        <span className="eyebrow">Community café</span>
        <h2>Let’s have a virtual coffee.</h2>
        <p>
          Have an open-source idea, a collaboration in mind, or a talk to plan? I’d love to hear
          from you.
        </p>
      </div>
      <div className="contacts">
        <a className="btn dark" href={'mailto:' + person.email}>
          <Icon name="mail" /> Email Rohit
        </a>
        <a href={person.linkedin}>
          LinkedIn <Icon name="up" size={14} />
        </a>
        <a href={person.github}>
          GitHub <Icon name="up" size={14} />
        </a>
      </div>
    </section>
  );
}
export function About({ heading: Heading = 'h3' }) {
  return (
    <>
      <span className="eyebrow">Education & interests</span>
      <Heading>{person.degree}</Heading>
      <p>{person.school}</p>
      <p>{person.philosophy}</p>
      <a className="text-link" href={person.github}>
        My open-source work <Icon name="up" />
      </a>
    </>
  );
}
export function CaseStudy() {
  const [share, setShare] = useState('');
  async function copyLink() {
    const url = new URL(location.href);
    url.hash = 'project/nirnay';
    try {
      await navigator.clipboard.writeText(url.href);
      setShare('Project link copied.');
    } catch {
      setShare(url.href);
    }
  }
  return (
    <article>
      <p className="lead">{project.subtitle}</p>
      <div className="tags">
        {project.stack.map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      {project.case.map(([label, copy]) => (
        <section key={label}>
          <h3>{label}</h3>
          <p>{copy}</p>
        </section>
      ))}
      <button className="btn light" onClick={copyLink}>
        Copy project link
      </button>
      <p role="status" className="share-status">
        {share}
      </p>
      <h3>Source notes</h3>
      <ul>
        {project.sources.map(([label, url]) => (
          <li key={url}>
            <a href={url}>{label}</a>
          </li>
        ))}
      </ul>
      <div className="actions">
        <a className="btn dark" href={project.repo}>
          GitHub <Icon name="up" />
        </a>
        <a className="btn light" href={project.demo}>
          Live demo <Icon name="up" />
        </a>
      </div>
    </article>
  );
}
export function Professional({ openCase, printable = false }) {
  return (
    <section className="professional wrap" id={printable ? 'resume-profile' : 'profile'}>
      <span className="eyebrow">Professional profile</span>
      <h1>{person.name}</h1>
      <p className="lead">{person.introduction}</p>
      <About heading="h2" />
      <hr />
      <h2>Selected project</h2>
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      {printable ? (
        <a href={project.repo}>{project.repo}</a>
      ) : (
        <button className="btn dark" onClick={openCase}>
          Read case study <Icon name="arrow" />
        </button>
      )}
      <hr />
      <h2>Achievements & speaking</h2>
      {milestones.map((m) => (
        <section key={m.title}>
          <span className="eyebrow">{m.date}</span>
          <h3>{m.title}</h3>
          <p>{m.description}</p>
          <a href={m.url}>{m.label}</a>
        </section>
      ))}
      <hr />
      <p>
        <a href={'mailto:' + person.email}>{person.email}</a>
      </p>
    </section>
  );
}
