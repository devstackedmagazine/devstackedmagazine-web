// Generates the flat brand mark and favicon from the same contours the 3D
// logo is extruded from (src/logo-scene.js), so the two can never drift.
// Run: node scripts/brand-assets.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createLogoShapes } from '../src/logo-scene.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const COLORS = { night: '#101311', paper: '#F5F3EE', stone: '#D9D6C7', lime: '#D7FF3F' };

// Contour bounds in logo units: the artwork is 191 x 220 px, mapped to 4.1 units tall.
export const MARK_BOUNDS = { x: -1.65, y: -2.05, width: Number((191 * 4.1 / 220).toFixed(4)), height: 4.1 };

const n = value => Number(value.toFixed(4));

// Convert a THREE.Shape into SVG path data, flipping y (SVG y points down).
export function shapeToPath(shape) {
  const parts = [];
  shape.curves.forEach((curve, i) => {
    if (i === 0) {
      const start = curve.v0 && curve.type === 'CubicBezierCurve' ? curve.v0 : curve.v1;
      parts.push(`M${n(start.x)} ${n(-start.y)}`);
    }
    if (curve.type === 'LineCurve') parts.push(`L${n(curve.v2.x)} ${n(-curve.v2.y)}`);
    else if (curve.type === 'CubicBezierCurve') parts.push(`C${[curve.v1, curve.v2, curve.v3].map(v => `${n(v.x)} ${n(-v.y)}`).join(' ')}`);
    else throw new Error(`Unsupported curve type: ${curve.type}`);
  });
  return `${parts.join('')}Z`;
}

// The white D is split in two for the 3D animation. Flat, both halves go in one
// path so they render as a single shape, with no hairline along the seam.
export function markPaths(slab = COLORS.paper, inset = COLORS.lime) {
  const { crown, lower, inset: lime } = createLogoShapes();
  return `<path fill="${slab}" d="${shapeToPath(crown)}${shapeToPath(lower)}"/><path fill="${inset}" d="${shapeToPath(lime)}"/>`;
}

export function markSvg({ slab, inset } = {}) {
  const { x, y, width, height } = MARK_BOUNDS;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}" width="${Math.round(410 * width / height)}" height="410">${markPaths(slab, inset)}</svg>\n`;
}

// Square icon: the mark centred on a night tile. `radius` 0 gives a full-bleed tile
// for platforms that apply their own mask (iOS, Android).
export function iconSvg({ size = 64, radius = 12, scale = 0.66 } = {}) {
  const { x, y, width, height } = MARK_BOUNDS;
  const units = height / scale;
  const ox = x - (units - width) / 2;
  const oy = y - (units - height) / 2;
  const r = (radius / size) * units;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(ox)} ${n(oy)} ${n(units)} ${n(units)}" width="${size}" height="${size}"><rect x="${n(ox)}" y="${n(oy)}" width="${n(units)}" height="${n(units)}" rx="${n(r)}" fill="${COLORS.night}"/>${markPaths()}</svg>\n`;
}

async function main() {
  const out = (file, content) => fs.writeFile(path.join(root, file), content, 'utf8');
  await out('public/favicon.svg', iconSvg({ scale: 0.74 }));
  await out('public/logo-mark.svg', markSvg());
  await fs.mkdir(path.join(root, 'brand'), { recursive: true });
  await out('brand/logo-mark.svg', markSvg());
  await out('brand/logo-mark-dark.svg', markSvg({ slab: COLORS.night }));
  await out('brand/app-icon.svg', iconSvg({ size: 512, radius: 0, scale: 0.62 }));
  console.log('Wrote public/favicon.svg, public/logo-mark.svg and brand/*.svg');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
