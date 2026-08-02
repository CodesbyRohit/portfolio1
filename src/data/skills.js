// =============================================================================
// SKILLS — Tech Arsenal
// Grouped by discipline with proficiency (0-100)
// =============================================================================

/** @type {import("./types.js").SkillDivision[]} */
export const arsenal = [
  {
    id: 'ai',
    name: 'AI Engineering',
    codename: 'DIVISION // COGNITION',
    description: 'Designing intelligent systems — LLM apps, RAG pipelines, and agentic tooling.',
    accent: 'electric',
    skills: [
      { name: 'LLM Application Development', level: 85 },
      { name: 'Retrieval-Augmented Generation', level: 80 },
      { name: 'AI Agents & Tooling', level: 75 },
      { name: 'Prompt Engineering', level: 90 },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend Engineering',
    codename: 'DIVISION // INTERFACE',
    description: 'Crafting cinematic, high-performance interfaces that users remember.',
    accent: 'crimson',
    skills: [
      { name: 'React & Modern JS', level: 90 },
      { name: 'Three.js / WebGL', level: 80 },
      { name: 'GSAP & Motion', level: 85 },
      { name: 'Responsive & Accessible UI', level: 88 },
    ],
  },
  {
    id: 'backend',
    name: 'Backend Systems',
    codename: 'DIVISION // CORE',
    description: 'Building reliable services, APIs, and data layers that hold the stack together.',
    accent: 'gold',
    skills: [
      { name: 'Node.js & Express', level: 82 },
      { name: 'REST API Design', level: 85 },
      { name: 'Databases (SQL / NoSQL)', level: 78 },
      { name: 'Authentication & Security', level: 74 },
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud & DevOps',
    codename: 'DIVISION // INFRA',
    description: 'Deploying, automating, and scaling systems on modern infrastructure.',
    accent: 'silver',
    skills: [
      { name: 'Git & GitHub Workflows', level: 90 },
      { name: 'CI/CD Foundations', level: 76 },
      { name: 'AWS Fundamentals', level: 72 },
      { name: 'Vercel / Netlify Deploys', level: 88 },
    ],
  },
];

export const tools = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Node.js',
  'Three.js',
  'GSAP',
  'Framer Motion',
  'Tailwind CSS',
  'Sass',
  'Figma',
  'MongoDB',
  'PostgreSQL',
  'Git',
  'GitHub Actions',
  'Vite',
  'Vercel',
  'Netlify',
  'AWS',
  'OpenAI APIs',
];
