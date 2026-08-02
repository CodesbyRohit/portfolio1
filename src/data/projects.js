// =============================================================================
// PROJECTS — Project Vault
// Descriptions verified against the actual repositories (Aug 2026).
// =============================================================================

/** @type {import('./types.js').FeaturedProject} */
export const featuredProject = {
  id: 'sentinelforge-ai',
  name: 'SentinelForge AI',
  codename: 'PROJECT // SENTINEL',
  tagline: 'An AI-powered security intelligence console that turns raw signals into decisions.',
  description:
    'SentinelForge AI is my flagship AI engineering build — a security intelligence console that turns messy security signals and underperforming websites into clear decisions, predictions, and fixes. Built as a hackathon demo, it layers LLM reasoning over a battle-tested command-center interface, entirely client-side.',
  role: 'Creator · AI Engineer',
  stack: ['JavaScript', 'LLM APIs', 'Security Intelligence', 'Command Console'],
  stats: [
    { value: 'AI', label: 'Core Engine' },
    { value: 'LLM', label: 'Reasoning Layer' },
    { value: '100%', label: 'Client-Side' },
  ],
  highlights: [
    'Turns raw security signals into decisions, predictions, and fixes',
    'LLM-powered explanation of incidents and response artifacts',
    'Static, zero-backend demo — works straight from index.html',
  ],
  links: {
    demo: 'https://github.com/CodesbyRohit/SentinelForgeAI',
    code: 'https://github.com/CodesbyRohit/SentinelForgeAI',
  },
};

/** @type {import('./types.js').Project[]} */
export const projects = [
  {
    id: 'dugout-v4',
    name: 'DUGOUT v4',
    codename: 'PROJECT // DUGOUT',
    tagline: 'Broadcast-grade cricket analytics, rebuilt as a battle OS.',
    description:
      'DUGOUT v4 is a sports war-room operating system — it interprets match pressure, tactical shifts, and team momentum in real time. Rebuilt through four iterations with an agentic engine, live WebSocket telemetry, and session-state persistence.',
    stack: ['React', 'Node.js', 'Express', 'WebSockets', 'LLM APIs'],
    category: 'Full Stack',
    accent: 'electric',
    links: { code: 'https://github.com/CodesbyRohit/dugout-combat-os' },
  },
  {
    id: 'frames',
    name: 'F.R.A.M.S',
    codename: 'PROJECT // FRAMS',
    tagline: 'Face-recognition attendance management with a SaaS-style dashboard.',
    description:
      'F.R.A.M.S is a frontend-only biometric attendance platform — real-time face recognition powered by face-api.js, KPI stat cards, attendance trend charts, identity distribution, and a live activity feed in a professional analytics dashboard.',
    stack: ['JavaScript', 'Face Recognition', 'Canvas', 'Dashboards'],
    category: 'AI + Frontend',
    accent: 'crimson',
    links: { code: 'https://github.com/CodesbyRohit/FRAMS' },
  },
  {
    id: 'zara-ux',
    name: 'Zara UX Redesign',
    codename: 'PROJECT // ZARA',
    tagline: 'A UX case study reimagining the fast-fashion shopping experience.',
    description:
      'A UX redesign study for Zara — user research, information architecture, wireframes, and an interactive prototype (Next.js / TypeScript) focused on reducing friction and elevating the mobile shopping journey.',
    stack: ['Next.js', 'TypeScript', 'Prototyping', 'Design Systems'],
    category: 'UX / Design',
    accent: 'gold',
    links: { case: 'https://github.com/CodesbyRohit/zara' },
  },
];
