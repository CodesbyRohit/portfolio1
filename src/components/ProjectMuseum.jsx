import { useState } from 'react';
import Icon from './Icon';
import { archiveProjects, featuredProjects } from '../data/portfolio';

export default function ProjectMuseum({ onOpenCase }) {
  const [archiveOpen, setArchiveOpen] = useState(false);

  return (
    <section className="ds-band-paper ds-projects" id="work" aria-labelledby="projects-heading">
      <div className="ds-wrap">
        <header className="ds-section-head">
          <div>
            <p className="ds-eyebrow">Selected Work</p>
            <h2 id="projects-heading" className="ds-section-title">
              Four flagship systems.
            </h2>
          </div>
        </header>

        <div className="ds-project-list">
          {featuredProjects.map((proj) => (
            <article key={proj.id} id={`exhibit-${proj.id}`} className="ds-project-row">
              <div className="ds-project-idcol">
                <span className="ds-project-idx">{proj.index}</span>
                <h3>{proj.name}</h3>
                <p className="ds-project-sub">{proj.subtitle}</p>
              </div>

              <div className="ds-project-body">
                <dl className="ds-project-facts">
                  <div>
                    <dt>Problem</dt>
                    <dd>{proj.problem}</dd>
                  </div>
                  <div>
                    <dt>Contribution</dt>
                    <dd>{proj.contribution}</dd>
                  </div>
                  <div>
                    <dt>Outcome</dt>
                    <dd>{proj.results}</dd>
                  </div>
                </dl>

                <div className="ds-project-links">
                  <button
                    type="button"
                    className="ds-btn ds-btn-dark"
                    onClick={() => onOpenCase(proj.id)}
                  >
                    Case study <Icon name="arrow" size={15} />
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
          ))}
        </div>

        <div className="ds-archive-wrap" id="archive">
          <div className="ds-archive-bar">
            <h3>Project archive</h3>
            <button
              type="button"
              className="ds-btn ds-btn-outline"
              aria-expanded={archiveOpen}
              onClick={() => setArchiveOpen((v) => !v)}
            >
              {archiveOpen ? 'Hide archive' : `Browse archive (${archiveProjects.length})`}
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
                    {item.caseStudyId && (
                      <button
                        type="button"
                        className="ds-link-btn"
                        onClick={() => onOpenCase(item.caseStudyId)}
                      >
                        Case study →
                      </button>
                    )}
                    <a href={item.repo} target="_blank" rel="noopener noreferrer">
                      Repository <Icon name="up" size={14} />
                    </a>
                    {item.demo && (
                      <a href={item.demo} target="_blank" rel="noopener noreferrer">
                        Live demo <Icon name="up" size={14} />
                      </a>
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
