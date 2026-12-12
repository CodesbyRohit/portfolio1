const baseUrl = import.meta.env?.BASE_URL || '/';
export const RESUME_FILENAME = 'Rohit_Srivastava_Resume.pdf';
export const RESUME_URL = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}${RESUME_FILENAME}`;

export const person = {
  name: 'Rohit Srivastava',
  degree: 'Computer Engineering',
  school: 'Rajiv Gandhi Institute of Technology, Mumbai',
  introduction: 'I build things, explore ideas, and love meeting curious people.',
  bio: 'I’m a computer engineering student from Mumbai, India, turning ideas into meaningful software and learning something new along the way.',
  email: 'rsironman0210@gmail.com',
  github: 'https://github.com/CodesbyRohit',
  linkedin: 'https://www.linkedin.com/in/rohit-srivastava-639358353/',
  leetcode: 'https://leetcode.com/u/IronManRohitCodeWarrior/',
  codechef: 'https://www.codechef.com/users/cute_rained_59',
  hackerrank: 'https://www.hackerrank.com/profile/rsironman0210',
  resume: RESUME_URL,
  philosophy:
    'I like software that can explain its decisions. In my projects, that means keeping evidence beside a verdict and making important workflows work offline.',
};

export const stops = [
  {
    id: 'gate',
    name: 'Welcome Gate',
    shortName: 'Gate',
    topic: 'Start here',
    description: 'Meet Little Rohit at the entrance to the valley.',
    icon: 'pin',
  },
  {
    id: 'home',
    name: 'Rohit’s Home',
    shortName: 'Home',
    topic: 'About me',
    description: 'Step inside for my story, studies and interests.',
    icon: 'home',
  },
  {
    id: 'workshop',
    name: 'Builder’s Workshop',
    shortName: 'Workshop',
    topic: 'Projects',
    description: 'Inspect NIRNAY, MediVault and UrbanBreathe on the workbench.',
    icon: 'tool',
  },
  {
    id: 'library',
    name: 'Curiosity Library',
    shortName: 'Library',
    topic: 'Writing & Systems',
    description: 'Read engineering benchmarks, evaluation notes and open-source patches.',
    icon: 'book',
  },
  {
    id: 'park',
    name: 'Achievement Park',
    shortName: 'Park',
    topic: 'Milestones',
    description: 'Browse verified hackathon results, speaking agendas and merged PRs.',
    icon: 'sun',
  },
  {
    id: 'cafe',
    name: 'Community Café',
    shortName: 'Café',
    topic: 'Virtual coffee',
    description: 'Pull up a chair for collaborations, talks or open-source ideas.',
    icon: 'mail',
  },
  {
    id: 'plaza',
    name: 'Friendship Plaza',
    shortName: 'Plaza',
    topic: 'Global connect',
    description: 'Create a custom developer postcard and connect across platforms.',
    icon: 'globe',
  },
];

const nirnayRev =
  'https://github.com/CodesbyRohit/NIRNAY/blob/d47b32cc8720b3f06b89c08ccf353b76a74d63d9';
const medivaultRev =
  'https://github.com/CodesbyRohit/MediVault/blob/9e6b8b11e32bd1b1e10e26580ce8ebc80899bbfe';
const urbanRev =
  'https://github.com/CodesbyRohit/UrbanBreathe/blob/3551a4dbbb67fd10f2eb216881f3cacd538860dd';

export const projects = [
  {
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
      ['Retrieval implementation', nirnayRev + '/backend/app/services/evidence.py'],
      ['Assessment tests', nirnayRev + '/backend/tests/test_assessment.py'],
      [
        'Implementation history',
        'https://github.com/CodesbyRohit/NIRNAY/commit/16d235ae84df590402b2a34cc76701b2bbcce1ba',
      ],
    ],
  },
  {
    id: 'medivault',
    name: 'MediVault',
    subtitle: 'Authenticated encrypted storage for fictional medical records',
    summary:
      'A Java college mini-project exploring patient-scoped record organization, streaming encryption and transactional cleanup between database and disk.',
    stack: ['Spring Boot', 'Spring Security', 'Tink', 'Flyway', 'H2'],
    repo: 'https://github.com/CodesbyRohit/MediVault',
    demo: null,
    case: [
      [
        'Problem',
        'Storing private PDF attachments alongside relational metadata introduces authorization, quota-race and orphaned-file failure modes.',
      ],
      [
        'Who it serves',
        'A reference demo for patients organizing fictional medical records with strict per-owner access boundaries.',
      ],
      [
        'Solution',
        'Scope every upload, download and delete lookup to both record and patient ownership while encrypting attachments via Google Tink streaming AEAD.',
      ],
      [
        'Architecture',
        'Spring Security enforces form login with BCrypt and role separation. RecordDocumentService serializes quota checks with a per-owner database lock and delegates ciphertext binding to DocumentCipher.',
      ],
      [
        'Technical decisions',
        'Downloads verify the full ciphertext stream before releasing bytes to the caller so truncated or swapped files are refused before streaming. Compensation hooks clean up new files on DB rollback and remove deleted blobs only after metadata commit.',
      ],
      [
        'Implementation',
        'Configured disposable and persistent local H2 profiles with Flyway migrations and Thymeleaf templates; key material stays separate from the PDF blob directory.',
      ],
      [
        'Verified outcomes',
        'Repository tests specify access isolation across signed-out visitors, owning patients, other patients and administrators, plus Tink encryption integrity verification.',
      ],
      [
        'Limitations',
        'Intended strictly for fictional demo data on localhost; MySQL integration verification is documented as pending in the README, and record titles remain readable in the database.',
      ],
    ],
    sources: [
      ['Project README & scope', medivaultRev + '/README.md'],
      [
        'Document service',
        medivaultRev + '/src/main/java/com/medivault/document/RecordDocumentService.java',
      ],
      [
        'Streaming AEAD cipher',
        medivaultRev + '/src/main/java/com/medivault/document/crypto/DocumentCipher.java',
      ],
      [
        'Access control tests',
        medivaultRev + '/src/test/java/com/medivault/document/DocumentAccessTests.java',
      ],
    ],
  },
  {
    id: 'urbanbreathe',
    name: 'UrbanBreathe',
    subtitle: 'Transparent air-quality explorer for ten Indian cities',
    summary:
      'Modelled CAMS hourly pollutants paired with India NAQI computation, always showing readers the data source and estimation limits.',
    stack: ['React', 'TypeScript', 'Express', 'Open-Meteo'],
    repo: 'https://github.com/CodesbyRohit/UrbanBreathe',
    demo: 'https://urban-breathe-nine.vercel.app/',
    case: [
      [
        'Problem',
        'Air-quality dashboards frequently mix modelled forecasts with ground station readings without exposing interpolation or freshness gaps.',
      ],
      [
        'Who it serves',
        'Readers checking air-quality outlooks across ten Indian cities who need honest distinction between modelled estimates and fixtures.',
      ],
      [
        'Solution',
        'Fetch hourly CAMS model output via Open-Meteo, compute NAQI pollutant subindices deterministically and surface explicit source status and 72-hour outlook caveats.',
      ],
      [
        'Architecture',
        'An Express backend fetches coordinates, handles missing hours and assembles a unified current-conditions and forecast series for a React/TypeScript frontend.',
      ],
      [
        'Technical decisions',
        'Current conditions and forecast share the exact same time series; live provider failures return explicit errors instead of silently falling back to demo fixtures.',
      ],
      [
        'Implementation',
        'Rohit authored data freshness indicators, request handling, scenario interpretation and forecast archiving alongside unit tests for threshold rounding.',
      ],
      [
        'Verified outcomes',
        'Deployed live with a public health endpoint and a documented forecast-evaluation protocol comparing modelled runs against persistence baselines.',
      ],
      [
        'Limitations',
        'Prospective station-observation outcome evaluation remains pending; modelled city estimates are never presented as official monitoring-station measurements.',
      ],
    ],
    sources: [
      ['Project README', urbanRev + '/README.md'],
      ['City context service', urbanRev + '/server/services/cityAirQuality.js'],
      ['NAQI method tests', urbanRev + '/tests/server/naqi.test.js'],
      ['Forecast evaluation protocol', urbanRev + '/docs/methodology/forecast-evaluation.md'],
    ],
  },
];

export const project = projects[0];

export const writings = [
  {
    title: 'PatchProof benchmark',
    date: '26 October 2026',
    summary:
      'Explains how scripted candidate patches and expected verdicts exercise an automated patch verifier.',
    url: 'https://github.com/CodesbyRohit/PatchProofAI/blob/3e7f118441fa24567090ed9294b145b356ef9e94/benchmark/README.md',
    label: 'Benchmark spec',
  },
  {
    title: 'Forecast evaluation protocol',
    date: '20 October 2026',
    summary:
      'Proposes prospective comparisons of modelled air-quality forecasts against ground observations and a persistence baseline.',
    url: 'https://github.com/CodesbyRohit/UrbanBreathe/blob/423d280cb274342811fd2594ebbde45f3ad9c387/docs/methodology/forecast-evaluation.md',
    label: 'Evaluation protocol',
  },
  {
    title: 'Campus Incident Log',
    date: '20 October 2026',
    summary:
      'Companion repository to the DevFest Mumbai agenda session: local persistence, idempotent sync and an optional isolated summary flow.',
    url: 'https://github.com/CodesbyRohit/offline-first-incident-log/blob/cc41d05b0365137db84a4eead232595b24fa8acd/README.md',
    label: 'Companion repo',
  },
];

export const openSourceContributions = [
  {
    repo: 'dnyanesh-24/Fundora',
    date: '13 October 2026',
    summary: 'Merged deployment repair pull request (PR #2).',
    url: 'https://github.com/dnyanesh-24/Fundora/pull/2',
    label: 'Fundora PR #2',
  },
  {
    repo: 'GAURAV-N-PATIL/CloudLab',
    date: '12 October 2026',
    summary: 'Merged backend error-handling and authorization-response changes (PR #4).',
    url: 'https://github.com/GAURAV-N-PATIL/CloudLab/pull/4',
    label: 'CloudLab PR #4',
  },
];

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

export const coffeeTopics = [
  {
    title: 'Collaborate on a project',
    description: 'Building evidence-first tools, full-stack web apps or offline-capable workflows.',
    subject: 'Project collaboration idea',
  },
  {
    title: 'Discuss engineering ideas',
    description: 'Retrieval ranking, verification harnesses, Spring/FastAPI backends or WebGL.',
    subject: 'Engineering conversation',
  },
  {
    title: 'Arrange a virtual coffee',
    description: 'Say hello from anywhere in the world — happy to trade notes and stories.',
    subject: 'Virtual coffee hello',
  },
  {
    title: 'Speaking & community',
    description: 'Student tech meetups, DevFest-style engineering sessions or open-source sprints.',
    subject: 'Speaking or community invitation',
  },
];
