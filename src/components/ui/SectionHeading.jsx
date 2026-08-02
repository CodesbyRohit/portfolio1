import { useInView } from '../../hooks/useInView';

/**
 * Reusable HUD-style section heading.
 * @param {string} tag    e.g. "SEC-02 // AI LABORATORY"
 * @param {import('react').ReactNode} title  render the highlight as <em>…</em>
 * @param {string} sub    optional subtitle paragraph
 */
export default function SectionHeading({ tag, title, sub }) {
  const [ref, inView] = useInView();

  return (
    <div className={`section-head ${inView ? 'is-visible' : ''}`} ref={ref}>
      <span className="section-head__tag">{tag}</span>
      <h2 className="section-head__title">{title}</h2>
      {sub && <p className="section-head__sub">{sub}</p>}
    </div>
  );
}
