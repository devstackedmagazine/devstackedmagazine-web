import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { routes, projects } from '../src/content.js';
import { SITE_URL, OG_IMAGE, allIndexablePaths, getPageMeta, generateSitemap, generateRobotsTxt } from '../src/seo.js';
import { renderHeader, renderFooter, renderPage } from '../src/templates.js';

test('all indexable pages produce canonical URLs, descriptions, and structured data', () => {
  for (const page of routes) {
    const meta = getPageMeta(page);
    assert.ok(meta.title.includes('devstackedmagazine'));
    assert.ok(meta.description.length > 30);
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.canonical.startsWith(SITE_URL));
    assert.ok(meta.canonical.endsWith('/'), `${page} canonical must match the served trailing-slash URL`);
    assert.ok(meta.jsonLd && Array.isArray(meta.jsonLd['@graph']));
  }

  for (const project of projects) {
    const meta = getPageMeta('/project', project);
    assert.equal(meta.canonical, `${SITE_URL}/work/${project.slug}/`);
    assert.equal(meta.ogType, 'article');
    assert.ok(meta.jsonLd['@graph'].some(item => item['@type'] === 'BreadcrumbList'));
  }

  const notFound = getPageMeta('/404');
  assert.equal(notFound.robots, 'noindex, nofollow');
  assert.equal(notFound.canonical, '');
  assert.equal(notFound.jsonLd, null);
});

test('sitemap and robots.txt reference devstackedmagazine.tech and all routes', () => {
  const sitemap = generateSitemap('2026-11-27');
  assert.match(sitemap, /<loc>https:\/\/devstackedmagazine\.tech\/<\/loc>/);
  for (const pathname of allIndexablePaths()) {
    // GitHub Pages serves /work/index.html at /work/ and 301s /work there.
    const expected = pathname === '/' ? `${SITE_URL}/` : `${SITE_URL}${pathname}/`;
    assert.ok(sitemap.includes(`<loc>${expected}</loc>`), `missing ${expected} in sitemap`);
  }

  const robots = generateRobotsTxt();
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/devstackedmagazine\.tech\/sitemap\.xml/);
});

test('templates render semantic HTML for Node prerendering', () => {
  assert.match(renderHeader('/'), /devstackedmagazine/);
  assert.match(renderFooter(), /devstackedmagazine/);
  assert.match(renderPage('/'), /<h1>/);
  assert.match(renderPage('/studio'), /<h1>/);
  assert.ok(renderPage('/project', projects[0]).includes(projects[0].name));
});

test('social preview image is served from public/ at 1200x630 and stays small', () => {
  assert.equal(OG_IMAGE, `${SITE_URL}/og-image.jpg`);
  const file = new URL('../public/og-image.jpg', import.meta.url);
  const bytes = fs.readFileSync(file);
  assert.ok(bytes.length < 300 * 1024, 'social card should stay under 300 KB');
  // Read the JPEG frame header (SOF0/SOF2) for its pixel dimensions.
  let offset = 2;
  while (offset < bytes.length) {
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker === 0xc0 || marker === 0xc2) {
      assert.equal(bytes.readUInt16BE(offset + 5), 630, "height");
      assert.equal(bytes.readUInt16BE(offset + 7), 1200, "width");
      return;
    }
    offset += 2 + length;
  }
  assert.fail('no JPEG frame header found');
});

test('no page references the retired PNG artwork', () => {
  for (const source of ['../src/style.css', '../src/scene.js', '../src/logo-scene.js', '../src/templates.js', '../index.html']) {
    const text = fs.readFileSync(new URL(source, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /assets\/[\w-]+\.png/, `${source} still points at a PNG asset`);
  }
});

test('visible copy and metadata contain no em dashes', () => {
  const pages = [...routes.map(page => renderPage(page)), ...projects.map(project => renderPage('/project', project)), renderPage('/404')];
  const meta = [...routes, '/404'].map(page => getPageMeta(page)).concat(projects.map(project => getPageMeta('/project', project)));
  const text = [renderHeader('/'), renderFooter(), ...pages, JSON.stringify(meta), fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8')].join('\n');
  assert.doesNotMatch(text, /—/);
});

test('Courses links to Kodojo as a plain same-tab link in the header, mobile menu and footer', () => {
  const html = renderHeader('/products') + renderFooter();
  const links = html.match(/<a [^>]*href="https:\/\/kodojo\.devstackedmagazine\.tech"[^>]*>Courses/g) || [];
  assert.equal(links.length, 3, 'expected desktop, mobile and footer links');
  for (const link of links) {
    assert.doesNotMatch(link, /data-link|aria-current|target=/);
  }
  assert.match(renderHeader('/products'), /Products<\/a><a href="https:\/\/kodojo\.devstackedmagazine\.tech">Courses/);
  assert.ok(!allIndexablePaths().some(pathname => pathname.includes('kodojo')));
});
