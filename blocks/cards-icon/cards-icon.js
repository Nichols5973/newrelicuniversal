import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Cards Icon: one row per feature tile.
 * Cell 1: small icon (optional). Cell 2: title + description (+ optional CTA).
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-icon-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-card';
    moveInstrumentation(row, li);
    [...row.children].forEach((cell, i) => {
      cell.className = i === 0 ? 'cards-icon-card-icon' : 'cards-icon-card-body';
      if (i === 0 && !cell.querySelector('picture, img, .icon')) cell.classList.add('empty');
      li.append(cell);
    });
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  block.textContent = '';
  block.append(ul);

  // Links look (e.g. /platform): a card whose text cell holds a link list
  // gets a title + icon header over a divided list; on mobile it collapses.
  const linkCards = [...ul.children].filter((li) => li.querySelector('.cards-icon-card-body ul'));
  if (!linkCards.length) return;
  block.classList.add('cards-icon-links');
  const mobile = window.matchMedia('(width < 900px)');
  const idBase = `cards-icon-${Math.random().toString(36).slice(2, 8)}`;

  linkCards.forEach((li, i) => {
    li.classList.add('cards-icon-card-links');
    const body = li.querySelector('.cards-icon-card-body');
    const list = body.querySelector('ul');
    const title = [...body.querySelectorAll('p')].find((p) => !list.contains(p));
    list.classList.add('cards-icon-card-links-list');
    if (!title) return;
    title.classList.add('cards-icon-card-title');
    list.id = list.id || `${idBase}-${i}`;
    title.setAttribute('role', 'button');
    title.setAttribute('tabindex', '0');
    title.setAttribute('aria-controls', list.id);
    const open = i === 0;
    li.classList.toggle('is-open', open);
    title.setAttribute('aria-expanded', String(open));
  });

  const toggle = (title) => {
    if (!mobile.matches) return;
    const li = title.closest('.cards-icon-card-links');
    const open = !li.classList.contains('is-open');
    li.classList.toggle('is-open', open);
    title.setAttribute('aria-expanded', String(open));
  };

  block.addEventListener('click', (e) => {
    const title = e.target.closest('.cards-icon-card-title');
    if (title && block.contains(title)) toggle(title);
  });
  block.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const title = e.target.closest('.cards-icon-card-title');
    if (!title || !block.contains(title)) return;
    e.preventDefault();
    toggle(title);
  });
}
