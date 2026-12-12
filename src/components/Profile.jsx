import { useState } from 'react';
import {
  RESUME_FILENAME,
  RESUME_URL,
  coffeeTopics,
  milestones,
  openSourceContributions,
  person,
  projects,
  writings,
} from '../data/town';
import { featuredProjects } from '../data/portfolio';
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
        <a href={person.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn <Icon name="up" size={14} />
        </a>
        <a href={person.github} target="_blank" rel="noopener noreferrer">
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
      <a className="text-link" href={person.github} target="_blank" rel="noopener noreferrer">
        My open-source work <Icon name="up" />
      </a>
    </>
  );
}

export function CaseStudy({ initialId = 'nirnay', onSelectProject }) {
  const [selectedId, setSelectedId] = useState(
    projects.some((p) => p.id === initialId) ? initialId : 'nirnay',
  );
  const [share, setShare] = useState('');
  const active = projects.find((p) => p.id === selectedId) || projects[0];

  function switchProject(id) {
    setSelectedId(id);
    setShare('');
    onSelectProject?.(id);
  }

  async function copyLink() {
    const url = new URL(location.href);
    url.hash = 'project/' + active.id;
    try {
      await navigator.clipboard.writeText(url.href);
      setShare('Project link copied.');
    } catch {
      setShare(url.href);
    }
  }

  return (
    <article>
      <div className="project-switcher" role="tablist" aria-label="Select project case study">
        {projects.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === active.id}
            className={p.id === active.id ? 'tab-pill is-active' : 'tab-pill'}
            onClick={() => switchProject(p.id)}
          >
            {p.name}
          </button>
        ))}
      </div>
      <p className="lead">{active.subtitle}</p>
      <div className="tags">
        {active.stack.map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      {active.case.map(([label, copy]) => (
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
        {active.sources.map(([label, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
      <div className="actions">
        <a className="btn dark" href={active.repo} target="_blank" rel="noopener noreferrer">
          GitHub <Icon name="up" />
        </a>
        {active.demo && (
          <a className="btn light" href={active.demo} target="_blank" rel="noopener noreferrer">
            Live demo <Icon name="up" />
          </a>
        )}
      </div>
    </article>
  );
}

export function LibraryView({ onOpenProject }) {
  return (
    <div className="modal-stack">
      <p>
        Design notes, benchmark specifications and evaluation protocols authored across my public
        repositories.
      </p>
      {writings.map((w) => (
        <section key={w.title} className="info-card">
          <span className="eyebrow">{w.date}</span>
          <h3>{w.title}</h3>
          <p>{w.summary}</p>
          <a className="text-link" href={w.url}>
            {w.label} <Icon name="up" size={14} />
          </a>
        </section>
      ))}
      <h3>System architecture case studies</h3>
      <div className="actions">
        {projects.map((p) => (
          <button key={p.id} className="btn light" onClick={() => onOpenProject(p.id)}>
            {p.name} <Icon name="arrow" size={15} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ParkView() {
  return (
    <div className="modal-stack">
      <p>
        Verified organizer records, speaking agendas and merged external open-source pull requests.
      </p>
      {milestones.map((m) => (
        <section key={m.title} className="info-card">
          <span className="eyebrow">{m.date}</span>
          <h3>{m.title}</h3>
          <p>{m.description}</p>
          <a className="text-link" href={m.url}>
            {m.label} <Icon name="up" size={14} />
          </a>
        </section>
      ))}
      <h3>Merged open-source contributions</h3>
      {openSourceContributions.map((pr) => (
        <section key={pr.repo} className="info-card">
          <span className="eyebrow">{pr.date}</span>
          <h3>{pr.repo}</h3>
          <p>{pr.summary}</p>
          <a className="text-link" href={pr.url}>
            {pr.label} <Icon name="up" size={14} />
          </a>
        </section>
      ))}
    </div>
  );
}

export function CafeView() {
  return (
    <div className="modal-stack">
      <p>
        Pull up a chair at the Community Café. Pick a topic to start a direct email thread, or
        connect on LinkedIn and GitHub.
      </p>
      <div className="topic-grid">
        {coffeeTopics.map((t) => (
          <a
            key={t.title}
            className="info-card topic-card"
            href={`mailto:${person.email}?subject=${encodeURIComponent(t.subject)}`}
          >
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <span className="text-link">
              Start a note <Icon name="arrow" size={14} />
            </span>
          </a>
        ))}
      </div>
      <div className="actions">
        <a className="btn dark" href={person.linkedin}>
          Connect on LinkedIn <Icon name="up" size={14} />
        </a>
        <a className="btn light" href={person.github}>
          Explore GitHub <Icon name="up" size={14} />
        </a>
      </div>
    </div>
  );
}

export function PlazaView({ onOpenPostcard }) {
  return (
    <div className="modal-stack">
      <p>
        Made in Mumbai, open to curious builders everywhere. Create a custom town postcard or
        connect across engineering platforms.
      </p>
      <button type="button" className="btn dark" onClick={onOpenPostcard}>
        <Icon name="globe" /> Create & download developer postcard
      </button>
      <div className="stamp-list">
        <div>
          <Icon name="globe" size={24} />
          <div>
            <strong>LinkedIn</strong>
            <small>Collaborations, talks & engineering updates</small>
          </div>
          <a href={person.linkedin}>Open</a>
        </div>
        <div>
          <Icon name="tool" size={24} />
          <div>
            <strong>GitHub</strong>
            <small>Public repositories, benchmarks & pull requests</small>
          </div>
          <a href={person.github}>Open</a>
        </div>
        <div>
          <Icon name="book" size={24} />
          <div>
            <strong>LeetCode · CodeChef · HackerRank</strong>
            <small>Competitive programming & problem-solving handles</small>
          </div>
          <span className="inline-links">
            <a href={person.leetcode}>LeetCode</a> · <a href={person.codechef}>CodeChef</a> ·{' '}
            <a href={person.hackerrank}>HackerRank</a>
          </span>
        </div>
      </div>
    </div>
  );
}

export function Professional({ openCase, printable = false }) {
  const MainHeading = printable ? 'h2' : 'h1';
  const SectionHeading = printable ? 'h3' : 'h2';
  const ItemHeading = printable ? 'h4' : 'h3';
  return (
    <section className="professional wrap" id={printable ? 'resume-profile' : 'profile'}>
      <span className="eyebrow">Professional profile</span>
      <MainHeading>{person.name}</MainHeading>
      <p className="lead">{person.introduction}</p>
      <About heading={SectionHeading} />
      <hr />
      <SectionHeading>Selected engineering systems</SectionHeading>
      {featuredProjects.map((proj) => (
        <section key={proj.id}>
          <ItemHeading>{proj.name}</ItemHeading>
          <p>{proj.summary}</p>
          {printable ? (
            <a href={proj.repo} target="_blank" rel="noopener noreferrer">
              {proj.repo}
            </a>
          ) : (
            <button className="btn dark" onClick={() => openCase(proj.id)}>
              Read {proj.name} case study <Icon name="arrow" />
            </button>
          )}
        </section>
      ))}
      <hr />
      <SectionHeading>Achievements & speaking</SectionHeading>
      {milestones.map((m) => (
        <section key={m.title}>
          <span className="eyebrow">{m.date}</span>
          <ItemHeading>{m.title}</ItemHeading>
          <p>{m.description}</p>
          <a href={m.url} target="_blank" rel="noopener noreferrer">
            {m.label}
          </a>
        </section>
      ))}
      <hr />
      <SectionHeading>Engineering writing & open source</SectionHeading>
      {writings.map((w) => (
        <section key={w.title}>
          <span className="eyebrow">{w.date}</span>
          <ItemHeading>{w.title}</ItemHeading>
          <p>{w.summary}</p>
          <a href={w.url} target="_blank" rel="noopener noreferrer">
            {w.label}
          </a>
        </section>
      ))}
      {openSourceContributions.map((pr) => (
        <section key={pr.repo}>
          <span className="eyebrow">{pr.date}</span>
          <ItemHeading>{pr.repo}</ItemHeading>
          <p>{pr.summary}</p>
          <a href={pr.url} target="_blank" rel="noopener noreferrer">
            {pr.label}
          </a>
        </section>
      ))}
      <hr />
      <div className="actions">
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          Résumé PDF
        </a>
        <a href={RESUME_URL} download={RESUME_FILENAME}>
          Download PDF
        </a>
        <a href={'mailto:' + person.email}>{person.email}</a>
      </div>
    </section>
  );
}
