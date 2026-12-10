import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { person, project, stops } from '../src/data/town.js';
test('each destination has a unique route and cover', () => {
  assert.equal(new Set(stops.map((s) => s.id)).size, 3);
  for (const s of stops) assert.ok(readFileSync('src/assets/town/' + s.id + '.webp').length > 1000);
});
test('case contains all editorial fields and pins source evidence', () => {
  assert.equal(project.case.length, 8);
  assert.ok(project.sources.some(([, url]) => /blob\/[0-9a-f]{40}\//.test(url)));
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
test('valley generation is repeatable and all transforms are finite with positive dimensions', () => {
  const a = makeValley();
  assert.deepEqual(a, makeValley());
  for (const part of a) {
    assert.ok([...part.position, ...part.scale, ...part.rotation].every(Number.isFinite));
    assert.ok(part.scale.every((n) => n > 0));
  }
});
