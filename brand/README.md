# Brand files

Everything here is generated from the logo contours in `src/logo-scene.js`, the same shapes the 3D logo on the site is extruded from. The contours were measured from the brand artwork and match it to within a pixel.

| File | Use |
| --- | --- |
| `logo-mark.svg` / `logo-mark.png` | The mark on dark backgrounds (warm white D, lime bar). |
| `logo-mark-dark.svg` | The mark on light backgrounds (night D, lime bar). |
| `app-icon.svg` / `app-icon-1024.png` | Square icon for app stores, social avatars and profile pictures. |
| `business-card/devstackedmagazine-business-card.pdf` | Print-ready agency card. Page 1 front, page 2 back. |
| `business-card/preview*.png` | Previews of the card at trim size. |

## Business card spec

- Trim 85 x 55 mm, 3 mm bleed on every side (PDF page is 91 x 61 mm). No crop marks.
- Text sits at least 3 mm inside the trim line.
- Fully vector, Onest fonts embedded. Colours are RGB: ask the printer to match the lime `#D7FF3F` with a spot colour and send a proof, as it prints dull in plain CMYK.
- Suggested stock: 400 to 600 gsm, matte or soft-touch black.
- For a US card (3.5 x 2 in), change `TRIM` in `scripts/business-card.mjs` to `{ width: 88.9, height: 50.8 }`.

## Regenerating

```sh
node scripts/brand-assets.mjs     # favicon, logo marks, app icon SVGs
node scripts/business-card.mjs    # card HTML
```

PNG icons and the card PDF are exported from those files in Chromium: open `business-card/card.html` through a local server, print to PDF with "Background graphics" on and margins set to none. Add `?guides` to the URL to see the trim (solid) and safe area (dashed) lines.
