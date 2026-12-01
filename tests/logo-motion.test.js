import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector2 } from 'three';
import { logoPose, renderPixelRatio, IMPACT } from '../src/logo-motion.js';
import { createLogoShapes } from '../src/logo-scene.js';
import { fractureShape, buildShardGeometries, seededRandom } from '../src/glass-shatter.js';
import { Vector3 } from 'three';

test('the glass stays whole until the bullet arrives, then breaks apart', () => {
  const opening = logoPose(0), flying = logoPose(IMPACT - .05), hit = logoPose(IMPACT + .01), late = logoPose(.9);
  assert.equal(opening.broken, false);
  assert.equal(opening.bullet, null, 'no bullet before the sequence starts');
  assert.ok(flying.bullet > 0 && flying.bullet < 1, 'bullet is on its way');
  assert.equal(flying.broken, false);
  assert.equal(flying.shatter, 0);
  assert.equal(hit.broken, true);
  assert.ok(hit.flash > .5, 'impact flashes');
  assert.ok(hit.bullet > 1, 'bullet carries on through the glass');
  assert.equal(logoPose(IMPACT + .2).bullet, null, 'bullet has left the frame');
  assert.ok(late.shatter > .9 && late.flash === 0);
  assert.ok(late.coreZ > 1.5, 'lime core moves forward out of the broken glass');
  assert.equal(late.opacity, 1);
  assert.equal(logoPose(1).opacity, 0);
  let previous = opening;
  for (let step = 1; step <= 100; step++) {
    const pose = logoPose(step / 100);
    assert.ok(pose.shatter >= previous.shatter, 'forward scroll never reassembles the glass');
    assert.ok(pose.coreZ >= previous.coreZ, 'core continues forward');
    previous = pose;
  }
});

test('static mode always presents the complete logo, regardless of scroll', () => {
  for (const progress of [-1, .32, .7, 2]) assert.deepEqual(logoPose(progress, true), logoPose(0));
});

test('fractured glass tiles the logo exactly, with finer shards near the impact', () => {
  const impact = new Vector2(.21, .32);
  const { crown } = createLogoShapes();
  const shards = fractureShape(crown, impact, { random: seededRandom(3) });
  const areaOf = ([a, b, c]) => Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
  const { shape: contour } = crown.extractPoints(24);
  let shapeArea = 0;
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) shapeArea += (contour[j].x + contour[i].x) * (contour[j].y - contour[i].y) / 2;
  const total = shards.reduce((sum, shard) => sum + areaOf(shard), 0);
  assert.ok(Math.abs(total - Math.abs(shapeArea)) < 1e-6, 'no glass is lost or duplicated');
  assert.ok(shards.length > 60, 'it breaks into many pieces');
  const centre = shard => new Vector2((shard[0].x + shard[1].x + shard[2].x) / 3, (shard[0].y + shard[1].y + shard[2].y) / 3);
  const near = shards.filter(shard => centre(shard).distanceTo(impact) < .4);
  const far = shards.filter(shard => centre(shard).distanceTo(impact) > 1.6);
  const mean = list => list.reduce((sum, shard) => sum + areaOf(shard), 0) / list.length;
  assert.ok(mean(near) < mean(far), 'shards are smaller around the bullet hole');
});

test('shard prisms carry finite motion data for every vertex', () => {
  const impact = new Vector2(.21, .32);
  const shards = fractureShape(createLogoShapes().lower, impact);
  const { faces, sides } = buildShardGeometries(shards, .64, impact, new Vector3(1, 0, -.5).normalize());
  assert.equal(faces.attributes.position.count, shards.length * 6);
  assert.equal(sides.attributes.position.count, shards.length * 18);
  for (const geometry of [faces, sides]) {
    for (const name of ['position', 'normal', 'aCenter', 'aDirection', 'aAxis', 'aMotion']) {
      assert.ok([...geometry.attributes[name].array].every(Number.isFinite), `${name} is finite`);
    }
    geometry.dispose();
  }
});

test('render resolution stays within the pixel budget on wide and retina screens', () => {
  for (const [width, height, dpr] of [[390, 843, 3], [1440, 900, 1.2], [3840, 2160, 2]]) {
    const ratio = renderPixelRatio(width, height, dpr);
    assert.ok(ratio > 0 && ratio <= dpr && ratio <= 1.25);
    assert.ok(width * height * ratio ** 2 <= 1200000.001);
  }
});
