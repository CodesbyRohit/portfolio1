import { useState } from 'react';
import Icon from './Icon';
import { archiveProjects, featuredProjects } from '../data/portfolio';
import { projects as townProjects } from '../data/town';
import { projectScreenshots } from '../assets/projects';

export default function ProjectCaseModal({ initialId = 'blastradius', onSelectProject }) {
  const [shareNote, setShareNote] = useState('');

  const archivedCases = archiveProjects.filter((item) => Boolean(item.caseStudyId));
  const seenIds = new Set([
    ...featuredProjects.map((p) => p.id),
    ...archivedCases.map((p) => p.id),
  ]);

  const allCases = [
    ...featuredProjects,
    ...archivedCases.map((ap) => {
      if (ap.problem) return ap;
      const tp = townProjects.find((item) => item.id === ap.caseStudyId);
      if (!tp) return ap;
      return {
        id: tp.id,
        index: 'ARC',
        name: tp.name,
        subtitle: tp.subtitle,
        summary: tp.summary,
        problem: tp.case.find(([k]) => k === 'Problem')?.[1] || '',
        engineeringSolution: tp.case.find(([k]) => k === 'Solution')?.[1] || '',
        architectureDetail: tp.case.find(([k]) => k === 'Architecture')?.[1] || '',
        decisions: [tp.case.find(([k]) => k === 'Technical decisions')?.[1] || ''].filter(Boolean),
        challenges: tp.case.find(([k]) => k === 'Implementation')?.[1] || '',
        results: tp.case.find(([k]) => k === 'Verified outcomes')?.[1] || '',
        limitations: tp.case.find(([k]) => k === 'Limitations')?.[1] || '',
        stack: tp.stack,
        repo: tp.repo,
        demo: tp.demo,
        screenshotKey: ap.screenshotKey || (tp.id === 'urbanbreathe' ? 'urbanbreathe' : null),
        screenshotAlt: ap.screenshotAlt || `${tp.name} application interface`,
        sources: tp.sources,
      };
    }),
    ...townProjects
      .filter((tp) => !seenIds.has(tp.id))
      .map((tp) => ({
        id: tp.id,
        index: 'ARC',
        name: tp.name,
        subtitle: tp.subtitle,
        summary: tp.summary,
        problem: tp.case.find(([k]) => k === 'Problem')?.[1] || '',
        engineeringSolution: tp.case.find(([k]) => k === 'Solution')?.[1] || '',
        architectureDetail: tp.case.find(([k]) => k === 'Architecture')?.[1] || '',
        decisions: [tp.case.find(([k]) => k === 'Technical decisions')?.[1] || ''].filter(Boolean),
        challenges: tp.case.find(([k]) => k === 'Implementation')?.[1] || '',
        results: tp.case.find(([k]) => k === 'Verified outcomes')?.[1] || '',
        limitations: tp.case.find(([k]) => k === 'Limitations')?.[1] || '',
        stack: tp.stack,
        repo: tp.repo,
        demo: tp.demo,
        screenshotKey: tp.id === 'urbanbreathe' ? 'urbanbreathe' : null,
        screenshotAlt: `${tp.name} application interface`,
        sources: tp.sources,
      })),
  ];

  const active = allCases.find((p) => p.id === initialId) || allCases[0];
  const screenshot = active.screenshotKey ? projectScreenshots[active.screenshotKey] : null;

  async function copyShareUrl() {
    const url = new URL(location.href);
    url.hash = 'case/' + active.id;
    try {
      await navigator.clipboard.writeText(url.href);
      setShareNote(`Copied share link: ${url.href}`);
    } catch {
      setShareNote(url.href);
    }
  }

  return (
    <article className="c-case-modal">
      <div className="project-switcher" role="tablist" aria-label="Switch case study">
        {allCases.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === active.id}
            className={item.id === active.id ? 'tab-pill is-active' : 'tab-pill'}
            onClick={() => {
              setShareNote('');
              onSelectProject(item.id);
            }}
          >
            {item.name}
          </button>
        ))}
      </div>

      <p className="lead">{active.subtitle}</p>
      {active.role && <p className="c-modal-role">{active.role}</p>}

      <div className="tags">
        {active.stack.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>

      {screenshot && (
        <figure className="c-modal-shot">
          <img src={screenshot} width="1200" height="750" alt={active.screenshotAlt} />
        </figure>
      )}

      {active.architectureFlow && (
        <section>
          <h3>Architecture pipeline</h3>
          <ol className="c-modal-flow">
            {active.architectureFlow.map((step) => (
              <li key={step.label}>
                <strong>{step.label}</strong>
                <span>{step.detail}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section>
        <h3>Problem</h3>
        <p>{active.problem}</p>
      </section>

      <section>
        <h3>Solution &amp; architecture</h3>
        <p>{active.engineeringSolution}</p>
        {active.architectureDetail && <p>{active.architectureDetail}</p>}
      </section>

      <section>
        <h3>Key engineering decisions</h3>
        <ul>
          {active.decisions.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Technical challenges</h3>
        <p>{active.challenges}</p>
      </section>

      <section>
        <h3>Verified outcomes</h3>
        <p>{active.results}</p>
      </section>

      <section>
        <h3>Known limitations</h3>
        <p>{active.limitations}</p>
      </section>

      <section>
        <h3>Pinned repository evidence</h3>
        <ul>
          {active.sources.map(([label, url]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="actions">
        <a className="btn dark" href={active.repo} target="_blank" rel="noopener noreferrer">
          GitHub repository <Icon name="up" />
        </a>
        {active.demo && (
          <a className="btn light" href={active.demo} target="_blank" rel="noopener noreferrer">
            Live demonstration <Icon name="up" />
          </a>
        )}
        <button type="button" className="btn light" onClick={copyShareUrl}>
          Share URL
        </button>
      </div>
      {shareNote && (
        <p className="share-status" role="status">
          {shareNote}
        </p>
      )}
    </article>
  );
}
