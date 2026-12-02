import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let resourceId = 0;

const CELL_CLASSES = [
  'cards-resource-card-image',
  'cards-resource-card-type',
  'cards-resource-card-body',
  'cards-resource-card-tag',
];

/**
 * Cards Resource: one row per resource.
 * Cell 1: 16:9 image. Cell 2: type badge (e.g. Report, Ebook).
 * Cell 3: title linking to the detail page (+ optional description).
 * Cell 4: category tag (e.g. Analytics).
 * Rows with only two cells (image, text) are also supported.
 * @param {Element} block
 */
export default function decorate(block) {
  resourceId += 1;
  const ul = document.createElement('ul');
  ul.className = 'cards-resource-list';
  ul.id = `cards-resource-${resourceId}`;

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-resource-card';
    moveInstrumentation(row, li);
    const cells = [...row.children];
    cells.forEach((cell, i) => {
      let cls = CELL_CLASSES[i] || 'cards-resource-card-body';
      if (cells.length === 2 && i === 1) cls = 'cards-resource-card-body';
      cell.className = cls;
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) cell.classList.add('empty');
      li.append(cell);
    });

    // the type badge overlays the image
    const image = li.querySelector('.cards-resource-card-image');
    const type = li.querySelector('.cards-resource-card-type');
    if (image && type && !type.classList.contains('empty')) image.append(type);

    // case-study cards: metric title, description, trailing "View Case Study" text link
    const body = li.querySelector('.cards-resource-card-body');
    const paras = body ? [...body.querySelectorAll('p')] : [];
    const last = paras[paras.length - 1];
    const ctaLink = last?.querySelector('a[href]');
    if (paras.length > 1 && ctaLink && last.textContent.trim() === ctaLink.textContent.trim()) {
      li.classList.add('cards-resource-case');
      last.classList.add('cards-resource-card-cta');
      last.classList.remove('button-container');
      ctaLink.classList.remove('button', 'primary', 'secondary');
      ctaLink.classList.add('cards-resource-card-cta-link');
    }

    // make the whole card clickable via the first body link
    const link = li.querySelector('.cards-resource-card-body a[href]');
    if (link) {
      li.classList.add('has-link');
      link.classList.add('cards-resource-card-link');
      link.classList.remove('button');
      link.closest('.button-container')?.classList.remove('button-container');
    }

    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  const cards = ul.querySelectorAll('.cards-resource-card');
  if (cards.length && ul.querySelectorAll('.cards-resource-case').length === cards.length) {
    block.classList.add('cards-resource-case-study');
  }

  block.textContent = '';
  block.append(ul);

  const nav = document.createElement('div');
  nav.className = 'cards-resource-nav';
  nav.innerHTML = `
    <button type="button" class="cards-resource-prev" aria-controls="${ul.id}" aria-label="Previous resources"></button>
    <button type="button" class="cards-resource-next" aria-controls="${ul.id}" aria-label="Next resources"></button>`;
  const scrollByCard = (dir) => {
    const card = ul.querySelector('.cards-resource-card');
    const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
    const margin = card ? parseFloat(getComputedStyle(card).marginRight) || 0 : 0;
    const step = card ? card.getBoundingClientRect().width + gap + margin : ul.clientWidth;
    ul.scrollBy({ left: dir * step, behavior: 'smooth' });
  };
  nav.querySelector('.cards-resource-prev').addEventListener('click', () => scrollByCard(-1));
  nav.querySelector('.cards-resource-next').addEventListener('click', () => scrollByCard(1));
  block.append(nav);
}
