/**
 * Maintainable content provenance registry for personal achievements, awards,
 * community roles, and public engineering credentials.
 *
 * Publication rule: ONLY entries with BOTH `verificationStatus === 'verified_public'`
 * AND `publicVisibility === true` may be published on the public portfolio.
 * Entries awaiting independent organizer records or approved certificates remain
 * `pending_evidence` with `publicVisibility: false`.
 */
export const achievementRegistry = [
  {
    id: 'bti-runner-up',
    index: '01',
    title: '2nd Place among 24 builds — Build The Invisible',
    date: '2026',
    organization: 'Build The Invisible · Mumbai',
    category: 'Hackathon Podium',
    headline: '2nd Place among 24 builds',
    subhead: 'Build The Invisible · Mumbai 2026',
    description:
      'Entered Dastak with Pratik Sanap as Team Multiplier — an offline-first 600×600 head-worn field visit interpreter.',
    evidenceUrl: 'https://www.krazyykrunal.com/buildtheinvisible/awards/index.html',
    proofLabel: 'Official jury record',
    verificationStatus: 'verified_public',
    publicVisibility: true,
  },
  {
    id: 'devfest-mumbai',
    index: '02',
    title: 'DevFest Mumbai 2026 Scheduled Speaker Agenda',
    date: '5 December 2026',
    organization: 'GDG Mumbai · DevFest Mumbai',
    category: 'Developer Community',
    headline: 'DevFest Mumbai Speaker Agenda',
    subhead: 'Stage 3 · 5 December 2026 · 2:15 PM IST',
    description:
      'Scheduled session: “When AI Shouldn’t Be in the Loop: Engineering Offline-First Workflows” with live offline-sync companion repo.',
    evidenceUrl: 'https://devfestmumbai.com/',
    proofLabel: 'Organizer agenda',
    verificationStatus: 'verified_public',
    publicVisibility: true,
  },
  {
    id: 'patchproof-ci',
    index: '03',
    title: 'PatchProof AI Automated CI Verifier Suite (29/29 Passing)',
    date: '26 October 2026',
    organization: 'CodesbyRohit · GitHub Actions CI',
    category: 'Engineering Verification',
    headline: '29 / 29 Verifier Cases Passing',
    subhead: 'PatchProof AI Automated CI Benchmark',
    description:
      'Maintained deterministic pytest regression harness in isolated Docker containers distinguishing regressions, flakes, and policy violations.',
    evidenceUrl: 'https://github.com/CodesbyRohit/PatchProofAI/actions/runs/40282328735',
    proofLabel: 'CI benchmark run',
    verificationStatus: 'verified_public',
    publicVisibility: true,
  },
  {
    id: 'gdg-baroda',
    index: '04',
    title: 'GDG Baroda DevFest Community Showcase — NIRNAY',
    date: 'October 2026',
    organization: 'GDG Baroda',
    category: 'Public Showcase',
    headline: 'GDG Baroda DevFest Showcase',
    subhead: 'Selected Project · NIRNAY',
    description:
      'Recognized in GDG Baroda’s community showcase for claim-level financial message auditing and strict source-bound citation checks.',
    evidenceUrl: 'https://devfest.gdgbaroda.com/showcase',
    proofLabel: 'Showcase listing',
    verificationStatus: 'verified_public',
    publicVisibility: true,
  },
  {
    id: 'open-source',
    index: '05',
    title: 'Merged External Open-Source Pull Requests',
    date: '12–13 October 2026',
    organization: 'dnyanesh-24/Fundora & GAURAV-N-PATIL/CloudLab',
    category: 'Open Source',
    headline: 'Merged External Pull Requests',
    subhead: 'Fundora PR #2 & CloudLab PR #4',
    description:
      'Shipped deployment repairs in dnyanesh-24/Fundora and backend error-handling & authorization fixes in GAURAV-N-PATIL/CloudLab.',
    evidenceUrl: 'https://github.com/dnyanesh-24/Fundora/pull/2',
    proofLabel: 'Fundora PR #2',
    verificationStatus: 'verified_public',
    // Preserved in registry; omitted from primary portfolio highlights to avoid minor PR clutter.
    publicVisibility: false,
  },
  {
    id: 'competitive-coding',
    index: '06',
    title: 'CodeChef Bronze Problem Solver & Public Coding Profiles',
    date: '2026',
    organization: 'CodeChef · LeetCode · HackerRank',
    category: 'Problem Solving',
    headline: 'CodeChef Bronze · 50+ Solved',
    subhead: 'Active on LeetCode, CodeChef & HackerRank',
    description:
      'Verified CodeChef Bronze Problem Solver badge alongside active competitive profiles; contest rankings omitted where organizer standings await confirmation.',
    evidenceUrl: 'https://www.codechef.com/users/cute_rained_59',
    proofLabel: 'CodeChef profile',
    verificationStatus: 'verified_public',
    publicVisibility: true,
  },

  /* ------------------------------------------------------------------------
   * Held Entries (Pending Independent Evidence / Organizer Verification)
   * Do NOT enable publicVisibility without an approved organizer record.
   * --------------------------------------------------------------------- */
  {
    id: 'sangyan-iit-bhu',
    index: 'P1',
    title: 'SANGYAN at IIT (BHU) — NIRNAY Recognition',
    date: 'Pending verification',
    organization: 'SNTC, IIT (BHU)',
    category: 'Hackathon',
    headline: 'SANGYAN IIT (BHU) Placement',
    subhead: 'Withheld pending organizer winner attribution',
    description:
      'Teammate and owner profiles mention placement for NIRNAY; awaiting named team listing in organizer archive before publishing numerical rank.',
    evidenceUrl: 'https://sangyan.sntciitbhu.co.in/winners',
    proofLabel: 'Organizer winners archive (team rank pending)',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
  {
    id: 'leetcode-weekly-521',
    index: 'P2',
    title: 'LeetCode Weekly Contest Standing',
    date: 'Pending verification',
    organization: 'LeetCode',
    category: 'Competitive Programming',
    headline: 'LeetCode Weekly Contest 521',
    subhead: 'Withheld pending final leaderboard standing',
    description:
      'Public profile contest history shows attendance without a published finalized rank (`ranking: 0` in queried response). Hold specific rank claims.',
    evidenceUrl: 'https://leetcode.com/contest/weekly-contest-521/ranking/',
    proofLabel: 'Contest leaderboard',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
  {
    id: 'dsaverse-codertine',
    index: 'P3',
    title: 'DSAverse (CoderTine) Placement',
    date: 'Pending verification',
    organization: 'RGIT CodeCell',
    category: 'Coding Contest',
    headline: 'DSAverse · CoderTine',
    subhead: 'Withheld pending entrant-specific result',
    description:
      'Event landing page confirms the competition occurred; awaiting published winner sheet or official certificate.',
    evidenceUrl: 'https://rgitcodecell.in/codertine-26',
    proofLabel: 'Event page',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
  {
    id: 'rgit-codecell-role',
    index: 'P4',
    title: 'RGIT CodeCell Committee Title',
    date: 'Pending verification',
    organization: 'RGIT CodeCell',
    category: 'Leadership',
    headline: 'RGIT CodeCell Role',
    subhead: 'Withheld pending official committee roster update',
    description:
      'Owner profile cites CodeCell affiliation; checked 2026–27 official roster does not list the claimed Web Team Head title.',
    evidenceUrl: 'https://rgitcodecell.in/teams',
    proofLabel: 'Committee roster',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
  {
    id: 'srimonishan-codeforge',
    index: 'P5',
    title: 'Srimonishan CodeForge Placement',
    date: 'Pending verification',
    organization: 'Srimonishan CodeForge',
    category: 'Coding Contest',
    headline: 'CodeForge Standing',
    subhead: 'Withheld pending public leaderboard naming handle',
    description:
      'Awaiting edition-specific organizer standings identifying linked handle `rsironman0210`.',
    evidenceUrl: 'https://www.hackerrank.com/profile/rsironman0210',
    proofLabel: 'Linked HackerRank profile',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
  {
    id: 'girlscript-gssoc',
    index: 'P6',
    title: 'GirlScript Open Source Contribution Record',
    date: 'Pending verification',
    organization: 'GirlScript',
    category: 'Open Source',
    headline: 'GirlScript Contributor Role',
    subhead: 'Withheld pending official program certificate or merged PR reference',
    description:
      'Mentioned on linked profile summaries; replaced publicly by directly verifiable Fundora PR #2 and CloudLab PR #4 until official badge is supplied.',
    evidenceUrl: 'https://github.com/CodesbyRohit',
    proofLabel: 'GitHub profile',
    verificationStatus: 'pending_evidence',
    publicVisibility: false,
  },
];

/**
 * Returns only entries explicitly verified and cleared for public display.
 */
export function getPublicAchievements() {
  return achievementRegistry.filter(
    (entry) => entry.verificationStatus === 'verified_public' && entry.publicVisibility === true,
  );
}
