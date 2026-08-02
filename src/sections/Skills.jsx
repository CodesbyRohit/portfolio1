import { motion } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import { arsenal, tools } from '../data/skills';
import { useInView } from '../hooks/useInView';

export default function Skills() {
  const [toolsRef, toolsInView] = useInView({ threshold: 0.2 });

  return (
    <section id="skills" className="section skills" aria-label="Skills and tech arsenal">
      <div className="container">
        <SectionHeading
          tag="SEC-04 // TECH ARSENAL"
          title={
            <>
              Combat-Ready <em>Stack</em>
            </>
          }
          sub="Four divisions of engineering capability — each sharpened by real projects, hackathons, and open-source battle testing."
        />

        <div className="skills__grid">
          {arsenal.map((div, i) => (
            <motion.article
              key={div.id}
              className={`skills__card skills__card--${div.accent}`}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8%' }}
              transition={{ duration: 0.6, delay: (i % 2) * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <header className="skills__card-head">
                <span className="skills__codename">{div.codename}</span>
                <h3 className="skills__name">{div.name}</h3>
                <p className="skills__desc">{div.description}</p>
              </header>

              <div className="skills__bars">
                {div.skills.map((s) => (
                  <SkillBar key={s.name} name={s.name} level={s.level} />
                ))}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Tools cloud */}
        <div className="skills__tools" ref={toolsRef}>
          <span className={`skills__tools-head ${toolsInView ? 'is-visible' : ''}`}>
            // FIELD TOOLKIT
          </span>
          <div className="skills__tools-cloud">
            {tools.map((tool, i) => (
              <motion.span
                key={tool}
                className={`skills__tool ${toolsInView ? 'is-visible' : ''}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={toolsInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.4, delay: i * 0.03 }}
              >
                {tool}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillBar({ name, level }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  return (
    <div className="skillbar" ref={ref}>
      <div className="skillbar__meta">
        <span className="skillbar__name">{name}</span>
        <span className="skillbar__level">{level}%</span>
      </div>
      <div
        className="skillbar__track"
        role="progressbar"
        aria-label={`${name} proficiency`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
      >
        <span
          className={`skillbar__fill ${inView ? 'skillbar__fill--active' : ''}`}
          style={{ '--level': `${level}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
