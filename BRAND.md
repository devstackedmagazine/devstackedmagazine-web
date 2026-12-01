# devstackedmagazine — visual brand guide

Status: Working website direction, revised after visual review. Dark volcanic terrain, lime light, clean compact bold typography. User chose this type direction after rejecting Archivo Black. Native extruded glass logo that a bullet shatters on scroll, Lenis smoothing, page transitions and a horizontal project reel. Heading labels and dots removed.

## Direction

A cinematic identity for a studio building client websites, software and systems, design and social creative, motion graphics, and AI workflows, alongside SaaS products of its own. Use dark stone landscapes, strong typography, generous space, and lime light. Client services and owned products receive equal prominence.

The terrain and sculptural brand symbol anchor the website. Carry their material and lighting into page framing; preserve each actual project's visual identity.

## Name and wordmark

Proposed treatment:

- Set the temporary text wordmark in Onest, weight 800, pending supplied final artwork. Use the actual brand symbol; do not invent a replacement D.
- Keep it on one line. Never stretch, outline, rotate, or add effects.
- Use ink on paper or paper on ink. Keep the accent for supporting elements.
- Reserve clear space of at least one lowercase letter height on every side.
- Increase its size until every letter remains readable at the final display size.
- Use a separate descriptor when needed; keep it outside the wordmark's clear space.

Custom logo artwork, compact marks, and minimum sizes remain open until tested with final assets.

## Color

| Role | Color | Hex | Use |
| --- | --- | --- | --- |
| Paper | Warm white | `#F5F3EE` | Text and selected light UI details on dark surfaces |
| Ink | Near black | `#171717` | Main text, dark backgrounds, wordmark |
| Night | Deep black | `#101311` | Hero, navigation, footer |
| Basalt | Dark stone | `#0E110F` | Main page surfaces |
| Accent | Electric lime | `#D7FF3F` | Primary actions, selected details, highlights |
| Secondary text | Pale gray | `#B0B6A8` | Supporting text on dark surfaces |
| Rule | Transparent paper | `#FFFFFF20` | Decorative dividers on dark surfaces |

Keep page surfaces dark. Light areas belong to actual project previews and small controls, not large website sections. Use lime deliberately. Put ink text on lime. Treat rule gray as decorative, not as the sole boundary of a form control.

Error, success, and warning colors belong to each product's accessible interface system. Do not use the brand accent to communicate every status.

## Typography

| Role | Proposed family | Treatment |
| --- | --- | --- |
| Headlines and display | Onest | 700, compact spacing and sentence case |
| Wordmark and body | Onest | 400–500 body, 600 labels, 700–800 supporting emphasis and temporary wordmark |
| Sans fallback | `system-ui, sans-serif` | Use when Inter is unavailable |
| Mono fallback | `ui-monospace, monospace` | Use when IBM Plex Mono is unavailable |

- Web body text: 16–18 px, line height 1.5–1.65.
- Long-form reading width: roughly 60–75 characters.
- Headlines: compact, line height 0.95–1.1. The hero can use large uppercase blocks; scale to fit without clipping.
- Labels: short and legible; uppercase only for brief section markers.
- Avoid thin weights, extended all-caps paragraphs, and decorative type effects.
- Keep the exact brand name lowercase; ordinary copy uses normal capitalization.

Onest is self-hosted via Fontsource and declares OFL-1.1. Retain its license and verify required language coverage before production use. Inter, IBM Plex Mono, and Archivo Black were rejected for this website.

## Layout and spacing

- Start from an 8 px spacing rhythm; use 4 px for small optical adjustments.
- Use consistent outer margins and align titles, text, and media to shared edges.
- Prefer a dominant sculptural landscape in the opening, then clear layouts that give the work and products room.
- Use thin rules and whitespace to separate content. Add a container only when it clarifies grouping or interaction.
- Keep corners restrained: 0–8 px for panels and controls; larger rounding only for a clear functional reason.
- Build mobile layouts around reading order. Stack columns and preserve comfortable margins.
- Give each composition one obvious entry point and one primary action when an action is needed.

## Images and illustration

Use real work: website captures, product screens, process details, and original photography. Crop deliberately and preserve the information being discussed.

- Show interfaces at readable sizes; use detail crops when a full screen becomes too small.
- Use neutral surroundings and natural lighting for photography.
- Build illustrations from simple lines, grids, blocks, and diagrams that explain a specific idea.
- Use lime for annotations or one focal detail, not a tint over every image.
- Label conceptual mockups when they could be mistaken for shipped work.
- Preserve the distinctive split crown, diagonal cuts and lime inset. Current logo is extruded geometry traced from the reference; replace its contours with final vector artwork when supplied. No rendered podium or surrounding gateway.

## Icons and interface details

Use one consistent icon family per surface, with matching stroke weight and optical size. Pair unfamiliar icons with text. Reserve filled shapes for emphasis or state changes.

Buttons need a clear label, visible hover and focus states, and sufficient contrast. A lime primary button uses ink text; secondary actions can use an ink outline on paper. Preserve familiar control behavior.

## Motion

Use motion to explain hierarchy, navigation, or state changes.

- Interface transitions: usually 150–250 ms with gentle easing.
- Prefer opacity and small position changes; keep reading content stable.
- Marketing motion can be more expressive when it serves the story. Logo sequence: a glass mark, a bullet strikes the stripe, the glass shatters and the lime core survives and moves forward. Keep it reversible and render only when input changes.
- Respect reduced-motion preferences. Provide a static alternative to nonessential movement.
- Avoid constant bouncing, scroll hijacking, and effects that delay access to content.

## Social and presentation graphics

Lead with one idea per frame. Use a strong headline, a useful visual, and a small consistent brand signature. Keep text inside the platform's safe area and check readability at phone size.

The social card is generated by `node scripts/social-card.mjs` into [brand/social-card.html](brand/social-card.html), using the same logo contours as the site. Open it through a local server, capture it at 1200 × 630 after Onest loads, and save it as [og-image.jpg](public/og-image.jpg).

Carousels follow a clear sequence: opening idea, supporting evidence or steps, then a useful takeaway. Product and website work should retain its own visual identity inside the surrounding brand layout.

## Production checks

- Check normal text contrast at 4.5:1 or better; large text at 3:1 or better.
- Check meaningful control boundaries, icons, and focus indicators against adjacent colors at 3:1 or better.
- Never communicate meaning through color alone.
- Supply useful alt text for informative images and captions for spoken video.
- Review mobile reading order, text wrapping, keyboard focus, and reduced motion where applicable.
- Inspect graphics at their actual delivery size before export.
- Store source artwork and exports in their dedicated media or design locations; link them from this handbook.

## Decisions still needed

Supply final logo artwork and define small-size variants. Add real client work as it ships (concept studies fill the portfolio until then), confirm starting prices and contact delivery, and review scene performance on target devices. Keep visual rules here as the source of truth.
