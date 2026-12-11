import { useState } from 'react';
import Icon from './Icon';
import { archiveProjects, featuredProjects } from '../data/portfolio';
import { projectScreenshots } from '../assets/projects';

function ArchitectureTrace({ nodes }) {
  const [active, setActive] = useState(0);
  return (
    <div className="c-arch-trace" aria-label="System architecture flow">
      <div className="c-arch-nodes" role="list">
        {nodes.map((node, idx) => (
          <button
            key={node.label}
            type="button"
            role="listitem"
            className={`c-arch-node ${active === idx ? 'is-active' : ''}`}
            onMouseEnter={() => setActive(idx)}
            onFocus={() => setActive(idx)}
            onClick={() => setActive(idx)}
          >
            <span className="c-arch-step">0{idx + 1}</span>
            <strong>{node.label}</strong>
          </button>
        ))}
      </div>
      <p className="c-arch-detail" aria-live="polite">
        <span className="c-arch-dot" aria-hidden="true" />
        <strong>{nodes[active]?.label}:</strong> {nodes[active]?.detail}
      </p>
    </div>
  );
}

export default function ProjectMuseum({ onOpenCase }) {
  const [archiveOpen, setArchiveOpen] = useState(false);

  return (
    <section className="c-museum" id="work" aria-labelledby="museum-heading">
      <div className="c-band-ivory c-museum-intro">
        <div className="c-wrap c-section-head">
          <div>
            <span className="c-eyebrow-dark">Chapter IV · Engineering Museum</span>
            <h2 id="museum-heading" className="c-section-title">
              Selected systems, inspected from <em>problem statement</em> to source lines.
            </h2>
          </div>
          <p className="c-section-aside">
            Five flagship engineering exhibits presented with genuine application screenshots,
            architecture traces, benchmark outcomes, and explicit technical limitations.
          </p>
        </div>
      </div>

      {featuredProjects.map((proj, idx) => {
        const dark = idx % 2 === 1;
        const shot = projectScreenshots[proj.screenshotKey];
        return (
          <article
            key={proj.id}
            id={`exhibit-${proj.id}`}
            data-presentation={proj.presentation}
            className={`c-exhibit c-exhibit-${proj.presentation} ${dark ? 'c-band-navy' : 'c-band-ivory'} ${
              idx % 2 === 1 ? 'is-reversed' : ''
            }`}
          >
            <div className="c-wrap c-exhibit-grid">
              <div className="c-exhibit-media">
                <div
                  className={
                    proj.presentation === 'wearable'
                      ? 'c-device-frame c-wearable-frame'
                      : 'c-device-frame'
                  }
                >
                  <div className="c-device-bar" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <code>
                      {proj.presentation === 'wearable'
                        ? '600×600 HUD · connect-src: none'
                        : proj.repo.replace('https://', '')}
                    </code>
                  </div>
                  <img
                    src={shot}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    alt={proj.screenshotAlt}
                  />
                </div>
                {proj.presentation === 'verifier' && (
                  <div className="c-verdict-strip" aria-label="Deterministic verdict states">
                    <span className="is-pass">VERIFIED_FOR_TESTED_CASES</span>
                    <span className="is-fail">FAILED_VERIFICATION</span>
                    <span className="is-warn">INCONCLUSIVE</span>
                    <span className="is-block">BLOCKED_BY_SAFETY_POLICY</span>
                  </div>
                )}
                {proj.presentation === 'provenance' && (
                  <div className="c-guardrail-strip">
                    <strong>Zero Unbound Citations:</strong> Empty evidence sets resolve directly to
                    <em> Unverified</em> prior to model invocation.
                  </div>
                )}
                <ArchitectureTrace nodes={proj.architectureFlow} />
              </div>

              <div className="c-exhibit-copy">
                <div className="c-exhibit-meta">
                  <span className="c-exhibit-index">EXHIBIT {proj.index} / 05</span>
                  <span>{proj.stack.slice(0, 3).join(' · ')}</span>
                </div>

                <h3>{proj.name}</h3>
                <p className="c-exhibit-sub">{proj.subtitle}</p>
                <p className="c-exhibit-role">{proj.role}</p>
                <p className="c-exhibit-summary">{proj.summary}</p>

                <div className="c-exhibit-facts">
                  <div>
                    <h4>Verified outcome</h4>
                    <p>{proj.results}</p>
                  </div>
                  <div>
                    <h4>Known limitation</h4>
                    <p>{proj.limitations}</p>
                  </div>
                </div>

                <ul className="c-stack-row" aria-label={`${proj.name} stack`}>
                  {proj.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                <div className="c-exhibit-actions">
                  <button
                    type="button"
                    className={`c-btn ${dark ? 'c-btn-cobalt' : 'c-btn-ink'}`}
                    onClick={() => onOpenCase(proj.id)}
                  >
                    Inspect full case study <Icon name="arrow" size={16} />
                  </button>
                  <a
                    className={`c-btn ${dark ? 'c-btn-ghost-light' : 'c-btn-ghost-dark'}`}
                    href={proj.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <Icon name="up" size={15} />
                  </a>
                  {proj.demo && (
                    <a
                      className="c-inline-link"
                      href={proj.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live demo <Icon name="up" size={14} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}

      <div className="c-band-ivory c-archive-band" id="archive">
        <div className="c-wrap">
          <div className="c-archive-head">
            <div>
              <span className="c-eyebrow-dark">Engineering Archive · Additional Systems</span>
              <h3>More shipped builds &amp; companion repositories</h3>
            </div>
            <button
              type="button"
              className="c-btn c-btn-ghost-dark"
              aria-expanded={archiveOpen}
              onClick={() => setArchiveOpen((v) => !v)}
            >
              {archiveOpen
                ? 'Collapse archive previews'
                : `Expand archive (${archiveProjects.length})`}
            </button>
          </div>

          <div className="c-archive-grid">
            {archiveProjects.map((item) => (
              <article key={item.id} className="c-archive-card">
                {archiveOpen && item.screenshotKey && projectScreenshots[item.screenshotKey] && (
                  <img
                    className="c-archive-shot"
                    src={projectScreenshots[item.screenshotKey]}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    alt={`${item.name} application interface`}
                  />
                )}
                <div className="c-archive-body">
                  <h4>{item.name}</h4>
                  <p className="c-archive-sub">{item.subtitle}</p>
                  <p>{item.summary}</p>
                  <p className="c-archive-outcome">{item.outcome}</p>
                  <div className="c-archive-links">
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
                        className="c-inline-btn"
                        onClick={() => onOpenCase(item.caseStudyId)}
                      >
                        Full case study →
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
