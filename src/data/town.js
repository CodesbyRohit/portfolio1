export const person = {
  name: 'Rohit Srivastava',
  degree: 'Computer Engineering',
  school: 'Rajiv Gandhi Institute of Technology, Mumbai',
  introduction: 'I build things, explore ideas, and love meeting curious people.',
  bio: 'I’m a computer engineering student from Mumbai, India, turning ideas into meaningful software and learning something new along the way.',
  email: 'rsironman0210@gmail.com',
  github: 'https://github.com/CodesbyRohit',
  linkedin: 'https://www.linkedin.com/in/rohit-srivastava-639358353/',
  philosophy:
    'I like software that can explain its decisions. In my projects, that means keeping evidence beside a verdict and making important workflows work offline.',
};
export const stops = [
  {
    id: 'gate',
    name: 'Welcome Gate',
    topic: 'Start here',
    description: 'Meet Little Rohit at the entrance to the valley.',
    icon: 'pin',
  },
  {
    id: 'home',
    name: 'Rohit’s Home',
    topic: 'About me',
    description: 'Step inside for my story, studies and interests.',
    icon: 'home',
  },
  {
    id: 'workshop',
    name: 'Builder’s Workshop',
    topic: 'Projects',
    description: 'Discover the inventions on my workbench.',
    icon: 'tool',
  },
];
const revision =
  'https://github.com/CodesbyRohit/NIRNAY/blob/d47b32cc8720b3f06b89c08ccf353b76a74d63d9';
export const project = {
  id: 'nirnay',
  name: 'NIRNAY',
  subtitle: 'A detective machine for financial claims',
  summary:
    'A forwarded investment tip can hide several claims in a single sentence. NIRNAY follows each one back to its sources.',
  stack: ['Next.js', 'FastAPI', 'Python'],
  repo: 'https://github.com/CodesbyRohit/NIRNAY',
  demo: 'https://nirnay-blond.vercel.app/',
  case: [
    [
      'Problem',
      'A message can combine a return promise, a registration claim and a deadline. One overall verdict hides which parts have evidence.',
    ],
    [
      'Who it serves',
      'Readers evaluating forwarded financial messages who want to inspect the basis for an assessment.',
    ],
    [
      'Solution',
      'Split the message into individual claims, retrieve evidence for each one and show the source beside the assessment.',
    ],
    [
      'Architecture',
      'A Next.js client collects text and consent. A FastAPI service redacts common identifiers, extracts claims, retrieves and ranks sources, then checks model-generated citations against the retrieved set.',
    ],
    [
      'Technical decisions',
      'A deterministic ranker scores sources before assessment. An empty evidence set produces an unverified result. Snippet-only evidence limits how strong a conclusion can be.',
    ],
    [
      'Implementation',
      'Rohit contributed the retrieval engine and results interface. The service handles consent, evidence origin and citation validation separately so each decision can be inspected.',
    ],
    [
      'Verified outcomes',
      'The public implementation exposes claim-level results. Repository tests specify the expected behavior for missing evidence, unrelated sources and invalid citations. GDG Baroda lists NIRNAY in its community showcase.',
    ],
    [
      'Limitations',
      'Source availability and interpretation affect every verdict. Pattern-based redaction can miss identifiers. The prototype has no established real-world accuracy rate and offers no investment advice.',
    ],
  ],
  sources: [
    ['GDG Baroda community showcase', 'https://devfest.gdgbaroda.com/showcase'],
    ['Retrieval implementation', revision + '/backend/app/services/evidence.py'],
    ['Assessment tests', revision + '/backend/tests/test_assessment.py'],
    [
      'Implementation history',
      'https://github.com/CodesbyRohit/NIRNAY/commit/16d235ae84df590402b2a34cc76701b2bbcce1ba',
    ],
  ],
};
export const milestones = [
  {
    title: 'Build The Invisible',
    description: 'Team Multiplier took second place for Dastak. Built with Pratik Sanap.',
    date: '2026',
    url: 'https://www.krazyykrunal.com/buildtheinvisible/awards/index.html',
    label: 'Jury record',
  },
  {
    title: 'DevFest Mumbai',
    description:
      'The organizer agenda lists my session “When AI Shouldn’t Be in the Loop: Engineering Offline-First Workflows.”',
    date: '5 December 2026',
    url: 'https://devfestmumbai.com/',
    label: 'Organizer agenda',
  },
];
