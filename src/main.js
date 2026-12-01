import '@fontsource/onest/latin-400.css';
import '@fontsource/onest/latin-500.css';
import '@fontsource/onest/latin-600.css';
import '@fontsource/onest/latin-700.css';
import '@fontsource/onest/latin-800.css';
import './style.css';
import { smoothTo, motionLimited, animateAction, setScrollLocked } from './motion.js';
import { createProjectReel } from './project-reel.js';
import { projects, resolveRoute, buildBrief } from './content.js';
import { renderHeader, renderFooter, renderPage, workGrid, STUDIO_EMAIL } from './templates.js';
import { getPageMeta } from './seo.js';

const main = document.querySelector('#main');
const header = document.querySelector('#header');
const footer = document.querySelector('#footer');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let disposeScene = null;
let disconnectReveals = null;
let pageVersion = 0;
let briefText = '';
let contactDraft = null;
let disposeReel = null;
let activeTransition = null;
let timeFormat = null;

function renderChrome(page) {
  header.innerHTML = renderHeader(page);
  footer.innerHTML = renderFooter();
}

function setMetaTag(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function updateMeta(page, project) {
  const meta = getPageMeta(page, project);
  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'content', meta.description);
  setMetaTag('meta[name="robots"]', 'content', meta.robots);
  setMetaTag('meta[property="og:type"]', 'content', meta.ogType);
  setMetaTag('meta[property="og:title"]', 'content', meta.title);
  setMetaTag('meta[property="og:description"]', 'content', meta.description);
  setMetaTag('meta[property="og:image"]', 'content', meta.ogImage);
  setMetaTag('meta[name="twitter:title"]', 'content', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'content', meta.description);
  setMetaTag('meta[name="twitter:image"]', 'content', meta.ogImage);

  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (meta.canonical) {
    if (canonical) canonical.setAttribute('href', meta.canonical);
    setMetaTag('meta[property="og:url"]', 'content', meta.canonical);
  } else if (canonical) {
    canonical.remove();
  }

  let jsonLd = document.head.querySelector('#seo-jsonld');
  if (meta.jsonLd) {
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.id = 'seo-jsonld';
      jsonLd.type = 'application/ld+json';
      document.head.appendChild(jsonLd);
    }
    jsonLd.textContent = JSON.stringify(meta.jsonLd);
  } else if (jsonLd) {
    jsonLd.remove();
  }
}

function render({ focus = false } = {}) {
  const version = ++pageVersion;
  disposeReel?.();
  disposeReel = null;
  disposeScene?.();
  disposeScene = null;
  disconnectReveals?.();
  const { page, project } = resolveRoute(location.pathname);
  document.body.classList.toggle('home-page', page === '/');
  document.body.classList.remove('nav-open');
  setScrollLocked(false); main.inert = footer.inert = false;
  renderChrome(page);
  main.innerHTML = renderPage(page, project, location.search);
  updateMeta(page, project);
  if (focus) main.focus({ preventScroll: true });
  header.classList.toggle('scrolled', scrollY > 30);
  setupInteractions();
  setupReveals();
  const reel = main.querySelector('.project-reel');
  if (reel) disposeReel = createProjectReel(reel);
  if (page === '/') {
    import('./scene.js').then(({ createScene }) => {
      if (version !== pageVersion) return;
      disposeScene = createScene(document.querySelector('#scene-mount'), document.querySelector('.journey'), motionPreference.matches);
    }).catch(error => {
      if (version !== pageVersion) return;
      console.warn('Landscape fallback active:', error.message);
      document.querySelector('.journey')?.classList.add('scene-fallback');
      const toggle = document.querySelector('.motion-toggle');
      if (toggle) { toggle.disabled = true; toggle.querySelector('.motion-label').textContent = 'Static view'; }
    });
  }
}

function setupReveals() {
  const elements = [...main.querySelectorAll('.section-top, .section-heading, .service-row, .process-steps > div, .principles > article')];
  if (motionLimited()) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  elements.forEach(element => { element.classList.add('will-reveal'); observer.observe(element); });
  disconnectReveals = () => observer.disconnect();
}

function setupInteractions() {
  const menu = header.querySelector('.menu-toggle');
  const mobile = header.querySelector('#mobile-nav');
  let menuAnimation = null, menuVersion = 0;
  const setMenu = async open => {
    const version = ++menuVersion;
    menuAnimation?.cancel();
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('nav-open', open);
    setScrollLocked(open); main.inert = footer.inert = open;
    if (open) {
      mobile.hidden = false;
      menuAnimation = animateAction(mobile, [{ opacity: 0, transform: 'translateY(-12px)' }, { opacity: 1, transform: 'translateY(0)' }]);
    } else {
      menuAnimation = animateAction(mobile, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 220 });
      await menuAnimation?.finished.catch(() => {});
      if (version === menuVersion) mobile.hidden = true;
    }
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  header.onkeydown = event => {
    if (event.key === 'Escape' && !mobile.hidden) { setMenu(false); menu.focus(); }
    if (event.key === 'Tab' && !mobile.hidden) {
      const controls = [menu, ...mobile.querySelectorAll('a')];
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    }
  };
  footer.querySelector('.back-top').onclick = () => { smoothTo(0); main.focus({ preventScroll: true }); };
  updateLocalTime();

  main.querySelectorAll('[data-filter]').forEach(filter => filter.addEventListener('click', () => {
    main.querySelectorAll('[data-filter]').forEach(item => { item.classList.toggle('active', item === filter); item.setAttribute('aria-pressed', String(item === filter)); });
    const items = filter.dataset.filter === 'All work' ? projects : projects.filter(project => project.category === filter.dataset.filter);
    const grid = main.querySelector('#portfolio-grid');
    grid.innerHTML = workGrid(items);
    animateAction(grid, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }]);
    main.querySelector('.filter-status').textContent = `${items.length} ${items.length === 1 ? 'project' : 'projects'} shown.`;
  }));

  const form = main.querySelector('#brief-form');
  if (form) {
    briefText = '';
    if (contactDraft) {
      for (const key of ['name', 'email', 'company', 'details', 'budget', 'timing']) form.elements.namedItem(key).value = contactDraft[key] || '';
      form.querySelectorAll('[name="services"]').forEach(input => { input.checked ||= contactDraft.services.includes(input.value); });
    }
    const saveDraft = () => {
      const data = new FormData(form);
      contactDraft = { ...Object.fromEntries(data), services: data.getAll('services') };
    };
    form.addEventListener('input', saveDraft);
    form.addEventListener('change', saveDraft);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      try {
        briefText = buildBrief({ ...Object.fromEntries(data), services: data.getAll('services') });
        main.querySelector('#form-error').textContent = '';
        main.querySelector('#brief-preview').textContent = briefText;
        main.querySelector('#email-brief').href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(`Project brief from ${data.get('name')}`)}&body=${encodeURIComponent(briefText)}`;
        form.hidden = true;
        const result = main.querySelector('#brief-result');
        result.hidden = false;
        result.setAttribute('tabindex', '-1');
        result.focus({ preventScroll: true });
        animateAction(result, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }]);
        smoothTo(result, { offset: -120 });
      } catch (error) { main.querySelector('#form-error').textContent = error.message; }
    });
    main.querySelector('#edit-brief').onclick = () => { main.querySelector('#brief-result').hidden = true; form.hidden = false; animateAction(form, [{ opacity: 0 }, { opacity: 1 }]); form.querySelector('input').focus({ preventScroll: true }); smoothTo(form, { offset: -120 }); };
    main.querySelector('#copy-brief').onclick = async () => {
      try { await navigator.clipboard.writeText(briefText); main.querySelector('#brief-feedback').textContent = 'Brief copied.'; }
      catch { main.querySelector('#brief-feedback').textContent = 'Clipboard unavailable. Download the brief or select and copy its text.'; }
    };
    main.querySelector('#download-brief').onclick = () => {
      const url = URL.createObjectURL(new Blob([briefText], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'devstackedmagazine-project-brief.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      main.querySelector('#brief-feedback').textContent = 'Brief download prepared.';
    };
  }
}

function scrollToHash(hash, immediate = false) {
  let id;
  try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  if (target) smoothTo(target, { immediate, offset: -100 });
}

function changePage(update, offset = 0, hash = '') {
  activeTransition?.skipTransition();
  const change = () => { update(); smoothTo(offset, { immediate: true }); if (hash) scrollToHash(hash, true); };
  if (motionLimited() || !document.startViewTransition) {
    change();
    if (!motionLimited()) animateAction(main, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 620 });
    return;
  }
  activeTransition = document.startViewTransition(change);
  const transition = activeTransition;
  transition.finished.catch(() => {}).finally(() => { if (activeTransition === transition) activeTransition = null; });
}

document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search && url.hash) {
    event.preventDefault();
    history.replaceState({ ...history.state, scroll: scrollY }, '', url.pathname + url.search + url.hash);
    scrollToHash(url.hash);
    return;
  }
  if (!link.hasAttribute('data-link')) return;
  event.preventDefault();
  history.replaceState({ ...history.state, scroll: scrollY }, '');
  changePage(() => {
    history.pushState({ scroll: 0 }, '', url.pathname + url.search + url.hash);
    render({ focus: true });
  }, 0, url.hash);
});

history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => changePage(() => render({ focus: true }), history.state?.scroll || 0));
window.addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 30), { passive: true });
motionPreference.addEventListener('change', () => {
  const offset = scrollY;
  render();
  requestAnimationFrame(() => smoothTo(offset, { immediate: true }));
});
window.addEventListener('studio-motion-change', () => { if (motionLimited()) activeTransition?.skipTransition(); });
render();
if (location.hash) requestAnimationFrame(() => scrollToHash(location.hash, true));

// The studio's local time in the footer; Kosova follows Central European Time.
function updateLocalTime() {
  const element = footer.querySelector('[data-local-time]');
  if (!element) return;
  timeFormat ??= new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Belgrade', timeZoneName: 'short' });
  element.textContent = timeFormat.format(new Date());
}
setInterval(updateLocalTime, 30000);
