import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveRoute } from '../src/content.js';
import { renderHeader, renderFooter, renderPage } from '../src/templates.js';
import { allIndexablePaths, getPageMeta, generateSitemap, generateRobotsTxt } from '../src/seo.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function buildSeoHead(meta) {
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`,
  ];

  if (meta.canonical) {
    lines.push(`<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`);
    lines.push(`<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`);
  }

  lines.push(
    `<meta property="og:site_name" content="devstackedmagazine" />`,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeAttr(meta.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(meta.ogImage)}" />`,
  );

  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replaceAll('<', '\\u003c');
    lines.push(`<script id="seo-jsonld" type="application/ld+json">${json}</script>`);
  }

  return lines.join('\n    ');
}

function renderDocument(template, pathname) {
  const { page, project } = resolveRoute(pathname);
  const meta = getPageMeta(page, project);
  const bodyClass = page === '/' ? ' class="home-page"' : '';

  let html = template;
  html = html.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->\n    ${buildSeoHead(meta)}\n    <!-- SEO:END -->`);
  html = html.replace(/<body(?:\s+class="[^"]*")?>/, `<body${bodyClass}>`);
  html = html.replace('<header id="header"></header>', `<header id="header">${renderHeader(page)}</header>`);
  html = html.replace('<main id="main" tabindex="-1"></main>', `<main id="main" tabindex="-1">${renderPage(page, project)}</main>`);
  html = html.replace('<footer id="footer"></footer>', `<footer id="footer">${renderFooter()}</footer>`);
  return html;
}

async function main() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await fs.readFile(templatePath, 'utf8');

  const paths = allIndexablePaths();
  for (const pathname of paths) {
    const html = renderDocument(template, pathname);
    const outPath = pathname === '/'
      ? templatePath
      : path.join(distDir, pathname.slice(1), 'index.html');
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf8');
  }

  const notFoundHtml = renderDocument(template, '/404');
  await fs.writeFile(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

  await fs.writeFile(path.join(distDir, 'sitemap.xml'), generateSitemap(), 'utf8');
  await fs.writeFile(path.join(distDir, 'robots.txt'), generateRobotsTxt(), 'utf8');

  console.log(`Prerendered ${paths.length} routes + 404.html, sitemap.xml, robots.txt`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
