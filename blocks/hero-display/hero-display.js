import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * A display line is a short, link-free paragraph written in capitals
 * (e.g. "MORE SHIP", "LESS WRECK"), or a paragraph that is entirely bold.
 */
function isDisplayLine(p) {
  if (p.querySelector('a, picture, img')) return false;
  const text = p.textContent.trim();
  if (!text || text.length > 40) return false;
  const allBold = p.children.length === 1
    && ['STRONG', 'B'].includes(p.firstElementChild.tagName)
    && p.firstElementChild.textContent.trim() === text;
  return allBold || (/[A-Z]/.test(text) && text === text.toUpperCase());
}

/**
 * Hero Display: row 1 background image, row 2 text.
 * Text: one or more display lines (short all-caps paragraphs), sub copy, CTA link.
 * Display lines are grouped and indexed so they can be offset diagonally.
 * @param {Element} block
 */
export default function decorate(block) {
  const rows = [...block.children];
  let mediaRow = rows.find((row) => row.querySelector('picture') && !row.textContent.trim());
  const contentRow = rows.find((row) => row !== mediaRow);
  if (!mediaRow && rows.length > 1) [mediaRow] = rows;

  if (mediaRow) {
    mediaRow.className = 'hero-display-media';
    if (!mediaRow.querySelector('picture, img')) mediaRow.classList.add('empty');
  }

  if (contentRow) {
    contentRow.className = 'hero-display-content';
    const inner = contentRow.firstElementChild || contentRow;
    const lines = document.createElement('div');
    lines.className = 'hero-display-lines';
    const body = document.createElement('div');
    body.className = 'hero-display-body';

    let count = 0;
    let inLines = true;
    [...inner.children].forEach((el) => {
      if (inLines && el.tagName === 'P' && isDisplayLine(el)) {
        count += 1;
        el.classList.add('hero-display-line', `hero-display-line-${count}`);
        if (count % 2 === 0) el.classList.add('hero-display-line-offset');
        lines.append(el);
      } else {
        if (count > 0) inLines = false;
        body.append(el);
      }
    });
    inner.textContent = '';
    if (count) inner.append(lines);
    inner.append(body);
    block.dataset.lines = String(count);
  }

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}
