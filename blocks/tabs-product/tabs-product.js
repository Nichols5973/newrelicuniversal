import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let tabsId = 0;

const DESKTOP = window.matchMedia('(width >= 900px)');

// round arrow (sand disc, midnight arrow) as used by the source carousel; points left
const ARROW_SVG = '<svg width="64" height="64" viewBox="0 0 72 72" fill="none" aria-hidden="true" focusable="false">'
  + '<path d="M72 36C72 16.1178 55.8822 0 36 0C16.1177 0 0 16.1178 0 36C0 55.8823 16.1177 72 36 72C55.8822 72 72 55.8823 72 36Z" fill="#E5E4D8"/>'
  + '<path d="M25 35.625L33.5 41.625V36.625H45V34.625H33.5V29.625L25 35.625Z" fill="#080F11"/></svg>';

// chevron used by the tab strip scroll buttons; points right
const CHEVRON_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">'
  + '<path fill-rule="evenodd" clip-rule="evenodd" d="M9.79552 6.21967L15.0455 11.4697C15.3384 11.7626 15.3384 12.2374 15.0455 12.5303L9.79552 17.7803L8.73486 16.7197L13.4545 12L8.73486 7.28033L9.79552 6.21967Z" fill="currentColor"/></svg>';

/**
 * Resolve a video URL into an embeddable element.
 * Supports Wistia (medias/<id>, embed/iframe/<id>, wvideo=<id>) and direct video files.
 */
function buildVideo(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
  if (/\.(mp4|webm|mov|m4v|ogg)$/i.test(url.pathname)) {
    const video = document.createElement('video');
    video.src = url.href;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.setAttribute('preload', 'none');
    return video;
  }
  if (/wistia\.(com|net)$/i.test(url.hostname)) {
    const match = url.pathname.match(/\/(?:medias|iframe)\/([a-z0-9]+)/i);
    const id = match?.[1] || url.searchParams.get('wvideo');
    if (!id) return null;
    const iframe = document.createElement('iframe');
    iframe.src = `https://fast.wistia.net/embed/iframe/${id}?autoPlay=false&muted=true`;
    iframe.title = 'Video';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; fullscreen';
    iframe.setAttribute('allowfullscreen', '');
    return iframe;
  }
  return null;
}

function createButton(className, label, svg) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.innerHTML = svg;
  return button;
}

function updateTabScroll(nav, tablist) {
  const max = tablist.scrollWidth - tablist.clientWidth;
  nav.classList.toggle('can-prev', tablist.scrollLeft > 1);
  nav.classList.toggle('can-next', tablist.scrollLeft < max - 1);
}

function selectTab(block, index) {
  const tablist = block.querySelector('.tabs-product-list');
  block.querySelectorAll('.tabs-product-tab').forEach((btn, i) => {
    const active = i === index;
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
    // keep the selected tab inside the visible part of the tab strip
    if (active && tablist.scrollWidth > tablist.clientWidth) {
      const start = btn.offsetLeft - tablist.offsetLeft;
      const end = start + btn.offsetWidth;
      if (start < tablist.scrollLeft || end > tablist.scrollLeft + tablist.clientWidth) {
        tablist.scrollTo({ left: start, behavior: 'smooth' });
      }
    }
  });
  block.querySelectorAll('.tabs-product-panel').forEach((panel, i) => {
    panel.classList.toggle('is-active', i === index);
  });
  block.dataset.activeIndex = index;
}

/**
 * Tabs Product: one row per tab.
 * Cell 1: tab label. Cell 2: image. Cell 3: video URL (Wistia or video file, optional;
 * replaces the image when present). Cell 4: title, tag list, description, CTA.
 * Rows with two cells (label, content) are also supported.
 * Desktop: tab strip + one panel at a time with prev/next arrows.
 * Mobile: all panels in a horizontal scroll-snap carousel with prev/next arrows below.
 * @param {Element} block
 */
export default function decorate(block) {
  tabsId += 1;
  const nav = document.createElement('div');
  nav.className = 'tabs-product-nav';
  const tablist = document.createElement('div');
  tablist.className = 'tabs-product-list';
  tablist.setAttribute('role', 'tablist');

  const stage = document.createElement('div');
  stage.className = 'tabs-product-stage';
  const panels = document.createElement('div');
  panels.className = 'tabs-product-panels';

  [...block.children].forEach((row, i) => {
    const cells = [...row.children];
    const [labelCell, ...rest] = cells;
    const id = `tabs-product-${tabsId}-${i + 1}`;

    const panel = document.createElement('div');
    panel.className = 'tabs-product-panel';
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `${id}-tab`);
    moveInstrumentation(row, panel);

    const media = document.createElement('div');
    media.className = 'tabs-product-media';
    const info = document.createElement('div');
    info.className = 'tabs-product-info';

    let videoCell = null;
    let contentCells = rest;
    if (rest.length >= 3) {
      [, videoCell] = rest;
      contentCells = [rest[0], ...rest.slice(2)];
    }

    contentCells.forEach((cell) => {
      const pics = [...cell.querySelectorAll('picture')];
      const onlyMedia = pics.length && !cell.textContent.trim();
      if (onlyMedia) {
        media.append(...cell.children);
      } else {
        // a picture authored inside the rich text moves to the media column
        pics.forEach((pic) => {
          const wrap = pic.parentElement?.tagName === 'P' && pic.parentElement.children.length === 1
            ? pic.parentElement : pic;
          media.append(wrap);
        });
        info.append(...cell.children);
      }
    });

    const videoHref = videoCell?.querySelector('a[href]')?.href || videoCell?.textContent.trim();
    const video = videoHref ? buildVideo(videoHref) : null;
    if (video) {
      media.textContent = '';
      media.append(video);
      media.classList.add('is-video');
    }

    // tag lists: a bulleted list in the info card is rendered as tags
    info.querySelectorAll('ul').forEach((list) => list.classList.add('tabs-product-tags'));

    if (media.children.length) panel.append(media);
    else panel.classList.add('no-media');
    panel.append(info);
    panels.append(panel);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-product-tab';
    button.id = `${id}-tab`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.innerHTML = labelCell?.querySelector('p')?.innerHTML || labelCell?.innerHTML || `Tab ${i + 1}`;
    tablist.append(button);
  });

  const count = panels.children.length;
  const step = (dir) => {
    if (DESKTOP.matches) {
      const current = Number(block.dataset.activeIndex) || 0;
      selectTab(block, (current + dir + count) % count);
      return;
    }
    const first = panels.firstElementChild;
    const gap = parseFloat(getComputedStyle(panels).columnGap) || 0;
    const width = first ? first.offsetWidth + gap : panels.clientWidth;
    const max = panels.scrollWidth - panels.clientWidth;
    let left = panels.scrollLeft + dir * width;
    if (left > max + 1) left = 0;
    else if (left < -1) left = max;
    panels.scrollTo({ left, behavior: 'smooth' });
  };

  // panel arrows (beside the panel on desktop, below the carousel on mobile)
  const arrows = document.createElement('div');
  arrows.className = 'tabs-product-arrows';
  const prev = createButton('tabs-product-arrow tabs-product-arrow-prev', 'Previous', ARROW_SVG);
  const next = createButton('tabs-product-arrow tabs-product-arrow-next', 'Next', ARROW_SVG);
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  arrows.append(prev, next);

  // tab strip scroll buttons (only shown while the tab strip overflows)
  const scrollPrev = createButton('tabs-product-scroll tabs-product-scroll-prev', 'Scroll tabs back', CHEVRON_SVG);
  const scrollNext = createButton('tabs-product-scroll tabs-product-scroll-next', 'Scroll tabs forward', CHEVRON_SVG);
  scrollPrev.tabIndex = -1;
  scrollNext.tabIndex = -1;
  const scrollTabs = (dir) => tablist.scrollBy({ left: dir * tablist.clientWidth * 0.5, behavior: 'smooth' });
  scrollPrev.addEventListener('click', () => scrollTabs(-1));
  scrollNext.addEventListener('click', () => scrollTabs(1));

  tablist.addEventListener('click', (e) => {
    const tab = e.target.closest('.tabs-product-tab');
    if (!tab) return;
    selectTab(block, [...tablist.children].indexOf(tab));
  });

  tablist.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const buttons = [...tablist.children];
    const current = buttons.indexOf(document.activeElement);
    if (current < 0) return;
    const nextIndex = (current + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    selectTab(block, nextIndex);
    buttons[nextIndex].focus();
  });

  tablist.addEventListener('scroll', () => updateTabScroll(nav, tablist), { passive: true });

  panels.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  nav.append(scrollPrev, tablist, scrollNext);
  stage.append(panels, arrows);
  block.textContent = '';
  block.append(nav, stage);
  selectTab(block, 0);

  if (window.ResizeObserver) {
    new ResizeObserver(() => updateTabScroll(nav, tablist)).observe(tablist);
  } else {
    updateTabScroll(nav, tablist);
  }
}
