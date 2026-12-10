// =============================================================================
// PERFORMANCE CONFIG — tier settings shared across the app
// =============================================================================

export const TIERS = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
};

export const SETTINGS = {
  [TIERS.HIGH]: {
    dpr: [1, 1.5],
    antialias: true,
    powerPreference: 'high-performance',
    particleCount: 1.0,
    effects: true,
  },
  [TIERS.MEDIUM]: {
    dpr: [1, 1.5],
    antialias: true,
    powerPreference: 'default',
    particleCount: 0.6,
    effects: true,
  },
  [TIERS.LOW]: {
    dpr: [0.8, 1],
    antialias: false,
    powerPreference: 'low-power',
    particleCount: 0.3,
    effects: false,
  },
};
