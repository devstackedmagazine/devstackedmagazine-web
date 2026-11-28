import test from 'node:test';
import assert from 'node:assert/strict';
import { ExtrudeGeometry } from 'three';
import { createLogoShapes } from '../src/logo-scene.js';

function contains(shape, x, y) {
  const points = shape.getPoints(64);
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

test('logo preserves upper opening, diagonal gaps, lower opening and lime bar', () => {
  const { crown, lower, inset } = createLogoShapes();
  // Upper counter, the gap between stripe and lime bar, and the lower counter stay open.
  for (const shape of [crown, lower, inset]) {
    for (const [x, y] of [[.027, .932], [-1.464, .764], [.214, -1.267]]) assert.equal(contains(shape, x, y), false);
  }
  assert.equal(contains(crown, -.532, 1.77), true, 'top bar');
  assert.equal(contains(lower, -.718, -1.77), true, 'bottom bar');
  assert.equal(contains(inset, -.905, -.075), true, 'lime bar');
});

test('logo contours extrude into finite geometry with actual thickness', () => {
  for (const shape of Object.values(createLogoShapes())) {
    const geometry = new ExtrudeGeometry(shape, { depth: .64, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 4, curveSegments: 36 });
    geometry.computeBoundingBox();
    assert.ok(geometry.boundingBox.max.z - geometry.boundingBox.min.z > .64);
    for (const attribute of ['position', 'normal']) assert.ok([...geometry.attributes[attribute].array].every(Number.isFinite));
    assert.ok(geometry.groups.some(group => group.materialIndex === 1), 'side surfaces receive their own material');
    geometry.dispose();
  }
});
