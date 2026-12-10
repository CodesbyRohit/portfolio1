# Security and privacy

The site has no public write endpoints, visitor database, analytics service or application credentials. Contact links open the owner’s existing email and professional profiles. Mode preference and optional location stamps are stored locally in the browser. No precise visitor location is requested.

Keep the reference portrait in the ignored `assets/references` directory. Vite denies access to that directory, and the production build fails if reference material enters `public` or the application bundle. Report an exposure directly to the repository owner.

Before adding a guestbook or shared community feature, provide a reviewable moderation owner, consent, deletion handling, server-side validation, abuse controls and rate limits.
