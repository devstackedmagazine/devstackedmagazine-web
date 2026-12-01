import { routes, projects } from './content.js';

export const SITE_URL = 'https://devstackedmagazine.tech';
export const SITE_NAME = 'devstackedmagazine';
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT = 'devstackedmagazine: websites, software, design and AI, beside a large crop of the white and lime logo mark.';
export const DEFAULT_DESCRIPTION = 'devstackedmagazine is an independent digital studio building websites, software, design, and AI systems alongside our own products and upcoming courses.';

const PAGE_META = {
  '/': {
    title: 'devstackedmagazine | Websites, software, design & AI',
    description: DEFAULT_DESCRIPTION,
  },
  '/work': {
    title: 'Work | devstackedmagazine',
    description: 'Products built and run by devstackedmagazine, including HikeIt and DLTube, plus concept studies in web, software and motion design.',
  },
  '/products': {
    title: 'Our products | devstackedmagazine',
    description: 'HikeIt and DLTube: software devstackedmagazine designs, builds and runs itself.',
  },
  '/services': {
    title: 'Services | devstackedmagazine',
    description: 'Websites, custom software, visual identity, motion graphics, and practical AI automation.',
  },
  '/pricing': {
    title: 'Pricing | devstackedmagazine',
    description: 'Starting prices for landing pages, business websites, custom software, AI workflows and monthly creative work, with a fixed quote in writing.',
  },
  '/studio': {
    title: 'About the studio | devstackedmagazine',
    description: 'Meet devstackedmagazine: an independent digital studio combining software engineering, design, motion, and AI.',
  },
  '/contact': {
    title: 'Contact | devstackedmagazine',
    description: 'Share your project idea, timeline, and goals with devstackedmagazine to prepare a clear starting brief.',
  },
  '/404': {
    title: 'Page not found | devstackedmagazine',
    description: 'The requested page could not be found on devstackedmagazine.',
    robots: 'noindex, nofollow',
  },
};

// Each route is prerendered as <path>/index.html, which GitHub Pages serves at
// <path>/ (and 301-redirects <path> to). Canonicals must name the served URL.
export function canonicalUrl(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  return `${SITE_URL}${clean}/`;
}

export function allIndexablePaths() {
  return [...routes, ...projects.map(project => `/work/${project.slug}`)];
}

export function getPageMeta(page, project = null) {
  if (project) {
    const pathname = `/work/${project.slug}`;
    const url = canonicalUrl(pathname);
    return {
      title: `${project.name} | ${SITE_NAME}`,
      description: `${project.title} ${project.summary}`,
      canonical: url,
      ogType: 'article',
      ogImage: OG_IMAGE,
      robots: 'index, follow',
      jsonLd: buildJsonLd({
        page,
        pathname,
        title: `${project.name} | ${SITE_NAME}`,
        description: `${project.title} ${project.summary}`,
        url,
        project,
      }),
    };
  }

  const base = PAGE_META[page] || PAGE_META['/404'];
  const pathname = PAGE_META[page] ? page : '/404';
  const isNotFound = pathname === '/404';
  const url = isNotFound ? `${SITE_URL}/` : canonicalUrl(pathname);

  return {
    title: base.title,
    description: base.description,
    canonical: isNotFound ? '' : url,
    ogType: 'website',
    ogImage: OG_IMAGE,
    robots: base.robots || 'index, follow',
    jsonLd: isNotFound
      ? null
      : buildJsonLd({
          page: pathname,
          pathname,
          title: base.title,
          description: base.description,
          url,
          project: null,
        }),
  };
}

function buildJsonLd({ page, title, description, url, project }) {
  const organization = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/icon-512.png`,
      width: 512,
      height: 512,
    },
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    publisher: { '@id': `${SITE_URL}/#organization` },
  };

  const webPage = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
  };

  const graph = [organization, website, webPage];

  if (page !== '/') {
    const crumbs = [{ '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` }];
    if (project) {
      crumbs.push({ '@type': 'ListItem', position: 2, name: 'Work', item: canonicalUrl('/work') });
      crumbs.push({ '@type': 'ListItem', position: 3, name: project.name, item: url });
    } else {
      const label = title.split(' | ')[0];
      crumbs.push({ '@type': 'ListItem', position: 2, name: label, item: url });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function generateSitemap(lastmod = new Date().toISOString().slice(0, 10)) {
  const urls = allIndexablePaths().map(pathname => {
    const loc = canonicalUrl(pathname);
    const priority = pathname === '/' ? '1.0' : pathname.startsWith('/work/') ? '0.6' : '0.8';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function generateRobotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}
