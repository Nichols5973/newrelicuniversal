import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Cards Logos: one row per logo.
 * Cell 1: logo image. Cell 2: industry label.
 * Renders an auto-scrolling marquee; the list is cloned once (aria-hidden)
 * so the CSS animation can loop seamlessly.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-logos-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-logos-item';
    moveInstrumentation(row, li);
    [...row.children].forEach((cell, i) => {
      cell.className = i === 0 ? 'cards-logos-logo' : 'cards-logos-label';
      li.append(cell);
    });
    ul.append(li);
  });

  optimizeImages(ul);

  const track = document.createElement('div');
  track.className = 'cards-logos-track';
  track.append(ul);

  if (ul.children.length > 1) {
    const clone = ul.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('[data-aue-resource], [data-aue-prop], [data-aue-type]').forEach((el) => {
      [...el.attributes]
        .filter(({ name }) => name.startsWith('data-aue-') || name.startsWith('data-richtext-'))
        .forEach(({ name }) => el.removeAttribute(name));
    });
    clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    track.append(clone);
    block.classList.add('is-scrolling');
  }

  block.textContent = '';
  block.append(track);
}
