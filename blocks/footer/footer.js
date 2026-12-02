/*
 * Footer block. Content-first: every string, link and image comes from
 * footer.plain.html; this file only builds the layout shell and controls.
 *
 * Fragment shape (top-level section divs):
 *   1. link columns: repeated heading + <ul> of links
 *   2. brand row: logo link, <ul> of icon links, CTA link, copyright paragraph
 *   3. legal strip: <ul> of legal links, locale label paragraph, <ul> of locale links
 */

const CHEVRON_SVG = '<svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="m9 12.5 7 7 7-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

let idCount = 0;

/**
 * On AEM author (Universal Editor), pages live at /content/<site>/.../<page>.html and the
 * fragment is a page in the same folder
 * (e.g. /content/newrelic/language-masters/en/footer.plain.html).
 * Returns that URL and the ones in parent folders, nearest first. Empty elsewhere.
 * @param {string} name fragment name
 * @returns {string[]}
 */
function authorFragmentUrls(name) {
  const { pathname } = window.location;
  if (!pathname.startsWith('/content/') || !pathname.endsWith('.html')) return [];
  const folders = pathname.split('/').slice(1, -1);
  const urls = [];
  for (let i = folders.length; i > 1; i -= 1) {
    urls.push(`/${folders.slice(0, i).join('/')}/${name}.plain.html`);
  }
  return urls;
}

/**
 * Fetches the footer fragment. On AEM author, the page in the current folder
 * (or a parent folder) first; then the metadata-independent dual fetch:
 * /content (local preview / aem up), then the site root (DA/EDS production).
 * @returns {Promise<{doc: Document, base: string}|null>}
 */
async function fetchFooter() {
  let resp = null;
  // eslint-disable-next-line no-restricted-syntax
  for (const url of authorFragmentUrls('footer')) {
    // eslint-disable-next-line no-await-in-loop
    resp = await fetch(url);
    if (resp.ok) break;
  }
  if (!resp?.ok) resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return { doc, base: resp.url || window.location.href };
}

/**
 * Rewrites relative image paths so they resolve against the fragment URL.
 * @param {Element} root
 * @param {string} base
 */
function resolveImages(root, base) {
  root.querySelectorAll('img[src]').forEach((img) => {
    const url = new URL(img.getAttribute('src'), base);
    img.src = url.origin === window.location.origin ? url.pathname : url.href;
    img.loading = 'lazy';
  });
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function nextId(prefix) {
  idCount += 1;
  return `${prefix}-${idCount}`;
}

/** Text of a node without surrounding whitespace runs. */
function cleanText(node) {
  return (node?.textContent || '').replace(/\s+/g, ' ').trim();
}

/**
 * Replaces an <img> pointing at an SVG with the inline SVG so the icon can
 * follow the surrounding text colour (currentColor) on hover.
 * Keeps the <img> if the SVG cannot be fetched.
 * @param {HTMLImageElement} img
 */
async function inlineSvgIcon(img) {
  if (!img || !/\.svg($|\?)/i.test(img.getAttribute('src') || '')) return;
  try {
    const resp = await fetch(img.src);
    if (!resp.ok) return;
    const svg = new DOMParser().parseFromString(await resp.text(), 'image/svg+xml').querySelector('svg');
    if (!svg) return;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.classList.add(...img.classList);
    img.replaceWith(document.importNode(svg, true));
  } catch {
    // keep the <img> fallback
  }
}

/**
 * Wraps a CTA label so it can run the slide-up hover animation.
 * @param {HTMLAnchorElement} link
 */
function decorateCta(link) {
  const label = cleanText(link);
  link.className = 'footer-cta';
  link.setAttribute('aria-label', label);
  link.textContent = '';
  const clip = el('span', 'footer-cta-clip');
  const text = el('span', 'footer-cta-text');
  text.textContent = label;
  clip.append(text);
  link.append(clip);
}

/**
 * Builds the link columns: each heading + following list becomes one column.
 * The heading is rendered twice: as a static title (desktop) and as an
 * accordion toggle (small screens).
 * @param {Element} section
 * @returns {HTMLElement}
 */
function buildColumns(section) {
  const columns = el('nav', 'footer-columns', { 'aria-label': 'Footer' });
  [...section.querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6, :scope > p')]
    .forEach((heading) => {
      const list = heading.nextElementSibling;
      if (!list || list.tagName !== 'UL') return;
      const title = cleanText(heading);
      const listId = nextId('footer-column-list');
      const column = el('div', 'footer-column');

      const toggle = el('button', 'footer-column-toggle', { type: 'button', 'aria-expanded': 'false', 'aria-controls': listId });
      const toggleLabel = el('span', 'footer-column-toggle-label');
      toggleLabel.textContent = title;
      const chevron = el('span', 'footer-column-chevron');
      chevron.innerHTML = CHEVRON_SVG;
      toggle.append(toggleLabel, chevron);
      toggle.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
      });

      const heading2 = el('p', 'footer-column-title');
      heading2.textContent = title;

      list.className = 'footer-column-list';
      list.id = listId;
      column.append(toggle, heading2, list);
      columns.append(column);
    });
  return columns;
}

/**
 * Builds the logo / icon links / CTA row and the copyright line.
 * @param {Element} section
 * @returns {HTMLElement[]}
 */
function buildBrand(section) {
  const row = el('div', 'footer-brand-row');
  const brand = el('div', 'footer-brand');
  const actions = el('div', 'footer-actions');
  const out = [row];

  [...section.children].forEach((child) => {
    if (child.tagName === 'UL') {
      child.className = 'footer-social';
      child.querySelectorAll('a').forEach((a) => {
        const img = a.querySelector('img');
        const name = a.getAttribute('title') || img?.alt || cleanText(a);
        a.className = 'footer-social-link';
        a.setAttribute('aria-label', name);
        a.removeAttribute('title');
        const circle = el('span', 'footer-social-circle');
        circle.append(...a.childNodes);
        a.append(circle);
      });
      actions.prepend(child);
      return;
    }
    const link = child.querySelector('a');
    const img = child.querySelector('img');
    if (link && img && !cleanText(link)) {
      link.className = 'footer-logo';
      brand.append(link);
    } else if (!link && img && !cleanText(child)) {
      // An image on its own (how AEM authors the logo) links to the home page.
      const logo = el('a', 'footer-logo', { href: '/', 'aria-label': img.alt || 'Home' });
      logo.append(img.closest('picture') || img);
      brand.append(logo);
    } else if (link) {
      decorateCta(link);
      actions.append(link);
    } else if (cleanText(child)) {
      child.className = 'footer-copyright';
      out.push(child);
    }
  });

  row.append(brand, actions);
  return out;
}

/**
 * Builds the locale dropdown from a label paragraph and a list of links.
 * @param {Element} label paragraph with icon + current locale name
 * @param {HTMLUListElement} list locale links
 * @returns {HTMLElement}
 */
function buildLocale(label, list) {
  const wrap = el('div', 'footer-locale');
  const listId = nextId('footer-locale-list');
  const toggle = el('button', 'footer-locale-toggle', { type: 'button', 'aria-expanded': 'false', 'aria-controls': listId });
  const icon = label.querySelector('img');
  if (icon) {
    icon.className = 'footer-locale-icon';
    icon.alt = '';
    toggle.append(icon);
    inlineSvgIcon(icon);
  }
  toggle.append(document.createTextNode(cleanText(label)));

  list.className = 'footer-locale-list';
  list.id = listId;

  const setOpen = (open) => toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) setOpen(false);
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  wrap.append(toggle, list);
  return wrap;
}

/**
 * Links whose href is only a fragment with no matching target act as
 * consent-manager hooks (e.g. "Your Privacy Choices"): no navigation, open the
 * consent preferences when a consent manager is present on the page.
 * @param {HTMLAnchorElement} link
 */
function decorateHashLink(link) {
  const hash = link.getAttribute('href');
  if (!hash || !hash.startsWith('#') || document.getElementById(hash.slice(1))) return;
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const consent = window.Osano?.cm;
    if (consent && typeof consent.showDrawer === 'function') consent.showDrawer('osano-cm-dom-info-dialog-open');
  });
}

/**
 * Builds the legal strip: legal links + locale selector.
 * @param {Element} section
 * @returns {HTMLElement}
 */
function buildLegal(section) {
  const row = el('div', 'footer-legal-row');
  const lists = [...section.querySelectorAll(':scope > ul')];
  const legalList = lists[0];
  if (legalList) {
    legalList.className = 'footer-legal-links';
    legalList.querySelectorAll('a').forEach((a) => {
      a.className = 'footer-legal-link';
      if (a.querySelector('img')) a.classList.add('has-icon');
      a.querySelectorAll('img').forEach((img) => { img.className = 'footer-legal-icon'; });
      decorateHashLink(a);
    });
    row.append(legalList);
  }
  // The locale label is the icon and the current language name; they may be authored
  // in one paragraph or (as AEM stores them) as an image paragraph plus a text paragraph.
  const paragraphs = [...section.querySelectorAll(':scope > p')];
  if (paragraphs.length && lists[1]) {
    const label = el('p');
    paragraphs.forEach((p) => label.append(...p.childNodes));
    row.append(buildLocale(label, lists[1]));
  }
  return row;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;
  const { doc, base } = fragment;
  resolveImages(doc.body, base);

  const [linksSection, brandSection, legalSection] = [...doc.body.querySelectorAll(':scope > div')];

  const main = el('div', 'footer-section footer-main');
  const mainInner = el('div', 'footer-main-inner');
  if (linksSection) mainInner.append(buildColumns(linksSection));
  if (brandSection) mainInner.append(...buildBrand(brandSection));
  main.append(mainInner);
  block.append(main);

  if (legalSection) {
    const legal = el('div', 'footer-section footer-legal');
    const legalInner = el('div', 'footer-legal-inner');
    legalInner.append(buildLegal(legalSection));
    legal.append(legalInner);
    block.append(legal);
  }
}
