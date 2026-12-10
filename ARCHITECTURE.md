# Architecture

The portfolio is a static React and Vite application. The first viewport uses original compressed illustrations. Entering a town destination lazy-loads one persistent React Three Fiber canvas.

`src/data/town.js` holds the shared identity, destinations, evidence-backed NIRNAY project and organizer milestones. React renders this data into the professional page and accessible dialog. `scripts/static-profile.js` renders the same profile, case study and contact links into the static HTML for visitors without JavaScript.

Hash destinations support direct links. The town’s sticky viewport follows native document scroll through three camera waypoints. A time-based damping function moves the camera smoothly. Each destination has labeled HTML navigation and actions alongside its invisible 3D hit area. The accessible DOM controls work without a functioning renderer.

`src/world/model.js` creates deterministic buildings, gardens, tools and paths from reusable shapes. `src/world/Solids.jsx` batches those transforms into instanced meshes. `src/world/Character.jsx` builds Little Rohit from original geometry, with independent head, torso and arm pivots for idle motion and a wave. The portrait is only an offline art reference and does not enter the bundle.

The existing performance context supplies device tiers. The scene uses the matching DPR and power preference, reduces rendering quality on low-tier hardware, and enables dynamic shadows only at high quality. A visibility observer and page visibility state stop rendering when the scene is offscreen or hidden. WebGL failure keeps the illustrated view usable. Local storage keeps the preferred mode and optional passport stamps only. Contact links use public owner-provided destinations.

There is no remote submission service, tracking system or credential. A public guestbook remains out of scope until moderation, consent, deletion, rate-limiting and backend security are in place.
