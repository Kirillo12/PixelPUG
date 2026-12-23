import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAll150Shapes, SHAPE_FAMILIES } from './shapes';

test('generates exactly 150 unique procedural shapes', () => {
  const shapes = buildAll150Shapes();
  assert.equal(shapes.length, 150);

  const ids = new Set(shapes.map((s) => s.id));
  assert.equal(ids.size, 150, 'All shape IDs must be unique');

  const paths = new Set(shapes.map((s) => s.path));
  assert.equal(paths.size, 150, 'All SVG path silhouettes must be distinct');
});

test('matches exact family counts summing to 150', () => {
  const shapes = buildAll150Shapes();
  let total = 0;
  for (const fam of SHAPE_FAMILIES) {
    const count = shapes.filter((s) => s.family === fam.id).length;
    assert.equal(count, fam.targetCount, `Family ${fam.id} should have ${fam.targetCount} shapes`);
    total += count;
  }
  assert.equal(total, 150);
});

test('all SVG paths are valid, finite, and closed', () => {
  const shapes = buildAll150Shapes();
  for (const s of shapes) {
    assert.ok(s.path.startsWith('M '), `${s.id} must start with M`);
    assert.ok(s.path.endsWith('Z'), `${s.id} must end with Z`);
    assert.equal(/NaN|Infinity|undefined/.test(s.path), false, `${s.id} has invalid coordinate`);
  }
});
