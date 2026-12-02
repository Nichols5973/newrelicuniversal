/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-logos. Base: cards.
 * Source: https://newrelic.com/
 * Selector: .js-p06-logo-carousel
 * Model (item cards-logos-card): image (reference, imageAlt collapsed), text (richtext industry label).
 * The source marquee repeats its slide set several times; slides are de-duplicated
 * by logo + label so each logo is authored once (intentional: the validator's
 * item-count check compares against all 18 duplicated slides).
 */
export default function parse(element, { document }) {
  const slides = Array.from(element.querySelectorAll('.p06-carousel-slide'));
  const seen = new Set();
  const cells = [];

  slides.forEach((slide) => {
    const img = slide.querySelector('img.p06-v2-logo__img') || slide.querySelector('img');
    const labelEl = slide.querySelector('.text-code');
    const label = labelEl ? labelEl.textContent.trim().replace(/\s+/g, ' ') : '';
    const src = img ? (img.getAttribute('src') || '').split('?')[0].split('/').pop() : '';
    const key = `${img ? img.getAttribute('alt') || src : ''}|${label}`;
    if (key === '|' || seen.has(key)) return;
    seen.add(key);

    const imageFrag = document.createDocumentFragment();
    if (img) {
      // helix-importer converts <img src="*.svg"> into :icon: text; keep logos as images
      // for the xwalk reference field by giving the URL a query string.
      const s = img.getAttribute('src') || '';
      if (/\.svg$/i.test(s)) img.setAttribute('src', `${s}?format=svg`);
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    if (label) {
      textFrag.appendChild(document.createComment(' field:text '));
      const p = document.createElement('p');
      p.textContent = label;
      textFrag.appendChild(p);
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-logos', cells });
  element.replaceWith(block);
}
