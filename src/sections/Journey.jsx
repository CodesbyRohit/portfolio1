import { motion } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import { timeline } from '../data/journey';
import { useInView } from '../hooks/useInView';

export default function Journey() {
  const [ref, inView] = useInView({ threshold: 0.1 });

  return (
    <section id="journey" className="section journey" aria-label="Journey and mission timeline">
      <div className="container">
        <SectionHeading
          tag="SEC-03 // MISSION CONTROL"
          title={
            <>
              Mission <em>Timeline</em>
            </>
          }
          sub="Five phases of engineering — from first-year foundations to AI systems and open-source leadership."
        />

        <div className="journey__rail" ref={ref}>
          {/* The glowing rail line */}
          <div
            className={`journey__line ${inView ? 'journey__line--active' : ''}`}
            aria-hidden="true"
          />

          {timeline.map((phase, i) => (
            <motion.article
              key={phase.phase}
              className={`journey__item journey__item--${phase.accent} ${i % 2 === 1 ? 'journey__item--alt' : ''}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12%' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Node on the rail */}
              <span className="journey__node" aria-hidden="true">
                <span className="journey__node-core" />
              </span>

              <div className="journey__card">
                <header className="journey__card-head">
                  <span className="journey__phase">{phase.phase}</span>
                  <span className="journey__period">{phase.period}</span>
                </header>
                <h3 className="journey__title">{phase.title}</h3>
                <ul className="journey__points">
                  {phase.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
