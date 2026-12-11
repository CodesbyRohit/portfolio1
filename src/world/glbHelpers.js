import { Box3, Vector3 } from 'three';
import { CHARACTER_ASSET_SPEC } from './valleyMath.js';

export const CLIP_STATE_MAP = {
  hero: ['Wave', 'Idle'],
  gate: ['Wave', 'Idle'],
  walking: ['Walk', 'Idle'],
  idle: ['Idle'],
};

const TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'alphaMap',
];

export function resolveClipForState(animations = [], state = 'idle') {
  const candidates = CLIP_STATE_MAP[state] || CLIP_STATE_MAP.idle;
  const byLower = new Map(animations.map((clip) => [clip.name.toLowerCase(), clip]));
  for (const name of candidates) {
    const found = byLower.get(name.toLowerCase());
    if (found) return found;
  }
  return animations[0] || null;
}

export function validateGlbAsset(gltf) {
  if (!gltf?.scene) {
    return { valid: false, reason: 'GLB missing root scene', scale: 1, meshCount: 0, boneCount: 0 };
  }

  let meshCount = 0;
  let boneCount = 0;
  gltf.scene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      meshCount++;
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
    if (obj.isBone) boneCount++;
  });

  if (meshCount === 0) {
    return { valid: false, reason: 'GLB contains no meshes', scale: 1, meshCount: 0, boneCount };
  }

  const box = new Box3().setFromObject(gltf.scene);
  const size = new Vector3();
  box.getSize(size);

  if (!Number.isFinite(size.y) || size.y < 0.25 || size.y > 10) {
    return {
      valid: false,
      reason: `Unexpected character height (${size.y})`,
      scale: 1,
      meshCount,
      boneCount,
    };
  }

  if (boneCount > CHARACTER_ASSET_SPEC.maxBones) {
    return {
      valid: false,
      reason: `Skeleton bone count ${boneCount} exceeds budget ${CHARACTER_ASSET_SPEC.maxBones}`,
      scale: 1,
      meshCount,
      boneCount,
    };
  }

  return {
    valid: true,
    reason: null,
    scale: CHARACTER_ASSET_SPEC.targetHeightUnits / size.y,
    meshCount,
    boneCount,
  };
}

export async function createConfiguredGltfLoader(gl = null) {
  const [{ GLTFLoader }, { DRACOLoader }, { KTX2Loader }, { MeshoptDecoder }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js'),
    import('three/examples/jsm/loaders/KTX2Loader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
  ]);

  const draco = new DRACOLoader();
  const ktx2 = new KTX2Loader();
  if (gl) {
    ktx2.detectSupport(gl);
  }
  if (MeshoptDecoder?.ready) {
    await MeshoptDecoder.ready;
  }

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  loader.setKTX2Loader(ktx2);
  loader.setMeshoptDecoder(MeshoptDecoder);

  return {
    loader,
    dispose() {
      draco.dispose();
      ktx2.dispose();
    },
  };
}

export function disposeGlbAsset(gltf) {
  if (!gltf?.scene) return;
  gltf.scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const materials = Array.isArray(obj.material)
      ? obj.material
      : obj.material
        ? [obj.material]
        : [];
    for (const mat of materials) {
      for (const key of TEXTURE_KEYS) {
        if (mat[key]?.dispose) mat[key].dispose();
      }
      mat.dispose?.();
    }
  });
}
