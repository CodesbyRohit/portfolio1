// =============================================================================
// PERFORMANCE CONFIG — tier settings and WebGL capability probing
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

const SOFTWARE_RENDERER_RE =
  /swiftshader|llvmpipe|softpipe|software|microsoft basic render|mesa offscreen/i;

export function isSoftwareRendererName(name = '') {
  return SOFTWARE_RENDERER_RE.test(String(name));
}

export function probeWebGLCapability() {
  if (typeof document === 'undefined') {
    return { supported: false, software: false, renderer: 'none' };
  }
  let context = null;
  try {
    const canvas = document.createElement('canvas');
    context = canvas.getContext('webgl2');
    if (!context) {
      return { supported: false, software: false, renderer: 'unavailable' };
    }
    const ext = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(context.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'unknown')
      : 'unspecified';
    return {
      supported: true,
      software: isSoftwareRendererName(renderer),
      renderer,
    };
  } catch {
    return { supported: false, software: false, renderer: 'error' };
  } finally {
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
