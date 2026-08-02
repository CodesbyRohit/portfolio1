// =============================================================================
// PROFILE — Rohit Srivastava
// Source of truth: resume + prompt details
// =============================================================================

/** @type {import('./types.js').Profile} */
export const profile = {
  name: 'Rohit Srivastava',
  shortName: 'Rohit',
  codename: 'OPERATOR RS',
  title: 'Software Engineer',
  roles: ['Software Engineer', 'AI Builder', 'Open Source Contributor', 'Computer Science Student'],
  location: 'Mumbai, India',
  university: 'RGIT Mumbai (Rajiv Gandhi Institute of Technology)',
  degree: 'B.E. — Computer Science',
  email: 'rsironman0210@gmail.com',
  tagline:
    'I engineer intelligent systems, ship full-stack products, and build in public for the open-source community.',
  bio: [
    'I am a Computer Science engineer at RGIT Mumbai who treats every project like a mission — from AI-powered systems and full-stack web apps to open-source tools used by developers around the world.',
    'My work sits at the intersection of artificial intelligence, modern frontend engineering, and performance. I have shipped AI assistants, rebuilt products through multiple iterations (DUGOUT v4), and redesigned experiences end-to-end (Zara UX Redesign).',
    'Beyond building, I give back: as a GSSoC Ambassador and Contributor, a Google Product Expert, and a participant in programs like Nexus Spring of Code and Social Summer of Code, I believe great software is built together.',
  ],
  highlights: [
    { label: 'Google Product Expert', value: 'Certified product specialist' },
    { label: 'GSSoC Ambassador', value: 'Open-source leadership' },
    { label: 'MongoDB AI Badge', value: 'AI & data engineering' },
    { label: 'Google Analytics Certified', value: 'Data-driven decisioning' },
    { label: 'AWS & Forage Simulations', value: 'Cloud architecture fundamentals' },
    { label: 'Frontend Arena', value: 'Competitive frontend engineering' },
  ],
  stats: [
    { value: '10+', label: 'Projects Built' },
    { value: '4+', label: 'Hackathons' },
    { value: '3', label: 'Open-Source Programs' },
    { value: '∞', label: 'Curiosity Units' },
  ],
};

/** @type {import('./types.js').Social[]} */
export const socials = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@CodesbyRohit',
    url: 'https://github.com/CodesbyRohit',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: '/in/rohit-srivastava-639358353',
    url: 'https://www.linkedin.com/in/rohit-srivastava-639358353',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@rohit.in.devmode',
    url: 'https://www.instagram.com/rohit.in.devmode',
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'rsironman0210@gmail.com',
    url: 'mailto:rsironman0210@gmail.com',
  },
];

// Placeholder channels — ready to activate (per request)
export const futureChannels = [
  'LeetCode',
  'CodeChef',
  'Codeforces',
  'HackerRank',
  'Devfolio',
  'Kaggle',
  'Google Developer Profile',
  'Hugging Face',
  'Medium',
  'Hashnode',
  'YouTube',
  'Discord',
  'Telegram',
];
