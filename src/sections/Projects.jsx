import { motion } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import { featuredProject, projects } from '../data/projects';
import { useInView } from '../hooks/useInView';

export default function Projects() {
  const [gridRef, gridInView] = useInView({ threshold: 0.08 });

  return (
    <section id="projects" className="section projects" aria-label="Projects">
      <div className="container">
        <SectionHeading
          tag="SEC-05 // PROJECT VAULT"
          title={
            <>
              The <em>Project Vault</em>
            </>
          }
          sub="Classified builds — AI systems, full-stack platforms, and design engineering. Declassified for your review."
        />

        {/* Featured project */}
        <motion.article
          className="projects__featured"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="projects__featured-glow" aria-hidden="true" />

          <div className="projects__featured-body">
            <span className="projects__featured-badge">★ FLAGSHIP</span>
            <h3 className="projects__featured-name">{featuredProject.name}</h3>
            <p className="projects__featured-codename">{featuredProject.codename}</p>
            <p className="projects__featured-tagline">{featuredProject.tagline}</p>
            <p className="projects__featured-desc">{featuredProject.description}</p>

            <div className="projects__featured-stats">
              {featuredProject.stats.map((s) => (
                <div key={s.label} className="projects__featured-stat">
                  <span className="projects__featured-stat-value">{s.value}</span>
                  <span className="projects__featured-stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="projects__tags">
              {featuredProject.stack.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>

            <div className="projects__featured-actions">
              <a
                className="btn btn--primary"
                href={featuredProject.links.code}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Source <span aria-hidden="true">↗</span>
              </a>
              <span className="projects__featured-role">{featuredProject.role}</span>
            </div>
          </div>

          {/* Abstract "core visual" for the featured project */}
          <div className="projects__featured-visual" aria-hidden="true">
            <div className="projects__core">
              <div className="projects__core-ring projects__core-ring--1" />
              <div className="projects__core-ring projects__core-ring--2" />
              <div className="projects__core-heart" />
            </div>
            <span className="projects__visual-label">// SENTINEL CORE</span>
          </div>
        </motion.article>

        {/* Project grid */}
        <div className="projects__grid" ref={gridRef}>
          {projects.map((p, i) => (
            <motion.article
              key={p.id}
              className={`projects__card projects__card--${p.accent}`}
              initial={{ opacity: 0, y: 32 }}
              animate={gridInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <header className="projects__card-head">
                <span className="projects__card-codename">{p.codename}</span>
                <span className="projects__card-category">{p.category}</span>
              </header>
              <h3 className="projects__card-name">{p.name}</h3>
              <p className="projects__card-tagline">{p.tagline}</p>
              <p className="projects__card-desc">{p.description}</p>
              <div className="projects__tags projects__tags--card">
                {p.stack.slice(0, 4).map((t) => (
                  <span key={t} className="tag">
                    {t}
                  </span>
                ))}
              </div>
              <footer className="projects__card-foot">
                <span className="projects__card-status">
                  <span className="projects__card-status-dot" /> DEPLOYED
                </span>
                <a
                  href={p.links.code || p.links.case}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="projects__card-link"
                  aria-label={`Open ${p.name}`}
                >
                  OPEN FILE →
                </a>
              </footer>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
