import { useState } from 'react';
import Icon from './Icon';
import { archiveProjects, featuredProjects } from '../data/portfolio';
import { projectScreenshots } from '../assets/projects';

export default function ProjectMuseum({ onOpenCase }) {
  const [archiveOpen, setArchiveOpen] = useState(false);

  return (
    <section className="ds-band-paper ds-projects" id="work" aria-labelledby="projects-heading">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Selected Work</p>
            <h2 id="projects-heading" className="ds-section-title">
              Five systems, open from summary to source lines.
            </h2>
          </div>
          <p className="ds-section-note">
            Open any case study for architecture diagrams, trade-offs, verified test results, and
            known limitations.
          </p>
        </header>

        <div className="ds-project-list">
          {featuredProjects.map((proj) => {
            const shot = projectScreenshots[proj.screenshotKey];
            return (
              <article key={proj.id} id={`exhibit-${proj.id}`} className="ds-project-row">
                <button
                  type="button"
                  className="ds-project-thumb"
                  onClick={() => onOpenCase(proj.id)}
                  aria-label={`Open ${proj.name} case study`}
                >
                  <img
                    src={shot}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    alt={proj.screenshotAlt}
                  />
                </button>

                <div className="ds-project-body">
                  <div className="ds-project-top">
                    <span className="ds-project-idx">{proj.index}</span>
                    <span className="ds-project-stack">{proj.stack.slice(0, 4).join(' · ')}</span>
                  </div>

                  <h3>{proj.name}</h3>
                  <p className="ds-project-sub">{proj.subtitle}</p>
                  <p className="ds-project-role">{proj.role}</p>

                  <div className="ds-project-links">
                    <button
                      type="button"
                      className="ds-btn ds-btn-dark"
                      onClick={() => onOpenCase(proj.id)}
                    >
                      Read case study <Icon name="arrow" size={15} />
                    </button>
                    <a
                      className="ds-link-inline"
                      href={proj.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      GitHub <Icon name="up" size={14} />
                    </a>
                    {proj.demo && (
                      <a
                        className="ds-link-inline"
                        href={proj.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live demo <Icon name="up" size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="ds-archive-wrap" id="archive">
          <div className="ds-archive-bar">
            <h3>Additional systems</h3>
            <button
              type="button"
              className="ds-btn ds-btn-outline"
              aria-expanded={archiveOpen}
              onClick={() => setArchiveOpen((v) => !v)}
            >
              {archiveOpen
                ? 'Hide additional systems'
                : `Show more builds (${archiveProjects.length})`}
            </button>
          </div>

          {archiveOpen && (
            <div className="ds-archive-grid">
              {archiveProjects.map((item) => (
                <article key={item.id} className="ds-archive-card">
                  <h4>{item.name}</h4>
                  <p className="ds-archive-sub">{item.subtitle}</p>
                  <p>{item.summary}</p>
                  <div className="ds-archive-links">
                    <a href={item.repo} target="_blank" rel="noopener noreferrer">
                      Repository <Icon name="up" size={14} />
                    </a>
                    {item.demo && (
                      <a href={item.demo} target="_blank" rel="noopener noreferrer">
                        Live demo <Icon name="up" size={14} />
                      </a>
                    )}
                    {item.caseStudyId && (
                      <button
                        type="button"
                        className="ds-link-btn"
                        onClick={() => onOpenCase(item.caseStudyId)}
                      >
                        Case study →
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
