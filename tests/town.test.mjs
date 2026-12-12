import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { RESUME_FILENAME, RESUME_URL, person, project, projects, stops } from '../src/data/town.js';
test('each destination has a unique route and cover', () => {
  assert.equal(new Set(stops.map((s) => s.id)).size, 7);
  for (const s of stops) assert.ok(readFileSync('src/assets/town/' + s.id + '.webp').length > 1000);
});
test('resume PDF asset exists with valid PDF signature and canonical URL', () => {
  assert.equal(RESUME_FILENAME, 'Rohit_Srivastava_Resume.pdf');
  assert.equal(RESUME_URL, '/Rohit_Srivastava_Resume.pdf');
  assert.equal(person.resume, RESUME_URL);
  const raw = readFileSync('public/Rohit_Srivastava_Resume.pdf');
  assert.ok(raw.subarray(0, 5).toString('ascii') === '%PDF-');
  assert.ok(raw.length > 1000);
});
test('case studies contain all editorial fields and pin source evidence', () => {
  assert.equal(projects.length, 3);
  for (const proj of projects) {
    assert.equal(proj.case.length, 8);
    assert.ok(proj.sources.some(([, url]) => /blob\/[0-9a-f]{40}\//.test(url)));
  }
  assert.equal(project.id, 'nirnay');
  assert.equal(person.degree, 'Computer Engineering');
});
test('private photograph cannot be found in public assets or source imports', () => {
  for (const root of ['src', 'public'])
    for (const file of readdirSync(root, { recursive: true })) {
      assert.doesNotMatch(file, /rohit-reference/i);
      if (/\.(jsx?|css|html)$/.test(file))
        assert.doesNotMatch(
          readFileSync(root + '/' + file, 'utf8'),
          /rohit-reference|assets\/references/,
        );
    }
});

import { makeValley } from '../src/world/model.js';
import {
  CHARACTER_ASSET_SPEC,
  createPathCurve,
  streamCenterX,
  valleyHeight,
} from '../src/world/valleyMath.js';
test('valley generation is repeatable and all transforms are finite with positive dimensions', () => {
  const a = makeValley();
  assert.deepEqual(a, makeValley());
  for (const part of a) {
    assert.ok([...part.position, ...part.scale, ...part.rotation].every(Number.isFinite));
    assert.ok(part.scale.every((n) => n > 0));
  }
});

import { isSoftwareRendererName } from '../src/context/performanceConfig.js';
import { CLIP_STATE_MAP, resolveClipForState, validateGlbAsset } from '../src/world/glbHelpers.js';
import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';

test('valley terrain heightfield, stream curve and character asset spec are deterministic and finite', () => {
  for (let z = -12; z <= 10; z += 2) {
    const cx = streamCenterX(z);
    assert.ok(Number.isFinite(cx));
    const bed = valleyHeight(cx, z);
    const bank = valleyHeight(cx + 2.5, z);
    assert.ok(Number.isFinite(bed) && Number.isFinite(bank));
    assert.ok(bank > bed, 'stream bed should sit lower than surrounding valley bank');
  }
  const curve = createPathCurve();
  for (let t = 0; t <= 1; t += 0.1) {
    const pt = curve.getPointAt(t);
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z));
  }
  assert.deepEqual(CHARACTER_ASSET_SPEC.requiredClips, ['Idle', 'Wave', 'Walk']);
  assert.equal(CHARACTER_ASSET_SPEC.maxBones, 32);
  assert.equal(CHARACTER_ASSET_SPEC.maxTriangles, 18000);
});

import { createConfiguredGltfLoader, disposeGlbAsset } from '../src/world/glbHelpers.js';

test('software renderer detection and GLB character validation work as expected', () => {
  assert.equal(
    isSoftwareRendererName('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)'),
    true,
  );
  assert.equal(
    isSoftwareRendererName('ANGLE (Intel, Intel(R) Arc(TM) Graphics Direct3D11)'),
    false,
  );

  assert.equal(validateGlbAsset(null).valid, false);
  const emptyScene = new Group();
  assert.equal(validateGlbAsset({ scene: emptyScene }).valid, false);

  const validGroup = new Group();
  const mesh = new Mesh(new BoxGeometry(1, 2, 1), new MeshBasicMaterial());
  validGroup.add(mesh);
  const report = validateGlbAsset({ scene: validGroup });
  assert.equal(report.valid, true);
  assert.ok(Math.abs(report.scale - CHARACTER_ASSET_SPEC.targetHeightUnits / 2) < 1e-6);

  const clips = [{ name: 'Idle' }, { name: 'Wave' }];
  assert.equal(resolveClipForState(clips, 'gate').name, 'Wave');
  assert.equal(resolveClipForState(clips, 'walking').name, 'Idle');
  assert.deepEqual(CLIP_STATE_MAP.hero, ['Wave', 'Idle']);
});

test('GLB loader wires Three.js Draco, KTX2/BasisU and Meshopt decoders and parses glTF assets', async () => {
  for (const file of [
    'node_modules/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm',
    'node_modules/three/examples/jsm/libs/basis/basis_transcoder.wasm',
    'node_modules/three/examples/jsm/libs/meshopt_decoder.module.js',
  ]) {
    assert.ok(existsSync(file), `missing Three decoder ${file}`);
  }

  const { loader, dispose } = await createConfiguredGltfLoader(null);
  assert.ok(loader.dracoLoader);
  assert.ok(loader.ktx2Loader);
  assert.ok(loader.meshoptDecoder);

  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0.5, 1.95, 0]);
  const jsonText = JSON.stringify({
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: positions.byteLength }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: positions.byteLength }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [0, 0, 0],
        max: [1, 1.95, 0],
      },
    ],
  });
  const jsonBytes = Buffer.from(jsonText, 'utf8');
  const jsonPad = (4 - (jsonBytes.length % 4)) % 4;
  const jsonChunkLen = jsonBytes.length + jsonPad;
  const binChunkLen = positions.byteLength;
  const totalLen = 12 + 8 + jsonChunkLen + 8 + binChunkLen;
  const glb = new ArrayBuffer(totalLen);
  const view = new DataView(glb);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLen, true);
  view.setUint32(12, jsonChunkLen, true);
  view.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(glb, 20, jsonBytes.length).set(jsonBytes);
  new Uint8Array(glb, 20 + jsonBytes.length, jsonPad).fill(0x20);
  const binOff = 20 + jsonChunkLen;
  view.setUint32(binOff, binChunkLen, true);
  view.setUint32(binOff + 4, 0x004e4942, true);
  new Uint8Array(glb, binOff + 8, binChunkLen).set(new Uint8Array(positions.buffer));

  const parsed = await new Promise((resolve, reject) => loader.parse(glb, '', resolve, reject));
  const check = validateGlbAsset(parsed);
  assert.equal(check.valid, true);
  assert.equal(check.meshCount, 1);
  disposeGlbAsset(parsed);
  dispose();
});

import {
  achievementRegistry,
  archiveProjects,
  credibilityHighlights,
  featuredProjects,
  getPublicAchievements,
  skillGroups,
} from '../src/data/portfolio.js';

test('portfolio exhibits, credibility proofs and skill categories are complete and grounded', () => {
  assert.deepEqual(
    featuredProjects.map((p) => p.id),
    ['blastradius', 'nirnay', 'patchproof', 'dastak'],
  );
  for (const proj of featuredProjects) {
    assert.ok(proj.id && proj.name && proj.repo && proj.screenshotKey);
    assert.ok(proj.role && proj.contribution && proj.problem && proj.results && proj.presentation);
    assert.ok(readFileSync(`src/assets/projects/${proj.screenshotKey}.webp`).length > 2000);
    assert.ok(Array.isArray(proj.architectureFlow) && proj.architectureFlow.length === 4);
  }
  assert.ok(archiveProjects.some((p) => p.id === 'medivault' && p.caseStudyId === 'medivault'));
  assert.ok(archiveProjects.some((p) => p.id === 'krishisync'));
  assert.ok(archiveProjects.length >= 4);

  const publicFromRegistry = getPublicAchievements();
  assert.equal(credibilityHighlights.length, publicFromRegistry.length);
  assert.ok(!credibilityHighlights.some((h) => h.id === 'open-source'));
  for (const entry of achievementRegistry) {
    assert.ok(entry.title && entry.date && entry.organization && entry.description);
    assert.ok(['verified_public', 'pending_evidence'].includes(entry.verificationStatus));
    assert.equal(typeof entry.publicVisibility, 'boolean');
    if (entry.verificationStatus !== 'verified_public') {
      assert.equal(entry.publicVisibility, false);
      assert.ok(!credibilityHighlights.some((h) => h.id === entry.id));
    }
  }
  for (const item of credibilityHighlights) {
    assert.ok(item.proofUrl.startsWith('https://'));
  }

  assert.equal(skillGroups.length, 7);
  for (const group of skillGroups) {
    assert.ok(group.id && group.title && group.summary);
    assert.ok(Array.isArray(group.items) && group.items.length >= 2);
    for (const tool of group.items) {
      assert.ok(tool.name && tool.detail);
      assert.ok(Array.isArray(tool.projects) && tool.projects.length >= 1);
    }
  }
});
