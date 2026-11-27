import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { iconSvg, markSvg, shapeToPath } from '../scripts/brand-assets.mjs';
import { createLogoShapes } from '../src/logo-scene.js';

// Git may check text files out with CRLF on Windows; compare content, not line endings.
const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('favicon and flat mark are generated from the 3D logo contours', () => {
  // If this fails, the logo contours changed: run `node scripts/brand-assets.mjs`.
  assert.equal(read('public/favicon.svg'), iconSvg({ scale: 0.74 }));
  assert.equal(read('public/logo-mark.svg'), markSvg());
});

test('mark paths keep the contour curves and close every shape', () => {
  const { crown, lower, inset } = createLogoShapes();
  for (const shape of [crown, lower, inset]) {
    const d = shapeToPath(shape);
    assert.match(d, /^M-?[\d.]+ -?[\d.]+/);
    assert.match(d, /Z$/);
  }
  assert.match(shapeToPath(crown), /C/, 'crown keeps its bowl curves');
});

test('every icon the page links to exists', () => {
  const html = read('index.html');
  for (const href of ['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/site.webmanifest']) {
    assert.ok(html.includes(`href="${href}"`), `index.html should link ${href}`);
    assert.ok(fs.existsSync(new URL(`../public${href}`, import.meta.url)), `public${href} is missing`);
  }
  const manifest = JSON.parse(read('public/site.webmanifest'));
  for (const icon of manifest.icons) assert.ok(fs.existsSync(new URL(`../public${icon.src}`, import.meta.url)), `${icon.src} is missing`);
});

test('flat lime inset is flush with the outer edge and tucks under the stripe', async () => {
  const { flatInset, MARK_BOUNDS, INSET_TUCK } = await import('../scripts/brand-assets.mjs');
  const { inset, lower } = createLogoShapes();
  const [topLeft, , , bottomLeft] = flatInset(inset, MARK_BOUNDS.x);
  assert.equal(topLeft[0], MARK_BOUNDS.x, 'no dark notch on the left edge');
  assert.equal(bottomLeft[0], MARK_BOUNDS.x);
  // The stripe's lower edge starts at (-1.65, 0.33); the lime must overlap it, not stop short.
  const stripeBottom = lower.getPoints().find(p => p.x === MARK_BOUNDS.x && p.y > 0.3 && p.y < 0.4);
  assert.ok(topLeft[1] > stripeBottom.y, 'lime top edge overlaps the stripe, leaving no seam');
  assert.ok(INSET_TUCK > 0);
});
