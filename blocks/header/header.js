// Breakpoint at which the full desktop header (pills + megamenus) is shown.
const isDesktop = window.matchMedia('(width >= 1200px)');

// Lists with more items than this (and no descriptions) flow into two sub-columns.
const SPLIT_LIST_THRESHOLD = 8;

let panelCount = 0;

/**
 * On AEM author (Universal Editor), pages live at /content/<site>/.../<page>.html and the
 * fragment is a page in the same folder
 * (e.g. /content/newrelic/language-masters/en/nav.plain.html).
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
 * Fetches the nav fragment. On AEM author, the page in the current folder
 * (or a parent folder) first; then the metadata-independent dual fetch:
 * /content (local preview / aem up), then the site root (DA/EDS production).
 * @returns {Promise<{doc: Document, base: string}|null>}
 */
async function fetchNav() {
  let resp = null;
  // eslint-disable-next-line no-restricted-syntax
  for (const url of authorFragmentUrls('nav')) {
    // eslint-disable-next-line no-await-in-loop
    resp = await fetch(url);
    if (resp.ok) break;
  }
  if (!resp?.ok) resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const html = await resp.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return { doc, base: resp.url || window.location.href };
}

/**
 * Rewrites relative image paths so they resolve against the fragment URL
 * (images/x.svg next to nav.plain.html), not against the current page.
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

/** Text of a node excluding a given child element (used for "link + description"). */
function textWithout(node, exclude) {
  return [...node.childNodes]
    .filter((n) => n !== exclude)
    .map((n) => n.textContent)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Wraps a CTA label so it can run the slide-up hover animation. */
function decorateCta(link, variant) {
  const label = link.textContent.trim();
  link.className = `nav-cta nav-cta-${variant}`;
  link.textContent = '';
  const clip = el('span', 'nav-cta-clip');
  const text = el('span', 'nav-cta-text');
  text.textContent = label;
  clip.append(text);
  link.append(clip);
  return link;
}

/**
 * Converts an authored <ul> of links (optionally followed by a description) or
 * plain text items into a div-based list (role=list).
 * @param {HTMLUListElement} ul
 * @returns {HTMLElement}
 */
function buildList(ul) {
  const items = [...ul.children].filter((li) => li.tagName === 'LI');
  const list = el('div', 'nav-mm-list', { role: 'list' });
  let hasDesc = false;
  items.forEach((li) => {
    const row = el('div', 'nav-mm-entry', { role: 'listitem' });
    const a = li.querySelector('a');
    if (a) {
      const desc = textWithout(li, a);
      const link = el('a', 'nav-mm-link', { href: a.getAttribute('href') });
      const title = el('span', 'nav-mm-link-title');
      title.textContent = a.textContent.trim();
      link.append(title);
      if (desc) {
        hasDesc = true;
        const d = el('span', 'nav-mm-link-desc');
        d.textContent = desc;
        link.append(' ', d);
      }
      row.append(link);
    } else {
      row.classList.add('nav-mm-entry-text');
      row.textContent = li.textContent.trim();
    }
    list.append(row);
  });
  if (!hasDesc && items.length > SPLIT_LIST_THRESHOLD) list.classList.add('is-split');
  if (hasDesc) list.classList.add('has-desc');
  return list;
}

/**
 * Builds the feature card that opens every megamenu: heading, eyebrow
 * (a <code> paragraph), copy, CTA and artwork. Artwork authored before the
 * heading becomes the card background; artwork authored inside the copy stays
 * an inline image laid out as a cover layer.
 * @param {Element[]} nodes
 */
function buildFeature(nodes) {
  const card = el('div', 'nav-mm-feature');
  const body = el('div', 'nav-mm-feature-body');
  let seenHeading = false;
  const afterEyebrow = [];
  let leadBeforeEyebrow = null;
  let eyebrowSeen = false;
  nodes.forEach((node) => {
    const img = node.querySelector && node.querySelector('img');
    const link = node.querySelector && node.querySelector('a');
    if (node.tagName === 'H2') {
      seenHeading = true;
      node.className = 'nav-mm-feature-heading';
      card.append(node);
    } else if (img && !node.textContent.trim()) {
      if (!seenHeading) {
        card.style.backgroundImage = `url("${img.getAttribute('src')}")`;
        card.classList.add('has-bg');
      } else {
        const art = el('div', 'nav-mm-feature-art');
        art.append(img);
        card.append(art);
      }
    } else if (link && node.textContent.trim() === link.textContent.trim()) {
      const ctaWrap = el('div', 'nav-mm-feature-action');
      ctaWrap.append(decorateCta(link, 'primary'));
      card.append(ctaWrap);
    } else if (node.querySelector && node.querySelector('code')) {
      eyebrowSeen = true;
      const eyebrow = el('p', 'nav-mm-eyebrow');
      eyebrow.textContent = node.textContent.trim();
      body.append(eyebrow);
    } else if (node.tagName === 'P') {
      const p = el('p', 'nav-mm-feature-text');
      p.textContent = node.textContent.trim();
      if (!eyebrowSeen) leadBeforeEyebrow = p;
      else afterEyebrow.push(p);
      body.append(p);
    }
  });
  if (leadBeforeEyebrow) leadBeforeEyebrow.classList.add('is-lead');
  if (afterEyebrow.length === 1) afterEyebrow[0].classList.add('is-lead');
  else afterEyebrow.forEach((p) => p.classList.add('is-row'));
  if (!card.classList.contains('has-bg')) card.classList.add('has-art');
  const action = card.querySelector('.nav-mm-feature-action');
  if (action) card.insertBefore(body, action);
  else card.append(body);
  return card;
}

/** Splits nodes into groups that each start with a heading of the given tag. */
function groupBy(nodes, tag) {
  const groups = [];
  nodes.forEach((node) => {
    if (node.tagName === tag) groups.push({ heading: node, nodes: [] });
    else if (groups.length) groups[groups.length - 1].nodes.push(node);
  });
  return groups;
}

/** Activates one category pane in a tabbed megamenu. */
function activatePane(menu, index) {
  menu.querySelectorAll('.nav-mm-cat').forEach((btn, i) => {
    btn.setAttribute('aria-selected', i === index ? 'true' : 'false');
    btn.tabIndex = i === index ? 0 : -1;
  });
  menu.querySelectorAll('.nav-mm-pane').forEach((pane, i) => {
    pane.hidden = i !== index;
  });
}

/**
 * Tabbed layout: one h3 (sidebar title) followed by h4 + list groups. The
 * sidebar lists the h4s; hovering/clicking one swaps the pane on the right.
 */
function buildTabbed(inner, headingNode, rest) {
  inner.classList.add('nav-mm-tabbed');
  const cats = el('div', 'nav-mm-cats');
  const head = el('div', 'nav-mm-colhead');
  head.append(headingNode);
  cats.append(head);
  const catList = el('ul', 'nav-mm-cat-list', { role: 'tablist', 'aria-orientation': 'vertical' });
  const panes = el('div', 'nav-mm-panes');
  groupBy(rest, 'H4').forEach((group, i) => {
    const id = `${inner.id}-pane-${i}`;
    const li = el('li');
    const btn = el('button', 'nav-mm-cat', {
      type: 'button', role: 'tab', 'aria-controls': id, id: `${id}-tab`,
    });
    const label = el('span');
    label.textContent = group.heading.textContent.trim();
    btn.append(label);
    li.append(btn);
    catList.append(li);
    const pane = el('div', 'nav-mm-pane', { id, role: 'tabpanel', 'aria-labelledby': `${id}-tab` });
    const paneHead = el('div', 'nav-mm-colhead');
    paneHead.append(group.heading);
    pane.append(paneHead);
    group.nodes.forEach((n) => { if (n.tagName === 'UL') pane.append(buildList(n)); });
    panes.append(pane);
    const activate = () => activatePane(inner, i);
    btn.addEventListener('mouseenter', activate);
    btn.addEventListener('focus', activate);
    btn.addEventListener('click', activate);
  });
  cats.append(catList);
  inner.append(cats, panes);
  activatePane(inner, 0);
}

/**
 * Column layout: each h3 starts a column; a column may contain an h4
 * sub-heading, a list and a CTA paragraph.
 */
function buildColumns(inner, rest) {
  inner.classList.add('nav-mm-columns');
  const groups = groupBy(rest, 'H3');
  inner.style.setProperty('--nav-mm-cols', groups.length);
  groups.forEach((group) => {
    const col = el('div', 'nav-mm-column');
    const head = el('div', 'nav-mm-colhead');
    head.append(group.heading);
    col.append(head);
    const body = el('div', 'nav-mm-colbody');
    group.nodes.forEach((n) => {
      const link = n.querySelector && n.querySelector('a');
      if (n.tagName === 'UL') body.append(buildList(n));
      else if (n.tagName === 'H4') {
        n.className = 'nav-mm-subheading';
        body.append(n);
      } else if (link) {
        const wrap = el('div', 'nav-mm-column-action');
        wrap.append(decorateCta(link, 'outline'));
        col.classList.add('has-action');
        body.append(wrap);
      }
    });
    col.append(body);
    inner.append(col);
  });
}

/**
 * Builds one megamenu from an authored section:
 * label paragraph, feature card content (until the first h3), then groups.
 */
function buildMegamenu(section) {
  const nodes = [...section.children];
  const labelNode = nodes.shift();
  const label = labelNode.textContent.trim();
  panelCount += 1;
  const id = `nav-megamenu-${panelCount}`;

  const item = el('li', 'nav-item');
  const trigger = el('button', 'nav-trigger', {
    type: 'button', 'aria-expanded': 'false', 'aria-controls': id, 'aria-haspopup': 'true',
  });
  const triggerLabel = el('span', 'nav-trigger-label');
  triggerLabel.textContent = label;
  trigger.append(triggerLabel);
  const menu = el('div', 'nav-megamenu', { id, 'aria-label': label });
  const inner = el('div', 'nav-mm-inner', { id: `${id}-inner` });

  const firstH3 = nodes.findIndex((n) => n.tagName === 'H3');
  const featureNodes = firstH3 === -1 ? nodes : nodes.slice(0, firstH3);
  const rest = firstH3 === -1 ? [] : nodes.slice(firstH3);
  inner.append(buildFeature(featureNodes));

  const h3s = rest.filter((n) => n.tagName === 'H3');
  const h4s = rest.filter((n) => n.tagName === 'H4');
  if (h3s.length === 1 && h4s.length >= 2) buildTabbed(inner, rest.shift(), rest);
  else buildColumns(inner, rest);

  menu.append(inner);
  item.append(trigger, menu);
  return item;
}

function closeAllMenus(header, except = null) {
  header.querySelectorAll('.nav-trigger[aria-expanded="true"]').forEach((t) => {
    if (t !== except) t.setAttribute('aria-expanded', 'false');
  });
}

function closeSearch(bar) {
  const toggle = bar.querySelector('.nav-search-toggle');
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', 'false');
  bar.classList.remove('is-search-open');
}

function openSearch(bar) {
  const toggle = bar.querySelector('.nav-search-toggle');
  closeAllMenus(bar);
  toggle.setAttribute('aria-expanded', 'true');
  bar.classList.add('is-search-open');
  const input = bar.querySelector('.nav-search input');
  if (input) input.focus();
}

/**
 * Builds the search form (controls live in JS, copy + icons in the fragment):
 * <p><a href="/search"><img search></a> Placeholder</p>
 * <p><img submit> <img close></p>
 */
function buildSearch(searchP, iconsP) {
  const link = searchP.querySelector('a');
  const icon = searchP.querySelector('img');
  const placeholder = textWithout(searchP, link) || (icon && icon.alt) || '';
  const toggle = el('button', 'nav-search-toggle', {
    type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav-search', 'aria-label': (icon && icon.alt) || 'Search',
  });
  if (icon) {
    icon.alt = '';
    toggle.append(icon);
  }
  const form = el('form', 'nav-search', {
    id: 'nav-search', role: 'search', method: 'get', action: link ? link.getAttribute('href') : '/search',
  });
  const formLabel = el('label', 'nav-sr-only', { for: 'nav-search-input' });
  formLabel.textContent = (icon && toggle.getAttribute('aria-label')) || 'Search';
  const input = el('input', '', {
    type: 'search', id: 'nav-search-input', name: 'q', placeholder, autocomplete: 'on',
  });
  const [submitImg, closeImg] = iconsP ? [...iconsP.querySelectorAll('img')] : [];
  const submit = el('button', 'nav-search-submit', { type: 'submit', 'aria-label': (submitImg && submitImg.alt) || 'Submit' });
  const cancel = el('button', 'nav-search-cancel', { type: 'button', 'aria-label': (closeImg && closeImg.alt) || 'Close' });
  if (submitImg) { submitImg.alt = ''; submit.append(submitImg); }
  if (closeImg) { closeImg.alt = ''; cancel.append(closeImg); }
  form.append(formLabel, input, submit, cancel);
  return { toggle, form, cancel };
}

/** Builds the right-hand tools pill: search toggle, icon link, CTAs. */
function buildTools(section) {
  const tools = el('div', 'nav-tools');
  const paras = [...section.children];
  const searchP = paras.find((p) => p.querySelector('a[href*="search"]'));
  const iconsP = paras.find((p) => p !== searchP && !p.querySelector('a') && p.querySelector('img'));
  let search = null;
  if (searchP) {
    search = buildSearch(searchP, iconsP);
    tools.append(search.toggle);
  }
  paras.filter((p) => p !== searchP && p !== iconsP).forEach((p) => {
    const link = p.querySelector('a');
    if (!link) return;
    if (p.querySelector('strong')) tools.append(decorateCta(link, 'primary'));
    else if (p.querySelector('em')) tools.append(decorateCta(link, 'secondary'));
    else {
      const img = link.querySelector('img');
      const label = link.textContent.trim();
      link.className = 'nav-icon-link';
      link.textContent = '';
      if (img) link.append(img);
      const text = el('span', 'nav-sr-only');
      text.textContent = label;
      link.append(text);
      link.setAttribute('aria-label', label);
      tools.append(link);
    }
  });
  return { tools, search };
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const nav = await fetchNav();
  block.textContent = '';
  if (!nav) return;
  const { doc, base } = nav;
  resolveImages(doc.body, base);
  const sections = [...doc.body.children].filter((s) => s.tagName === 'DIV');
  if (sections.length < 2) return;
  const brandSection = sections[0];
  const toolsSection = sections[sections.length - 1];
  const menuSections = sections.slice(1, -1);

  const bar = el('div', 'header-bar');
  const scrim = el('div', 'header-scrim', { 'aria-hidden': 'true' });

  // left pill: brand + megamenu triggers (+ search form when expanded)
  const primary = el('nav', 'nav-primary', { 'aria-label': 'Main' });
  const menuList = el('ul', 'nav-menu');
  // The logo may be authored as a linked image or (as AEM stores it) as an image on its
  // own; an image without a link links to the home page.
  let brandLink = brandSection.querySelector('a');
  const brandImg = brandSection.querySelector('img');
  if (!brandLink && brandImg) {
    brandLink = el('a', '', { href: '/', 'aria-label': brandImg.alt || 'Home' });
  }
  if (brandLink && brandImg && !brandLink.contains(brandImg)) {
    brandLink.append(brandImg.closest('picture') || brandImg);
  }
  if (brandLink) {
    const brandItem = el('li', 'nav-brand');
    brandLink.className = 'nav-brand-link';
    const logo = brandLink.querySelector('img');
    if (logo) logo.loading = 'eager';
    brandItem.append(brandLink);
    menuList.append(brandItem);
  }
  menuSections.forEach((section) => menuList.append(buildMegamenu(section)));
  primary.append(menuList);

  const { tools, search } = buildTools(toolsSection);
  if (search) primary.append(search.form);

  const hamburger = el('div', 'nav-hamburger');
  const hamburgerBtn = el('button', '', { type: 'button', 'aria-controls': 'nav-primary-menu', 'aria-label': 'Open navigation' });
  hamburgerBtn.innerHTML = '<span class="nav-hamburger-icon"></span>';
  hamburger.append(hamburgerBtn);
  menuList.id = 'nav-primary-menu';

  bar.append(primary, tools, hamburger);
  block.append(bar, scrim);

  // megamenu triggers: click toggles; another trigger switches panels
  bar.querySelectorAll('.nav-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') === 'true';
      closeAllMenus(bar, trigger);
      closeSearch(bar);
      trigger.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (!open) {
        const inner = trigger.nextElementSibling.querySelector('.nav-mm-tabbed');
        if (inner) activatePane(inner, 0);
      }
    });
  });

  if (search) {
    search.toggle.addEventListener('click', () => {
      if (search.toggle.getAttribute('aria-expanded') === 'true') closeSearch(bar);
      else openSearch(bar);
    });
    search.cancel.addEventListener('click', () => {
      closeSearch(bar);
      search.toggle.focus();
    });
  }

  hamburgerBtn.addEventListener('click', () => {
    const expanded = bar.getAttribute('aria-expanded') === 'true';
    bar.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    hamburgerBtn.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  });

  // click outside a panel (including the scrim) closes it
  document.addEventListener('click', (e) => {
    if (!bar.contains(e.target)) {
      closeAllMenus(bar);
      if (search && !search.form.contains(e.target)) closeSearch(bar);
      return;
    }
    if (!e.target.closest('.nav-item')) closeAllMenus(bar);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openTrigger = bar.querySelector('.nav-trigger[aria-expanded="true"]');
    closeAllMenus(bar);
    if (openTrigger) openTrigger.focus();
    if (bar.classList.contains('is-search-open')) {
      closeSearch(bar);
      search.toggle.focus();
    }
  });

  // crossing the desktop breakpoint resets every open state
  isDesktop.addEventListener('change', () => {
    closeAllMenus(bar);
    closeSearch(bar);
    bar.setAttribute('aria-expanded', 'false');
    hamburgerBtn.setAttribute('aria-label', 'Open navigation');
  });
}
