import test from 'node:test';
import assert from 'node:assert/strict';
import { routes, projects } from '../src/content.js';
import { SITE_URL, allIndexablePaths, getPageMeta, generateSitemap, generateRobotsTxt } from '../src/seo.js';
import { renderHeader, renderFooter, renderPage } from '../src/templates.js';

test('all indexable pages produce canonical URLs, descriptions, and structured data', () => {
  for (const page of routes) {
    const meta = getPageMeta(page);
    assert.ok(meta.title.includes('devstackedmagazine'));
    assert.ok(meta.description.length > 30);
    assert.equal(meta.robots, 'index, follow');
    assert.ok(meta.canonical.startsWith(SITE_URL));
    assert.ok(meta.jsonLd && Array.isArray(meta.jsonLd['@graph']));
  }

  for (const project of projects) {
    const meta = getPageMeta('/project', project);
    assert.equal(meta.canonical, `${SITE_URL}/work/${project.slug}`);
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
    const expected = pathname === '/' ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;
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
  assert.match(renderPage('/project', projects[0]), /Form & Field/);
});
