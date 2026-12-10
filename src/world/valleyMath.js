import { CatmullRomCurve3, Vector3 } from 'three';

export const CHARACTER_ASSET_SPEC = {
  targetHeightUnits: 1.95,
  origin: 'between-feet-ground',
  forwardAxis: '+Z',
  requiredClips: ['Idle', 'Wave', 'Walk'],
  maxTextureSize: 1024,
  keepReferencePrivate: true,
};

export function streamCenterX(z) {
  return -1.75 + Math.sin((z + 11.5) * 0.25) * 0.72 - Math.max(0, z - 2.6) * 0.16;
}

export function valleyHeight(x, z) {
  // Gentle village plateau rise toward the eastern cottages
  const eastTerrace = 0.22 * (1 / (1 + Math.exp(-(x + 0.6) * 0.85)));
  // Foreground left wildflower meadow knoll framing the composition
  const leftBank =
    x < -4.5 && z > 1.8 ? 0.52 * Math.min(1, (-4.5 - x) * 0.22) * Math.min(1, (z - 1.8) * 0.24) : 0;
  // Foothill rise behind the village
  const backHill = z < -4.5 ? Math.min(4.2, Math.pow(-4.5 - z, 1.25) * 0.22) : 0;
  // Subtle organic undulation
  const undulation = Math.sin(x * 0.26) * Math.cos(z * 0.28) * 0.06;

  // Carve winding stream bed smoothly
  const dx = x - streamCenterX(z);
  const streamCarve = 0.74 * Math.exp(-(dx * dx) / 0.82);

  return eastTerrace + leftBank + backHill + undulation - streamCarve;
}

export function createPathCurve() {
  const pts = [
    new Vector3(-5.1, valleyHeight(-5.1, 7.6) + 0.04, 7.6),
    new Vector3(-4.95, valleyHeight(-4.95, 4.6) + 0.04, 4.6),
    new Vector3(-4.55, valleyHeight(-4.55, 2.2) + 0.04, 2.2),
    new Vector3(-3.35, 0.28, 2.48),
    new Vector3(-2.02, 0.56, 2.54),
    new Vector3(-0.68, 0.34, 2.42),
    new Vector3(1.25, valleyHeight(1.25, 1.85) + 0.05, 1.85),
    new Vector3(3.65, valleyHeight(3.65, 1.78) + 0.05, 1.78),
    new Vector3(6.1, valleyHeight(6.1, 1.7) + 0.05, 1.7),
    new Vector3(8.5, valleyHeight(8.5, 1.9) + 0.05, 1.9),
  ];
  return new CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
}
