import { RESUME_URL, person } from '../src/data/town.js';

export function staticProfile() {
  return `<div>
  <h1>Rohit Srivastava — Computer Engineering, Mumbai</h1>
  <p>Building developer tools, verification engines, and offline-first systems. ${person.degree} at ${person.school}.</p>
  <h2>Flagship Systems</h2>
  <ul>
    <li><strong>BlastRadius</strong> — Graph-powered Python change impact analysis using embedded Relate DB.</li>
    <li><strong>NIRNAY</strong> — Evidence-based per-claim financial verification (GDG Baroda Showcase).</li>
    <li><strong>PatchProof AI</strong> — Docker-sandboxed regression verifier computing deterministic test verdicts.</li>
    <li><strong>Dastak</strong> — 2nd Place at Build The Invisible: offline-first hands-free field visit workflow.</li>
  </ul>
  <p>
    <a href="${RESUME_URL}" target="_blank" rel="noopener noreferrer">Résumé (PDF)</a> ·
    <a href="${person.github}">GitHub</a> ·
    <a href="${person.linkedin}">LinkedIn</a> ·
    <a href="mailto:${person.email}">${person.email}</a>
  </p>
</div>`;
}
