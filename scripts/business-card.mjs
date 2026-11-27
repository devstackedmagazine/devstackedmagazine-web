// Builds the agency business card as print-ready HTML (85 x 55 mm trim,
// 3 mm bleed). Print it to PDF with a Chromium-based browser; see brand/README.md.
// Run: node scripts/business-card.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS, MARK_BOUNDS, markPaths } from './brand-assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'brand', 'business-card');
const fontDir = path.relative(outDir, path.join(root, 'node_modules', '@fontsource', 'onest', 'files')).replaceAll('\\', '/');

const TRIM = { width: 85, height: 55 };
const BLEED = 3;
const SAFE = 3; // keep text this far inside the trim line
const { x, y, width, height } = MARK_BOUNDS;
const mark = cls => `<svg class="${cls}" viewBox="${x} ${y} ${width} ${height}" aria-hidden="true">${markPaths()}</svg>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>devstackedmagazine business card</title>
<style>
  @font-face { font-family: Onest; font-weight: 400; src: url('${fontDir}/onest-latin-400-normal.woff2') format('woff2'); }
  @font-face { font-family: Onest; font-weight: 600; src: url('${fontDir}/onest-latin-600-normal.woff2') format('woff2'); }
  @font-face { font-family: Onest; font-weight: 800; src: url('${fontDir}/onest-latin-800-normal.woff2') format('woff2'); }
  @page { size: ${TRIM.width + BLEED * 2}mm ${TRIM.height + BLEED * 2}mm; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  html, body { background: #555; }
  body { font-family: Onest, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .side {
    position: relative; overflow: hidden;
    width: ${TRIM.width + BLEED * 2}mm; height: ${TRIM.height + BLEED * 2}mm;
    background: ${COLORS.night}; color: ${COLORS.paper};
    break-after: page;
  }
  .side:last-child { break-after: auto; }
  /* Everything is positioned from the trim edge plus the safe margin. */
  .safe { position: absolute; inset: ${BLEED + SAFE + 2}mm; }

  /* Front: the mark, centred, with the wordmark beneath. */
  .front .glow { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 55% at 50% 44%, #d7ff3f14, transparent 70%); }
  .front .mark { position: absolute; left: 50%; top: 11.5mm; height: 26mm; transform: translateX(-50%); }
  .front .wordmark { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-weight: 800; font-size: 8.6pt; letter-spacing: -0.035em; }

  /* Back: the tagline, services and web address. */
  .back .tagline { font-weight: 800; font-size: 17pt; line-height: .98; letter-spacing: -0.05em; }
  .back .tagline span { color: ${COLORS.lime}; }
  .back .mark { position: absolute; top: 0; right: 0; height: 9mm; }
  .back .foot { position: absolute; left: 0; right: 0; bottom: 0; }
  .back .rule { width: 7mm; height: .45mm; background: ${COLORS.lime}; margin-bottom: 2.6mm; }
  .back .services { font-size: 6.6pt; color: #B0B6A8; letter-spacing: .01em; margin-bottom: 1.2mm; }
  .back .url { font-weight: 600; font-size: 8.4pt; letter-spacing: -0.01em; }

  /* Preview only (?guides): red = trim, dashed = safe area. Never printed. */
  .guides .side::before, .guides .side::after { content: ''; position: absolute; pointer-events: none; z-index: 9; }
  .guides .side::before { inset: ${BLEED}mm; outline: .2mm solid #ff3b3b; }
  .guides .side::after { inset: ${BLEED + SAFE}mm; outline: .2mm dashed #ff3b3b88; }
</style>
<script>if (location.search.includes('guides')) document.documentElement.classList.add('guides');</script>
</head>
<body>
  <section class="side front">
    <div class="glow"></div>
    <div class="safe">
      ${mark('mark')}
      <p class="wordmark">devstackedmagazine</p>
    </div>
  </section>
  <section class="side back">
    <div class="safe">
      <p class="tagline">Build.<br>Design.<br><span>Scale.</span></p>
      ${mark('mark')}
      <div class="foot">
        <div class="rule"></div>
        <p class="services">Websites · Software · Design · AI</p>
        <p class="url">devstackedmagazine.tech</p>
      </div>
    </div>
  </section>
</body>
</html>
`;

await fs.mkdir(outDir, { recursive: true });
await fs.writeFile(path.join(outDir, 'card.html'), html, 'utf8');
console.log('Wrote brand/business-card/card.html');
