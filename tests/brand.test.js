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

test('flat mark draws the white D as one path, so the 3D split never shows as a seam', async () => {
  const { markPaths, COLORS } = await import('../scripts/brand-assets.mjs');
  const paths = [...markPaths().matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)];
  assert.deepEqual(paths.map(([, fill]) => fill), [COLORS.paper, COLORS.lime]);
  assert.equal(paths[0][2].match(/M/g).length, 2, 'both halves of the D are subpaths of one path');
});

test('crown and lower meet exactly along the stripe, with no gap or overlap', () => {
  const { crown, lower } = createLogoShapes();
  const key = p => `${p.x.toFixed(6)},${p.y.toFixed(6)}`;
  const crownPoints = new Set(crown.getPoints(1).map(key));
  const shared = lower.getPoints(1).filter(p => crownPoints.has(key(p)));
  assert.equal(shared.length, 1, 'the seam ends on the right edge, shared by both halves');
});
