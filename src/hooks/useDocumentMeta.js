import { useEffect } from 'react';

const BASE_TITLE = 'Rohit Srivastava — Software Engineer, AI Builder & Open Source Contributor';
const BASE_DESCRIPTION =
  'Interactive AI Command Center portfolio of Rohit Srivastava — Software Engineer, AI Builder & Open Source Contributor. GSSoC Ambassador, hackathon builder.';

const SECTION_TITLES = {
  hero: BASE_TITLE,
  about: 'About — Rohit Srivastava | AI Command Center',
  journey: 'Journey — Rohit Srivastava | Mission Timeline',
  skills: 'Tech Arsenal — Rohit Srivastava | Skills',
  projects: 'Project Vault — Rohit Srivastava | Projects',
  contact: 'Contact — Rohit Srivastava | Let’s Build',
};

/**
 * Keeps <title> and meta description in sync with the active section.
 * @param {string} activeSection id of the currently visible section
 */
export function useDocumentMeta(activeSection = 'hero') {
  useEffect(() => {
    document.title = SECTION_TITLES[activeSection] || BASE_TITLE;

    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', BASE_DESCRIPTION);
    }
  }, [activeSection]);
}

export default useDocumentMeta;
