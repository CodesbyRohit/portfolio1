import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { person, project, projects, stops } from '../src/data/town.js';
test('each destination has a unique route and cover', () => {
  assert.equal(new Set(stops.map((s) => s.id)).size, 7);
  for (const s of stops) assert.ok(readFileSync('src/assets/town/' + s.id + '.webp').length > 1000);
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
