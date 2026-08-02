import { motion } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import { profile } from '../data/profile';
import { useInView } from '../hooks/useInView';

export default function About() {
  const [gridRef, gridInView] = useInView({ threshold: 0.1 });

  return (
    <section id="about" className="section about" aria-label="About Rohit Srivastava">
      <div className="container">
        <SectionHeading
          tag="SEC-02 // AI LABORATORY"
          title={
            <>
              About the <em>Operator</em>
            </>
          }
          sub="A Computer Science engineer at RGIT Mumbai building AI systems, full-stack products, and open-source tools — one mission at a time."
        />

        <div className="about__layout">
          {/* Terminal-style bio card */}
          <motion.div
            className="about__terminal"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="about__terminal-bar">
              <span className="about__dot about__dot--red" />
              <span className="about__dot about__dot--yellow" />
              <span className="about__dot about__dot--green" />
              <span className="about__terminal-title">operator_profile.rs</span>
            </div>
            <div className="about__terminal-body">
              {profile.bio.map((para, i) => (
                <p key={i} className="about__bio">
                  <span className="about__prompt" aria-hidden="true">{`[rs@command ~]$ `}</span>
                  {para}
                </p>
              ))}
              <div className="about__terminal-meta">
                <p>
                  <span className="about__key">university:</span> {profile.university}
                </p>
                <p>
                  <span className="about__key">degree:</span> {profile.degree}
                </p>
                <p>
                  <span className="about__key">clearance:</span> FULL-STACK + AI
                </p>
              </div>
              <div className="about__cursor-line">
                <span className="about__cursor" aria-hidden="true" />
              </div>
            </div>
          </motion.div>

          {/* Right column: highlights + identity ring */}
          <div className="about__side">
            <motion.div
              className="about__ring"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
            >
              <div className="about__ring-inner">
                <span className="about__initials">RS</span>
                <span className="about__ring-label">OPERATOR // AI</span>
              </div>
            </motion.div>

            <motion.div
              className="about__highlights"
              ref={gridRef}
              initial="hidden"
              animate={gridInView ? 'show' : 'hidden'}
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08 } },
              }}
            >
              {profile.highlights.map((h) => (
                <motion.div
                  key={h.label}
                  className="about__highlight"
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                  }}
                >
                  <span className="about__highlight-label">{h.label}</span>
                  <span className="about__highlight-value">{h.value}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
