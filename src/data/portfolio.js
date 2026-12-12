import { getPublicAchievements } from './achievementRegistry.js';
import {
  RESUME_FILENAME,
  RESUME_URL,
  milestones,
  openSourceContributions,
  person,
  projects as townProjects,
  stops,
  writings,
} from './town.js';

export { achievementRegistry, getPublicAchievements } from './achievementRegistry.js';
export {
  RESUME_FILENAME,
  RESUME_URL,
  milestones,
  openSourceContributions,
  person,
  stops,
  writings,
};

export const featuredProjects = [
  {
    id: 'blastradius',
    index: '01',
    presentation: 'blueprint',
    name: 'BlastRadius',
    subtitle: 'Graph-powered software change impact analysis',
    contribution:
      'Built the two-pass Python AST scanner, embedded Relate snapshot store, and bounded Cypher test-selection API.',
    role: 'Solo author · Designed AST two-pass scanner, Relate DB storage, Cypher traversal & UI explorer',
    summary:
      'Trace transitive Python imports, call chains, and inheritance edges through an embedded Relate graph to recommend the exact tests affected before committing a change.',
    problem:
      'Direct-import test selectors miss indirect breakage through routing middleware and shared helpers. Changing one string helper can silently break an integration endpoint several hops away.',
    engineeringSolution:
      'A two-pass Python AST scanner extracts file containment, imports, symbol definitions, calls, and inheritance into a portable Relate (.rl) graph snapshot queried via bounded Cypher traversals.',
    decisions: [
      'Embedded single-file Relate graph snapshot keeps impact queries completely offline without a running Neo4j server, API key, or LLM.',
      'Bounded parameterized Cypher separates observed direct calls from inferred multi-hop paths and explicitly reports unresolved dynamic calls.',
      'FastAPI read-only backend feeds a Cytoscape dependency explorer showing exact file path and line number evidence per edge.',
    ],
    challenges:
      'Avoiding silent false negatives on chained method calls like label.strip().casefold() by surfacing explicit unresolved-reference diagnostics alongside the graph.',
    results:
      'On the bundled shop/auth.py mutation benchmark, BlastRadius selected 4 targeted tests and caught both failures (test_account_case and test_receipt_owner), whereas direct-import selection missed test_receipt_owner.',
    limitations:
      'Static AST analysis covers resolvable local Python modules; the benchmark measures one mutation in a 9-file fixture rather than a broad multi-repo recall rate.',
    stack: ['Python', 'Relate DB', 'Cypher', 'FastAPI', 'React', 'Cytoscape'],
    repo: 'https://github.com/CodesbyRohit/BlastRadius',
    demo: null,
    screenshotKey: 'blastradius',
    screenshotAlt:
      'BlastRadius Impact Explorer showing dependency graph from shop/auth.py to test_receipt_owner and path evidence.',
    architectureFlow: [
      { label: 'Python AST', detail: 'Two-pass symbol & call scanner' },
      { label: 'Relate Snapshot', detail: '22 nodes · 41 typed edges (.rl)' },
      { label: 'Cypher Traversal', detail: 'IMPORTS + DEFINES + CALLS*1..4' },
      { label: 'Impact Explorer', detail: 'Targeted pytest + line evidence' },
    ],
    sources: [
      [
        'Project README & benchmark',
        'https://github.com/CodesbyRohit/BlastRadius/blob/1cd28068c5a6ca0ca744b670a7284a92a4c66a0c/README.md',
      ],
      [
        'Graph storage module',
        'https://github.com/CodesbyRohit/BlastRadius/blob/1cd28068c5a6ca0ca744b670a7284a92a4c66a0c/blastradius/store.py',
      ],
      [
        'Cypher impact queries',
        'https://github.com/CodesbyRohit/BlastRadius/blob/1cd28068c5a6ca0ca744b670a7284a92a4c66a0c/blastradius/impact.py',
      ],
    ],
  },
  {
    id: 'nirnay',
    index: '02',
    presentation: 'provenance',
    name: 'NIRNAY',
    subtitle: 'Per-claim financial message verification with provenance-bound citations',
    contribution:
      'Authored FastAPI claim decomposition, deterministic source ranker, citation-lock validator, and audit UI.',
    role: 'Lead builder & contributor · Authored FastAPI claim decomposition, tiered ranker, citation lock & UI',
    summary:
      'Listed in the GDG Baroda DevFest Community Showcase, NIRNAY splits forwarded financial tips into atomic claims, ranks retrieved sources deterministically, and refuses unsupported citations.',
    problem:
      'Forwarded investment messages mix plausible registrations, urgency hooks, and guaranteed-return promises into one paragraph where a single summary score hides what lacks evidence.',
    engineeringSolution:
      'FastAPI decomposes consented messages into discrete claims after regex identifier redaction, retrieves and ranks domain-tiered sources, and constrains model verdicts strictly to retrieved URLs.',
    decisions: [
      'Deterministic source ranker scores evidence by domain tier, lexical overlap, and freshness before assessment.',
      'Empty evidence sets return "Unverified" directly without invoking an assessment model.',
      'Strict citation validator rejects any external or hallucinated reference outside the retrieved package.',
    ],
    challenges:
      'Separating rule-based persuasion pattern detection (urgency/guarantees) from evidentiary assessment so wording alone cannot fabricate a factual verdict.',
    results:
      'Selected for the GDG Baroda community showcase; repository test suites enforce missing-evidence, unrelated-source, and invalid-citation guardrails.',
    limitations:
      'Pattern-based redaction is best-effort rather than guaranteed anonymization; prototype carries no established real-world accuracy metric or investment advice.',
    stack: ['Next.js', 'React', 'FastAPI', 'Python', 'TypeScript'],
    repo: 'https://github.com/CodesbyRohit/NIRNAY',
    demo: 'https://nirnay-blond.vercel.app/',
    screenshotKey: 'nirnay',
    screenshotAlt: 'NIRNAY financial claim verification workspace titled Verify before you trust.',
    architectureFlow: [
      { label: 'Consent & Redact', detail: 'PII pattern scrub + split' },
      { label: 'Source Ranker', detail: 'Domain tier & lexical scoring' },
      { label: 'Bounded Assess', detail: 'Citation package enforcement' },
      { label: 'Claim Verdict', detail: 'Per-claim provenance card' },
    ],
    sources: [
      ['GDG Baroda showcase', 'https://devfest.gdgbaroda.com/showcase'],
      [
        'Retrieval engine (evidence.py)',
        'https://github.com/CodesbyRohit/NIRNAY/blob/d47b32cc8720b3f06b89c08ccf353b76a74d63d9/backend/app/services/evidence.py',
      ],
      [
        'Assessment policy tests',
        'https://github.com/CodesbyRohit/NIRNAY/blob/d47b32cc8720b3f06b89c08ccf353b76a74d63d9/backend/tests/test_assessment.py',
      ],
    ],
  },
  {
    id: 'patchproof',
    index: '03',
    presentation: 'verifier',
    name: 'PatchProof AI',
    subtitle: 'Sandboxed regression verification for candidate Python patches',
    contribution:
      'Engineered the network-isolated Docker verifier, AST safety policy gate, and deterministic verdict engine.',
    role: 'Solo author · Engineered Docker verifier engine, AST policy gate, pytest harness & web UI',
    summary:
      'Instead of trusting plausible AI patches at face value, PatchProof executes baseline and patched test suites twice inside a network-disabled Docker sandbox and lets deterministic backend rules compute the verdict.',
    problem:
      'Code assistants frequently emit patches that fix the targeted assertion while introducing subtle regressions elsewhere in the suite.',
    engineeringSolution:
      'Runs the original pytest suite twice to establish non-flaky failure targets, validates proposed diffs against an AST/import safety policy, re-runs twice in Docker, and emits one of four strict verdicts.',
    decisions: [
      'Deterministic backend state machine owns the final verdict (VERIFIED_FOR_TESTED_CASES, FAILED_VERIFICATION, INCONCLUSIVE, or BLOCKED_BY_SAFETY_POLICY) — never the model.',
      'Pre-execution validator blocks test edits, path escapes, syntax errors, and newly introduced os, subprocess, open, eval, or __import__ calls.',
      'Maintainer-written demo fixtures are explicitly labelled as scripted patches rather than model output.',
    ],
    challenges:
      'Distinguishing resource-limit kills (INCONCLUSIVE evidence gap) from caught test timeouts (FAILED_VERIFICATION) and excluding flaky baseline runs.',
    results:
      'In the pagination benchmark, PatchProof caught 3 hidden regressions introduced by a naive // per_page + 1 fix (FAILED_VERIFICATION), and 29 of 29 scripted cases produce expected verdicts in CI.',
    limitations:
      'Verdicts scope strictly to executed tests; live AI generation requires a provisioned server-side BharatCode plan, while the public frontend renders an interface preview.',
    stack: ['Python', 'FastAPI', 'Docker', 'Pytest', 'React', 'TypeScript'],
    repo: 'https://github.com/CodesbyRohit/PatchProofAI',
    demo: 'https://patch-proof-ai.vercel.app/',
    screenshotKey: 'patchproof',
    screenshotAlt:
      'PatchProof AI workspace displaying pagination regression traps, safety policy blocks, and Docker sandbox verdict status.',
    architectureFlow: [
      { label: '2x Baseline', detail: 'Detect stable failures & flakes' },
      { label: 'AST Policy Gate', detail: 'Block test edits & unsafe imports' },
      { label: 'Docker Sandbox', detail: 'Network-off isolated pytest' },
      { label: 'Rule Verdict', detail: 'Regression & completeness diff' },
    ],
    sources: [
      [
        'Project README & benchmark table',
        'https://github.com/CodesbyRohit/PatchProofAI/blob/3e7f118441fa24567090ed9294b145b356ef9e94/README.md',
      ],
      [
        'Verification engine',
        'https://github.com/CodesbyRohit/PatchProofAI/blob/cafdd7108cec322b65a8d9a568e6b00f4bc8fb02/backend/src/patchproof/verification/engine.py',
      ],
      ['CI benchmark run', 'https://github.com/CodesbyRohit/PatchProofAI/actions/runs/40282328735'],
    ],
  },
  {
    id: 'dastak',
    index: '04',
    presentation: 'wearable',
    name: 'Dastak',
    subtitle: 'Offline-first, hands-free clinical visit workflows for 600×600 displays',
    contribution:
      'Co-built with Pratik Sanap; authored the zero-network protocol interpreter (engine.js), replay resume store, and verifier tests.',
    role: 'Co-author with Pratik Sanap (Team Multiplier) · Authored deterministic interpreter engine.js, offline resume & verifier suite',
    summary:
      'Built with Pratik Sanap as Team Multiplier (2nd Place among 24 builds at Build The Invisible), Dastak runs deterministic JSON care checklists offline on a 600×600 head-worn display target.',
    problem:
      'Community health workers carrying newborn scales or thermometers cannot safely tap dense smartphone forms in areas with unreliable connectivity.',
    engineeringSolution:
      'A pure zero-dependency protocol interpreter (engine.js) renders one question per frame for D-pad input, caches the shell in a Service Worker, and persists state locally with full replay resume.',
    decisions: [
      'Strictly separated AI out of the critical visit loop: CSP connect-src none guarantees zero outgoing network calls during a visit.',
      'Build-time verifier checks graph termination, reachability, and schema drift before compilation.',
      'Interruptions replay stored answers step by step on reload to verify protocol path integrity.',
    ],
    challenges:
      'Guaranteeing every branching protocol path terminates cleanly and remains human-readable inside a constrained 600×600 wearable viewport.',
    results:
      'Awarded 2nd Place among 24 evaluated builds at Build The Invisible (Mumbai, 2026); backed by 100 unit tests and Playwright offline E2E suites.',
    limitations:
      'Research prototype with draft/placeholder protocols; hardware validation on physical glasses and clinical review remain open.',
    stack: ['JavaScript', 'Service Worker', 'CSP', 'Node Test', 'Playwright'],
    repo: 'https://github.com/CodesbyRohit/Dastak',
    demo: 'https://dastak-orpin.vercel.app/showcase.html',
    screenshotKey: 'dastak',
    screenshotAlt:
      'Dastak showcase interface explaining the hands-free 600x600 protocol interpreter and clinical disclaimer.',
    architectureFlow: [
      { label: 'Protocol JSON', detail: 'Verified DAG + termination check' },
      { label: 'Pure Interpreter', detail: 'engine.js (0 DOM / network)' },
      { label: '600×600 HUD', detail: 'One question · D-pad + Enter' },
      { label: 'Local Store', detail: 'Replay-verified offline resume' },
    ],
    sources: [
      [
        'Official jury podium (Build The Invisible)',
        'https://www.krazyykrunal.com/buildtheinvisible/awards/index.html',
      ],
      [
        'Protocol interpreter (engine.js)',
        'https://github.com/CodesbyRohit/Dastak/blob/c1f79b191cf7c583b355a1878a4c563ab3d97ccd/public/js/engine.js',
      ],
      [
        'Test results record',
        'https://github.com/CodesbyRohit/Dastak/blob/c1f79b191cf7c583b355a1878a4c563ab3d97ccd/docs/TEST-RESULTS.md',
      ],
    ],
  },
];

export const archiveProjects = [
  {
    id: 'medivault',
    index: 'ARC',
    name: 'MediVault',
    subtitle: 'Owner-scoped healthcare record storage with Tink Streaming AEAD',
    contribution:
      'Built Spring Security RBAC, per-owner SQL locks, Tink ciphertext integrity verification, and rollback cleanup hooks.',
    role: 'Solo author · Built Spring Security RBAC, per-owner SQL locks, Tink cipher & rollback cleanup',
    summary:
      'A Java 17 & Spring Boot engineering project enforcing strict patient-record isolation, lock-serialized quota enforcement, encrypted PDF attachment streams, and rollback compensation.',
    problem:
      'Coordinating database metadata rows with encrypted filesystem PDF attachments creates TOCTOU quota races, authorization leaks, and orphaned files on transaction rollbacks.',
    engineeringSolution:
      'Combines Spring Security RBAC, per-owner database locks inside RecordDocumentService, Google Tink streaming AEAD ciphertext binding, and dual-phase commit/rollback cleanup hooks.',
    decisions: [
      'Downloads verify the full Tink ciphertext tag before releasing bytes so tampered or truncated blobs are refused mid-stream.',
      'Compensation hooks delete newly written blobs on SQL rollback and unlink deleted attachments only after metadata commits.',
      'Encryption keys stay isolated from the filesystem PDF blob storage directory.',
    ],
    challenges:
      'Keeping relational metadata and local disk state consistent under concurrent quota uploads and partial failures without two-phase distributed transactions.',
    results:
      'Integration tests verify access boundaries across anonymous visitors, owning patients, other patients, and admins alongside ciphertext swap detection.',
    limitations:
      'Student project built strictly for fictional localhost demos; MySQL production verification remains pending and record titles are stored plaintext in SQL.',
    stack: ['Java 17', 'Spring Boot', 'Spring Security', 'Google Tink', 'Flyway', 'H2'],
    repo: 'https://github.com/CodesbyRohit/MediVault',
    demo: null,
    screenshotKey: 'medivault',
    screenshotAlt:
      'MediVault authenticated patient dashboard displaying fictional lab records and document quota status.',
    architectureFlow: [
      { label: 'Spring Security', detail: 'BCrypt + patient/admin RBAC' },
      { label: 'Quota Lock', detail: 'Per-owner DB serialization' },
      { label: 'Tink Stream AEAD', detail: 'Associated-data ciphertext' },
      { label: 'Tx Compensation', detail: 'Rollback & delete cleanup' },
    ],
    sources: [
      [
        'Project README & threat model',
        'https://github.com/CodesbyRohit/MediVault/blob/9e6b8b11e32bd1b1e10e26580ce8ebc80899bbfe/README.md',
      ],
      [
        'Document service & lock handling',
        'https://github.com/CodesbyRohit/MediVault/blob/9e6b8b11e32bd1b1e10e26580ce8ebc80899bbfe/src/main/java/com/medivault/document/RecordDocumentService.java',
      ],
      [
        'Streaming AEAD cipher',
        'https://github.com/CodesbyRohit/MediVault/blob/9e6b8b11e32bd1b1e10e26580ce8ebc80899bbfe/src/main/java/com/medivault/document/crypto/DocumentCipher.java',
      ],
    ],
    caseStudyId: 'medivault',
    townProject: townProjects.find((p) => p.id === 'medivault'),
  },
  {
    id: 'urbanbreathe',
    name: 'UrbanBreathe',
    subtitle: 'Transparent NAQI air-quality explorer for ten Indian cities',
    summary:
      'Fetches hourly CAMS model output via Open-Meteo, computes India NAQI subindices deterministically, and displays freshness & estimation caveats beside every metric.',
    stack: ['React', 'TypeScript', 'Express', 'Open-Meteo'],
    repo: 'https://github.com/CodesbyRohit/UrbanBreathe',
    demo: 'https://urban-breathe-nine.vercel.app/',
    screenshotKey: 'urbanbreathe',
    outcome:
      'Live deployment with /api/health; 150 passing tests recorded at commit 714a205. Prospective station evaluation pending.',
    caseStudyId: 'urbanbreathe',
    townProject: townProjects.find((p) => p.id === 'urbanbreathe'),
  },
  {
    id: 'krishisync',
    name: 'KrishiSync',
    subtitle: 'Voice-assisted farm coordination & harvest allocation workflows',
    summary:
      'Collaborative full-stack marketplace platform. Rohit authored 6 repository commits implementing signed identity routing, owner-scoped farm isolation, crop-cycle harvest cost allocation, and retry-safe voice margin actions.',
    stack: ['React', 'Tailwind CSS', 'FastAPI', 'Python', 'SQLite'],
    repo: 'https://github.com/kanishkachaudharyvr-cmyk/KrishiSync',
    demo: 'https://krishisync.vercel.app/',
    screenshotKey: null,
    outcome:
      '6 authored commits connecting crop-cycle forecasts and retry-safe voice actions into transactional commerce flows.',
    caseStudyId: null,
    townProject: null,
  },
  {
    id: 'incident-log',
    name: 'Campus Incident Log',
    subtitle: 'Offline-first IndexedDB outbox companion for DevFest Mumbai',
    summary:
      'Companion repository for the DevFest Mumbai Stage 3 session demonstrating local IndexedDB queuing, idempotent version-checked server replay, and isolated optional summarization.',
    stack: ['JavaScript', 'IndexedDB', 'Express', 'Offline Sync'],
    repo: 'https://github.com/CodesbyRohit/offline-first-incident-log',
    demo: null,
    screenshotKey: null,
    outcome:
      'Companion live architecture demonstrating uninterrupted local incident logging across network drops.',
    caseStudyId: null,
    townProject: null,
  },
  {
    id: 'salah',
    name: 'SALAH',
    subtitle: 'Deterministic merchant ledger & experiment analytics',
    summary:
      'Python and SQLite compute day-of-week revenue patterns and baseline-bounded experiment suggestions from synthetic merchant ledgers with optional voice narration.',
    stack: ['Python', 'SQLite', 'React', 'Analytics'],
    repo: 'https://github.com/CodesbyRohit/SALAH',
    demo: 'https://salah-liart.vercel.app/',
    screenshotKey: null,
    outcome:
      'Tests independently recompute analytical definitions directly from raw SQLite queries.',
    caseStudyId: null,
    townProject: null,
  },
];

export const credibilityHighlights = getPublicAchievements().map((entry) => ({
  id: entry.id,
  index: entry.index,
  category: entry.category,
  headline: entry.headline,
  subhead: entry.subhead,
  detail: entry.description,
  proofLabel: entry.proofLabel,
  proofUrl: entry.evidenceUrl,
}));

export const skillGroups = [
  {
    id: 'languages',
    title: 'Languages',
    summary: 'Systems, typed web UI, and graph queries',
    items: [
      {
        name: 'Python',
        detail: 'AST analysis, FastAPI backends & pytest harnesses',
        projects: [
          { label: 'BlastRadius', caseId: 'blastradius' },
          { label: 'PatchProof AI', caseId: 'patchproof' },
          { label: 'NIRNAY', caseId: 'nirnay' },
        ],
      },
      {
        name: 'TypeScript & JS',
        detail: 'Protocol state machines, React UI & 3D shaders',
        projects: [
          { label: 'Dastak', caseId: 'dastak' },
          { label: 'UrbanBreathe', caseId: 'urbanbreathe' },
        ],
      },
      {
        name: 'Java 17',
        detail: 'Owner-scoped clinical records & encryption services',
        projects: [{ label: 'MediVault', caseId: 'medivault' }],
      },
      {
        name: 'SQL & Cypher',
        detail: 'Bounded call-graph traversals & analytical schemas',
        projects: [{ label: 'BlastRadius', caseId: 'blastradius' }],
      },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend & 3D',
    summary: 'Accessible interfaces & miniature 3D terrain',
    items: [
      {
        name: 'React & Vite',
        detail: 'Lazy-split architectures with zero preload leaks',
        projects: [
          { label: 'PatchProof AI', caseId: 'patchproof' },
          { label: 'UrbanBreathe', caseId: 'urbanbreathe' },
        ],
      },
      {
        name: 'Next.js',
        detail: 'Claim decomposition & evidence investigation workspace',
        projects: [{ label: 'NIRNAY', caseId: 'nirnay' }],
      },
      {
        name: 'Three.js / R3F',
        detail: 'Custom terrain shaders, GLB pipeline & bounded camera',
        projects: [{ label: 'Developer Town', href: '#town/gate' }],
      },
      {
        name: 'Cytoscape',
        detail: 'Interactive Python dependency path inspection',
        projects: [{ label: 'BlastRadius', caseId: 'blastradius' }],
      },
    ],
  },
  {
    id: 'backend',
    title: 'Backend APIs',
    summary: 'Deterministic rule engines & REST services',
    items: [
      {
        name: 'FastAPI',
        detail: 'Read-only impact APIs, PII scrub & claim scoring',
        projects: [
          { label: 'BlastRadius', caseId: 'blastradius' },
          { label: 'NIRNAY', caseId: 'nirnay' },
        ],
      },
      {
        name: 'Spring Boot',
        detail: 'Form authentication, quota locking & Flyway migrations',
        projects: [{ label: 'MediVault', caseId: 'medivault' }],
      },
      {
        name: 'Express / Node',
        detail: 'NAQI data proxies & idempotent outbox sync APIs',
        projects: [{ label: 'UrbanBreathe', caseId: 'urbanbreathe' }],
      },
    ],
  },
  {
    id: 'data',
    title: 'Data & Offline',
    summary: 'Embedded graphs, relational stores & sync',
    items: [
      {
        name: 'Relate DB',
        detail: 'Portable single-file graph snapshots for offline impact queries',
        projects: [{ label: 'BlastRadius', caseId: 'blastradius' }],
      },
      {
        name: 'SQLite & H2',
        detail: 'Durable relational storage & deterministic analytics',
        projects: [
          { label: 'MediVault', caseId: 'medivault' },
          { label: 'SALAH', href: 'https://github.com/CodesbyRohit/SALAH' },
        ],
      },
      {
        name: 'IndexedDB',
        detail: 'Offline field-report queue with version-checked replay',
        projects: [
          {
            label: 'Campus Incident Log',
            href: 'https://github.com/CodesbyRohit/offline-first-incident-log',
          },
        ],
      },
      {
        name: 'PostgreSQL',
        detail: 'Transactional crop-cycle & harvest persistence',
        projects: [
          { label: 'KrishiSync', href: 'https://github.com/kanishkachaudharyvr-cmyk/KrishiSync' },
        ],
      },
    ],
  },
  {
    id: 'ai',
    title: 'Verification & AI',
    summary: 'Evidence-bound evaluation over blind trust',
    items: [
      {
        name: 'Regression Harnesses',
        detail: '2× baseline vs. patched verification distinguishing flakes',
        projects: [{ label: 'PatchProof AI', caseId: 'patchproof' }],
      },
      {
        name: 'Source Ranking',
        detail: 'Domain-tier + lexical scoring before claim synthesis',
        projects: [{ label: 'NIRNAY', caseId: 'nirnay' }],
      },
      {
        name: 'Citation Guardrails',
        detail: 'Refuses ungrounded citations outside retrieved sources',
        projects: [{ label: 'NIRNAY', caseId: 'nirnay' }],
      },
    ],
  },
  {
    id: 'infra',
    title: 'Infra & Security',
    summary: 'Isolated sandboxes, streaming AEAD & headers',
    items: [
      {
        name: 'Docker',
        detail: 'Network-disabled test containers with PID & memory caps',
        projects: [{ label: 'PatchProof AI', caseId: 'patchproof' }],
      },
      {
        name: 'Google Tink AEAD',
        detail: 'Streaming ciphertext verification prior to byte release',
        projects: [{ label: 'MediVault', caseId: 'medivault' }],
      },
      {
        name: 'Service Workers & CSP',
        detail: 'Offline shell caching with connect-src none guarantees',
        projects: [{ label: 'Dastak', caseId: 'dastak' }],
      },
      {
        name: 'GitHub Actions',
        detail: 'Automated CI verification, formatting & build gates',
        projects: [{ label: 'PatchProof AI', caseId: 'patchproof' }],
      },
    ],
  },
  {
    id: 'tooling',
    title: 'Testing & Static',
    summary: 'AST analysis, cross-browser E2E & accessibility',
    items: [
      {
        name: 'Playwright & Axe',
        detail: 'Multi-engine Chromium/Firefox/WebKit & WCAG 2.1 auditing',
        projects: [{ label: 'Dastak', caseId: 'dastak' }],
      },
      {
        name: 'Pytest',
        detail: 'Targeted test selection & isolated verifier suites',
        projects: [
          { label: 'BlastRadius', caseId: 'blastradius' },
          { label: 'PatchProof AI', caseId: 'patchproof' },
        ],
      },
      {
        name: 'Python AST & Oxlint',
        detail: 'Two-pass symbol scanners & fast static safety gates',
        projects: [
          { label: 'BlastRadius', caseId: 'blastradius' },
          { label: 'PatchProof AI', caseId: 'patchproof' },
        ],
      },
    ],
  },
];

export const techCategories = [
  'All',
  'Programming languages',
  'Frontend engineering',
  'Backend engineering',
  'Databases',
  'AI & intelligent systems',
  'Cloud & infrastructure',
  'Developer tools',
];

export const techNodes = [
  {
    id: 'python',
    label: 'Python',
    category: 'Programming languages',
    radius: 42,
    note: 'Core language across BlastRadius, PatchProof AI, NIRNAY & SALAH.',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    category: 'Programming languages',
    radius: 40,
    note: 'Strongly typed UI state & contract models in UrbanBreathe & PatchProof.',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    category: 'Programming languages',
    radius: 38,
    note: 'Zero-dependency protocol interpreter in Dastak & WebGL town modules.',
  },
  {
    id: 'java',
    label: 'Java 17',
    category: 'Programming languages',
    radius: 35,
    note: 'Type-safe backend domain & cryptography services in MediVault.',
  },
  {
    id: 'sql',
    label: 'SQL / Cypher',
    category: 'Programming languages',
    radius: 36,
    note: 'Bounded Cypher impact queries in BlastRadius; analytics SQL in SALAH.',
  },

  {
    id: 'react',
    label: 'React',
    category: 'Frontend engineering',
    radius: 42,
    note: 'Modular UI architecture across portfolio, PatchProof AI & UrbanBreathe.',
  },
  {
    id: 'nextjs',
    label: 'Next.js',
    category: 'Frontend engineering',
    radius: 37,
    note: 'Claim investigation frontend for NIRNAY.',
  },
  {
    id: 'threejs',
    label: 'Three.js / R3F',
    category: 'Frontend engineering',
    radius: 40,
    note: 'Custom instanced shaders, terrain & GLB pipeline in Developer Town.',
  },
  {
    id: 'vite',
    label: 'Vite',
    category: 'Frontend engineering',
    radius: 34,
    note: 'Fast ES2020 code-split bundling with build-time privacy verification.',
  },
  {
    id: 'cytoscape',
    label: 'Cytoscape',
    category: 'Frontend engineering',
    radius: 33,
    note: 'Interactive dependency graph exploration in BlastRadius.',
  },

  {
    id: 'fastapi',
    label: 'FastAPI',
    category: 'Backend engineering',
    radius: 41,
    note: 'REST APIs, request consent validation & evidence assembly in NIRNAY & BlastRadius.',
  },
  {
    id: 'springboot',
    label: 'Spring Boot',
    category: 'Backend engineering',
    radius: 39,
    note: 'Form login, RBAC security, Flyway migrations & Tink streams in MediVault.',
  },
  {
    id: 'express',
    label: 'Express / Node',
    category: 'Backend engineering',
    radius: 36,
    note: 'City context proxy, NAQI computation & offline sync APIs.',
  },

  {
    id: 'sqlite',
    label: 'SQLite / H2',
    category: 'Databases',
    radius: 36,
    note: 'Embedded durable relational stores for SALAH & MediVault.',
  },
  {
    id: 'relate',
    label: 'Relate DB',
    category: 'Databases',
    radius: 38,
    note: 'Portable single-file graph snapshots queried offline in BlastRadius.',
  },
  {
    id: 'indexeddb',
    label: 'IndexedDB',
    category: 'Databases',
    radius: 35,
    note: 'Offline outbox persistence & version-checked sync in Campus Incident Log.',
  },
  {
    id: 'postgresql',
    label: 'PostgreSQL',
    category: 'Databases',
    radius: 35,
    note: 'Relational persistence backing KrishiSync & team apps.',
  },

  {
    id: 'evals',
    label: 'Eval Harnesses',
    category: 'AI & intelligent systems',
    radius: 41,
    note: 'Deterministic 2x baseline/patched test comparisons & golden benchmarks.',
  },
  {
    id: 'retrieval',
    label: 'Source Ranking',
    category: 'AI & intelligent systems',
    radius: 38,
    note: 'Lexical + domain-tier retrieval scoring prior to LLM synthesis.',
  },
  {
    id: 'guardrails',
    label: 'Citation Guardrails',
    category: 'AI & intelligent systems',
    radius: 37,
    note: 'Package-bound attribution refusing unsupported claims in NIRNAY.',
  },

  {
    id: 'docker',
    label: 'Docker',
    category: 'Cloud & infrastructure',
    radius: 39,
    note: 'Network-disabled sandbox execution enforcing memory/PID caps in PatchProof.',
  },
  {
    id: 'tink',
    label: 'Google Tink',
    category: 'Cloud & infrastructure',
    radius: 35,
    note: 'Streaming AEAD attachment encryption verified pre-download in MediVault.',
  },
  {
    id: 'sw',
    label: 'Service Workers',
    category: 'Cloud & infrastructure',
    radius: 35,
    note: 'Offline app-shell caching with strict CSP isolation in Dastak.',
  },
  {
    id: 'actions',
    label: 'GitHub Actions',
    category: 'Cloud & infrastructure',
    radius: 36,
    note: 'Automated CI verification, formatting, build & npm audit pipelines.',
  },

  {
    id: 'playwright',
    label: 'Playwright',
    category: 'Developer tools',
    radius: 39,
    note: 'Automated cross-viewport visual, axe WCAG & offline E2E verification.',
  },
  {
    id: 'pytest',
    label: 'Pytest',
    category: 'Developer tools',
    radius: 38,
    note: 'Automated Python test selection & sandboxed verification suites.',
  },
  {
    id: 'ast',
    label: 'AST / Oxlint',
    category: 'Developer tools',
    radius: 35,
    note: 'Static code scanners in BlastRadius, PatchProof & portfolio lint gates.',
  },
];

export const journeyItems = [
  {
    id: 'rgit-ce',
    year: 'Ongoing',
    kind: 'Education',
    title: 'B.E. Computer Engineering',
    org: 'Rajiv Gandhi Institute of Technology, Mumbai',
    summary:
      'Building systems grounded in deterministic verification, security boundaries, and offline-first accessibility.',
    link: null,
    linkLabel: null,
  },
  {
    id: 'medivault-step',
    year: 'Oct 2026',
    kind: 'Engineering',
    title: 'MediVault Encrypted Store',
    org: 'Java 17 · Spring Security · Google Tink',
    summary:
      'Built owner-locked patient document storage with streaming AEAD integrity verification and SQL rollback compensation.',
    link: 'https://github.com/CodesbyRohit/MediVault',
    linkLabel: 'Repository',
  },
  {
    id: 'oss-step',
    year: 'Oct 2026',
    kind: 'Open Source',
    title: 'External PRs Merged',
    org: 'Fundora #2 & CloudLab #4',
    summary:
      'Authored deployment repairs and backend error-handling & authorization response patches in external community repos.',
    link: 'https://github.com/dnyanesh-24/Fundora/pull/2',
    linkLabel: 'Fundora PR #2',
  },
  {
    id: 'bti-step',
    year: '2026',
    kind: 'Hackathon',
    title: '2nd Place · Build The Invisible',
    org: 'Team Multiplier · Dastak',
    summary:
      'Ranked runners-up among 24 evaluated builds with Pratik Sanap for Dastak’s offline 600×600 field visit engine.',
    link: 'https://www.krazyykrunal.com/buildtheinvisible/awards/index.html',
    linkLabel: 'Jury podium',
  },
  {
    id: 'patchproof-step',
    year: 'Oct 2026',
    kind: 'Verification',
    title: 'PatchProof AI & NIRNAY Showcase',
    org: '29/29 CI Verifier Suite · GDG Baroda',
    summary:
      'Delivered sandboxed patch regression detection and GDG Baroda-showcased financial claim retrieval.',
    link: 'https://github.com/CodesbyRohit/PatchProofAI',
    linkLabel: 'PatchProof AI',
  },
  {
    id: 'devfest-step',
    year: 'Dec 2026',
    kind: 'Speaking',
    title: 'DevFest Mumbai Agenda',
    org: 'Stage 3 · Engineering Offline-First Workflows',
    summary:
      'Listed speaker alongside open-source companion repo Campus Incident Log demonstrating IndexedDB outbox replay.',
    link: 'https://devfestmumbai.com/',
    linkLabel: 'Organizer agenda',
  },
  {
    id: 'blastradius-step',
    year: 'Dec 2026',
    kind: 'Systems',
    title: 'BlastRadius Graph Impact',
    org: 'Embedded Relate DB · AST + Cypher',
    summary:
      'Designed an offline dependency scanner mapping AST edges to targeted pytest runs and exact source lines.',
    link: 'https://github.com/CodesbyRohit/BlastRadius',
    linkLabel: 'BlastRadius repo',
  },
];

export const townExhibits = [
  {
    stopId: 'workshop',
    wing: 'Project Museum',
    caption: 'Inspect live 3D workbench & system blueprints',
  },
  {
    stopId: 'home',
    wing: 'Engineering Lab',
    caption: 'Step inside Rohit’s study veranda & philosophy',
  },
  {
    stopId: 'park',
    wing: 'Achievement Hall',
    caption: 'Explore milestone steles in the garden pergola',
  },
  {
    stopId: 'library',
    wing: 'Open Source Workshop',
    caption: 'Browse evaluation benchmarks & merged patches',
  },
  {
    stopId: 'cafe',
    wing: 'Developer Library',
    caption: 'Grab a table for engineering discussions',
  },
  {
    stopId: 'plaza',
    wing: 'Contact Station',
    caption: 'Send a custom digital postcard from Mumbai',
  },
];
