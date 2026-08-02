// =============================================================================
// TYPE CONTRACTS — shared JSDoc typedefs
//
// This file contains NO runtime code. It exists so editors / the TS language
// server can type-check the data layer (via jsconfig.json) and so a future
// TypeScript migration is a mechanical rename (types become interfaces).
//
// Data modules annotate their exports with `@type {import('./types.js').X}`.
// =============================================================================

/**
 * @typedef {Object} Profile
 * @property {string} name
 * @property {string} shortName
 * @property {string} codename
 * @property {string} title
 * @property {string[]} roles
 * @property {string} location
 * @property {string} university
 * @property {string} degree
 * @property {string} email
 * @property {string} tagline
 * @property {string[]} bio
 * @property {{ label: string, value: string }[]} highlights
 * @property {{ value: string, label: string }[]} stats
 */

/**
 * @typedef {Object} Social
 * @property {'github'|'linkedin'|'instagram'|'email'} id
 * @property {string} label
 * @property {string} handle
 * @property {string} url
 */

/**
 * @typedef {Object} ProjectLink
 * @property {string} [demo]
 * @property {string} [code]
 * @property {string} [case]
 */

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} name
 * @property {string} codename
 * @property {string} tagline
 * @property {string} description
 * @property {string[]} stack
 * @property {string} category
 * @property {'electric'|'crimson'|'gold'|'silver'} accent
 * @property {ProjectLink} links
 */

/**
 * @typedef {Object} FeaturedProject
 * @property {string} id
 * @property {string} name
 * @property {string} codename
 * @property {string} tagline
 * @property {string} description
 * @property {string} role
 * @property {string[]} stack
 * @property {{ value: string, label: string }[]} stats
 * @property {string[]} highlights
 * @property {ProjectLink} links
 */

/**
 * @typedef {Object} Skill
 * @property {string} name
 * @property {number} level
 */

/**
 * @typedef {Object} SkillDivision
 * @property {string} id
 * @property {string} name
 * @property {string} codename
 * @property {string} description
 * @property {'electric'|'crimson'|'gold'|'silver'} accent
 * @property {Skill[]} skills
 */

/**
 * @typedef {Object} TimelinePhase
 * @property {string} phase
 * @property {string} title
 * @property {string} period
 * @property {'electric'|'crimson'|'gold'|'silver'} accent
 * @property {string[]} points
 */

/**
 * @typedef {Object} NavSection
 * @property {string} id
 * @property {string} label
 */

export {};
