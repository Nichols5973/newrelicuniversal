import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const PX_PER_SECOND = 2454 / 60;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '100' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function stripInstrumentation(root) {
  [root, ...root.querySelectorAll('*')].forEach((el) => {
    [...el.attributes]
      .filter(({ name }) => name.startsWith('data-aue-') || name.startsWith('data-richtext-'))
      .forEach(({ name }) => el.removeAttribute(name));
  });
}

/**
 * Cards Ticker: one row per item.
 * Cell 1: small icon (optional). Cell 2: short text.
 * Renders a single-line auto-scrolling marquee.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-ticker-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-ticker-item';
    moveInstrumentation(row, li);
    [...row.children].forEach((cell, i) => {
      cell.className = i === 0 ? 'cards-ticker-icon' : 'cards-ticker-text';
      if (i === 0 && !cell.querySelector('picture, img, .icon')) cell.classList.add('empty');
      li.append(cell);
    });
    ul.append(li);
  });

  optimizeImages(ul);

  const track = document.createElement('div');
  track.className = 'cards-ticker-track';
  track.append(ul);

  if (ul.children.length > 1) {
    const clone = ul.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    stripInstrumentation(clone);
    clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    track.append(clone);
    block.classList.add('is-scrolling');

    // keep the source speed (2454px per 60s) whatever the set width is
    const setDuration = () => {
      const { width } = ul.getBoundingClientRect();
      if (width) block.style.setProperty('--cards-ticker-duration', `${(width / PX_PER_SECOND).toFixed(2)}s`);
    };
    if (window.ResizeObserver) new ResizeObserver(setDuration).observe(ul);
  }

  block.textContent = '';
  block.append(track);
}
