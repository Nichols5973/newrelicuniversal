/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-ticker. Base: cards.
 * Source: https://newrelic.com/
 * Selector: .p29-text-carousel
 * Model (item cards-ticker-card): image (reference icon, imageAlt collapsed), text (richtext).
 * One row per statement: [tiny icon] [short text].
 * The source marquee repeats its slide set several times; slides are de-duplicated by text
 * so each statement is authored once (intentional: the validator's item-count check compares
 * against all duplicated slides).
 */
export default function parse(element, { document }) {
  const slides = Array.from(element.querySelectorAll('.p29-carousel-slide'));
  const seen = new Set();
  const cells = [];
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  slides.forEach((slide) => {
    const img = slide.querySelector('.p10-icon__icon img') || slide.querySelector('img');
    const headline = slide.querySelector('.p10-icon__headline');
    const text = headline ? clean(headline.textContent) : '';
    const key = text || (img ? img.getAttribute('src') : '');
    if (!key || seen.has(key)) return;
    seen.add(key);

    const imageFrag = document.createDocumentFragment();
    if (img) {
      // helix-importer converts <img src="*.svg"> into :icon: text; keep it an image
      // for the xwalk reference field by giving the URL a query string.
      const s = img.getAttribute('src') || '';
      if (/\.svg$/i.test(s)) img.setAttribute('src', `${s}?format=svg`);
      const alt = img.getAttribute('alt');
      if (alt) img.setAttribute('alt', alt.trim());
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    if (text) {
      textFrag.appendChild(document.createComment(' field:text '));
      const p = document.createElement('p');
      p.textContent = text;
      textFrag.appendChild(p);
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-ticker', cells });
  element.replaceWith(block);
}
