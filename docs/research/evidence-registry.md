# Achievement Evidence Registry

Maintained in `src/data/achievementRegistry.js` alongside editorial verification rules in `docs/research/identity.md`.

## Publication Schema

Every entry tracks:

| Field                | Purpose                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `title`              | Descriptive title of the recognition, event, or contribution                               |
| `date`               | Verified event date, commit window, or `Pending verification`                              |
| `organization`       | Issuing organizer, host institution, or destination repository                             |
| `description`        | Plain factual scope without fabricated statistics                                          |
| `evidenceUrl`        | Public organizer URL, CI run, or repository permalink (no private certificate uploads)     |
| `verificationStatus` | `'verified_public'` or `'pending_evidence'`                                                |
| `publicVisibility`   | `true` only when `verificationStatus === 'verified_public'` and public display is approved |

## How to Promote a Held Entry

1. Verify the organizer URL or public certificate directly matches Rohit Srivastava (`CodesbyRohit` / `rsironman0210` / `cute_rained_59` / `IronManRohitCodeWarrior`).
2. Update `date`, `description`, `evidenceUrl`, set `verificationStatus: 'verified_public'`, and set `publicVisibility: true` in `src/data/achievementRegistry.js`.
3. Do **not** store private identity documents or raw personal identifiers inside `public/` or `src/`.
4. Run `npm test` to confirm schema & publication invariants pass.
