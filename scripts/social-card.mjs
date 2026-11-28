// Builds the social preview card (1200 x 630) as HTML, using the same logo
// contours as everything else. Export it to public/og-image.jpg; see BRAND.md.
// Run: node scripts/social-card.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS, MARK_BOUNDS, markPaths } from './brand-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { x, y, width, height } = MARK_BOUNDS;
const fonts = [500, 800].map(w => `@font-face{font-family:Onest;font-weight:${w};src:url('../node_modules/@fontsource/onest/files/onest-latin-${w}-normal.woff2') format('woff2')}`).join('\n  ');

const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>devstackedmagazine social card</title>
<style>
  ${fonts}
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; background: ${COLORS.night}; color: ${COLORS.paper}; font-family: Onest, sans-serif; }
  /* A soft lime light behind the mark. */
  .glow { position: absolute; inset: 0; background: radial-gradient(circle at 78% 52%, #d7ff3f1f, transparent 46%); }
  /* The mark, poster-sized and cropped by the right edge. */
  .mark { position: absolute; right: -70px; top: 50%; height: 640px; transform: translateY(-50%); }
  .copy { position: absolute; left: 72px; top: 64px; bottom: 60px; width: 600px; display: flex; flex-direction: column; justify-content: space-between; }
  .wordmark { font-weight: 800; font-size: 30px; letter-spacing: -.04em; }
  h1 { font-weight: 800; font-size: 92px; line-height: .95; letter-spacing: -.055em; }
  h1 span { color: ${COLORS.lime}; }
  .url { display: flex; align-items: center; gap: 16px; font-weight: 500; font-size: 24px; color: #B0B6A8; }
  .url i { width: 40px; height: 3px; background: ${COLORS.lime}; }
</style>
<div class="glow"></div>
<svg class="mark" viewBox="${x} ${y} ${width} ${height}" aria-hidden="true">${markPaths()}</svg>
<div class="copy">
  <p class="wordmark">devstackedmagazine</p>
  <h1>Websites,<br>software,<br>design <span>&amp; AI.</span></h1>
  <p class="url"><i></i>devstackedmagazine.tech</p>
</div>
</html>
`;

await fs.writeFile(path.join(root, 'brand', 'social-card.html'), html, 'utf8');
console.log('Wrote brand/social-card.html');
