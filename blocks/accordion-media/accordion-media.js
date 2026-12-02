import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let accordionId = 0;

const DESKTOP = window.matchMedia('(width >= 900px)');
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
const AUTO_ADVANCE_MS = 8000;
const VIDEO_FILE = /\.(mp4|webm|mov|m4v|ogg)$/i;

// chevron-down-big from the source site; rotated when the item is open
const CHEVRON_SVG = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">'
  + '<path fill-rule="evenodd" clip-rule="evenodd" d="M4.00031 5.17188L12.0003 13.1718L20.0003 5.17188L22.8287 8.00023L12.0003 18.8286L1.17188 8.00023L4.00031 5.17188Z" fill="currentColor"/></svg>';

/**
 * True while the page is being edited in the AEM Universal Editor: the editor puts
 * `adobe-ue-edit` on the document while in edit mode, and loads author pages in a frame.
 * @returns {boolean}
 */
function isEditing() {
  if (document.documentElement.classList.contains('adobe-ue-edit')
    || document.body.classList.contains('adobe-ue-edit')) return true;
  try {
    return window.self !== window.top && /\.adobeaemcloud\.(com|net)$/i.test(window.location.hostname);
  } catch (e) {
    return true;
  }
}

function isVideoUrl(value) {
  return /wistia\.(com|net)\//i.test(value) || VIDEO_FILE.test(value.split('?')[0]);
}

/**
 * Build a background-style (muted, looping, no controls) player for a video URL.
 * The source is held in data-src and only assigned when the item opens.
 * Supports Wistia (embed/iframe/<id>, medias/<id>, ?wvideo=<id>) and direct video files.
 * @param {string} href
 * @returns {HTMLElement|null}
 */
function buildVideo(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
  if (VIDEO_FILE.test(url.pathname)) {
    const video = document.createElement('video');
    video.dataset.src = url.href;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('preload', 'none');
    return video;
  }
  if (/wistia\.(com|net)$/i.test(url.hostname)) {
    const id = url.pathname.match(/\/(?:medias|iframe)\/([a-z0-9]+)/i)?.[1] || url.searchParams.get('wvideo');
    if (!id) return null;
    const iframe = document.createElement('iframe');
    iframe.dataset.src = `https://fast.wistia.net/embed/iframe/${id}?autoPlay=true&muted=true&endVideoBehavior=loop&playbar=false&controlsVisibleOnLoad=false&playButton=false&smallPlayButton=false&volumeControl=false&fullscreenButton=false&settingsControl=false`;
    iframe.title = 'Video';
    iframe.allow = 'autoplay; fullscreen';
    iframe.setAttribute('tabindex', '-1');
    return iframe;
  }
  return null;
}

function optimizeImages(container) {
  container.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/** Start (or stop) the media of one item: assign data-src on open, pause on close. */
function setMediaActive(media, active) {
  const player = media.querySelector('iframe, video');
  if (!player) return;
  if (active) {
    if (player.dataset.src && player.getAttribute('src') !== player.dataset.src) {
      player.setAttribute('src', player.dataset.src);
    }
    if (player.tagName === 'VIDEO') player.play().catch(() => {});
  } else if (player.tagName === 'VIDEO') {
    player.pause();
  }
}

/** Place each item's media in the shared stage (desktop) or inside its own panel (mobile). */
function placeMedia(block) {
  const stage = block.querySelector('.accordion-media-stage');
  block.querySelectorAll('.accordion-media-item').forEach((item) => {
    const media = item.mediaEl;
    if (!media) return;
    if (DESKTOP.matches) stage.append(media);
    else item.querySelector('.accordion-media-panel').prepend(media);
  });
}

function openItem(block, index) {
  block.querySelectorAll('.accordion-media-item').forEach((item, i) => {
    const active = i === index;
    item.classList.toggle('is-active', active);
    item.querySelector('.accordion-media-trigger').setAttribute('aria-expanded', String(active));
    item.querySelector('.accordion-media-panel').hidden = !active;
    if (item.mediaEl) {
      item.mediaEl.classList.toggle('is-active', active);
      setMediaActive(item.mediaEl, active);
    }
  });
  block.dataset.activeIndex = index;
}

function setupAutoAdvance(block, count) {
  if (count < 2 || REDUCED_MOTION.matches) return;
  let timer = null;
  let visible = false;
  let paused = false;
  let stopped = false;

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (stopped || paused || !visible || isEditing()) return;
    timer = setInterval(() => {
      if (isEditing()) {
        stop();
        return;
      }
      const current = Number(block.dataset.activeIndex) || 0;
      openItem(block, (current + 1) % count);
    }, AUTO_ADVANCE_MS);
  };

  block.addEventListener('mouseenter', () => { paused = true; stop(); });
  block.addEventListener('mouseleave', () => { paused = false; start(); });
  block.addEventListener('focusin', () => { paused = true; stop(); });
  block.addEventListener('focusout', (e) => {
    if (block.contains(e.relatedTarget)) return;
    paused = false;
    start();
  });
  // a deliberate choice by the visitor ends the rotation
  block.addEventListener('accordion-media:select', () => { stopped = true; stop(); });

  // the editor toggles edit/preview mode by switching a class on the document
  const modeObserver = new MutationObserver(() => start());
  [document.documentElement, document.body].forEach((el) => {
    modeObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
  });

  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    }, { threshold: 0.25 }).observe(block);
  } else {
    visible = true;
    start();
  }
}

/**
 * Accordion Media: one row per item.
 * Cell 1: item title. Remaining cells, detected by content: image (media), video URL
 * (Wistia or video file; replaces the image), and rich text (description + Learn More link).
 * A picture or a video link authored inside the rich text is also used as the media.
 * Desktop: media of the open item fills a large panel on the left, item list on the right.
 * Mobile: the media shows inside the open item. Exactly one item is open; items auto-advance.
 * @param {Element} block
 */
export default function decorate(block) {
  accordionId += 1;
  const stage = document.createElement('div');
  stage.className = 'accordion-media-stage';
  const list = document.createElement('div');
  list.className = 'accordion-media-list';

  [...block.children].forEach((row, i) => {
    const [titleCell, ...cells] = [...row.children];
    const id = `accordion-media-${accordionId}-${i + 1}`;

    const item = document.createElement('div');
    item.className = 'accordion-media-item';
    moveInstrumentation(row, item);

    const heading = document.createElement('h3');
    heading.className = 'accordion-media-heading';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-media-trigger';
    trigger.id = `${id}-trigger`;
    trigger.setAttribute('aria-controls', id);
    const label = document.createElement('span');
    label.className = 'accordion-media-title';
    label.innerHTML = titleCell?.querySelector('p, h1, h2, h3, h4, h5, h6')?.innerHTML
      || titleCell?.innerHTML || `Item ${i + 1}`;
    const icon = document.createElement('span');
    icon.className = 'accordion-media-icon';
    icon.innerHTML = CHEVRON_SVG;
    trigger.append(label, icon);
    heading.append(trigger);

    const panel = document.createElement('div');
    panel.className = 'accordion-media-panel';
    panel.id = id;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', trigger.id);
    const body = document.createElement('div');
    body.className = 'accordion-media-body';

    const media = document.createElement('div');
    media.className = 'accordion-media-media';
    let videoHref = null;

    cells.forEach((cell) => {
      const text = cell.textContent.trim();
      const pics = [...cell.querySelectorAll('picture')];
      if (pics.length && !text) {
        media.append(...cell.children);
        return;
      }
      if (text && isVideoUrl(text) && !text.includes(' ')) {
        videoHref = cell.querySelector('a[href]')?.href || text;
        return;
      }
      // media authored inside the rich text
      pics.forEach((pic) => {
        const wrap = pic.parentElement?.tagName === 'P' && pic.parentElement.children.length === 1
          ? pic.parentElement : pic;
        media.append(wrap);
      });
      cell.querySelectorAll('a[href]').forEach((a) => {
        if (videoHref || !isVideoUrl(a.href)) return;
        videoHref = a.href;
        const p = a.closest('p');
        if (p && p.textContent.trim() === a.textContent.trim()) p.remove();
        else a.remove();
      });
      body.append(...cell.childNodes);
    });

    const video = videoHref ? buildVideo(videoHref) : null;
    if (video) {
      media.textContent = '';
      media.append(video);
      media.classList.add('is-video');
    }

    panel.append(body);
    item.append(heading, panel);
    if (media.children.length) {
      media.dataset.index = i;
      item.mediaEl = media;
    } else {
      item.classList.add('no-media');
    }
    list.append(item);
  });

  optimizeImages(list);
  list.querySelectorAll('.accordion-media-item').forEach((item) => {
    if (item.mediaEl) optimizeImages(item.mediaEl);
  });

  const items = [...list.children];
  list.addEventListener('click', (e) => {
    const trigger = e.target.closest('.accordion-media-trigger');
    if (!trigger) return;
    const index = items.indexOf(trigger.closest('.accordion-media-item'));
    block.dispatchEvent(new CustomEvent('accordion-media:select'));
    openItem(block, index);
  });

  // Universal Editor: selecting an item (or anything inside it) in the editor opens it
  block.addEventListener('aue:ui-select', (e) => {
    if (!e.detail?.selected) return;
    const item = e.target.closest?.('.accordion-media-item');
    const index = items.indexOf(item);
    if (index < 0) return;
    block.dispatchEvent(new CustomEvent('accordion-media:select'));
    openItem(block, index);
  });

  block.textContent = '';
  block.append(stage, list);
  if (!items.some((item) => item.mediaEl)) block.classList.add('no-media');

  placeMedia(block);
  openItem(block, 0);
  DESKTOP.addEventListener('change', () => placeMedia(block));
  setupAutoAdvance(block, items.length);
}
