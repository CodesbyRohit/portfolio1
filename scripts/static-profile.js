import { person } from '../src/data/town.js';

export function staticProfile() {
  return `<div>
  <h1>Rohit Srivastava — Beyond the Interface</h1>
  <p>Building software that matters. ${person.degree} student at ${person.school}.</p>
  <h2>Featured Engineering Systems</h2>
  <ul>
    <li><strong>BlastRadius</strong> — Graph-powered Python change impact analysis using embedded Relate DB.</li>
    <li><strong>PatchProof AI</strong> — Docker-sandboxed regression verifier computing deterministic test verdicts.</li>
    <li><strong>Dastak</strong> — 2nd Place at Build The Invisible: offline-first hands-free field visit workflow.</li>
    <li><strong>NIRNAY</strong> — Evidence-based per-claim financial verification (GDG Baroda Showcase).</li>
    <li><strong>MediVault</strong> — Owner-scoped medical records with Google Tink streaming AEAD encryption.</li>
  </ul>
  <p>
    <a href="${person.github}">GitHub</a> ·
    <a href="${person.linkedin}">LinkedIn</a> ·
    <a href="mailto:${person.email}">${person.email}</a>
  </p>
</div>`;
}
