/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon. Base: cards.
 * Source: https://newrelic.com/
 * Selector: #main-content > article > .bg-nr-midnight .row.row--columns-3
 * Model (item cards-icon-card): image (reference icon, imageAlt collapsed), text (richtext).
 * One row per tile: [icon] [bold title + description].
 */
export default function parse(element, { document }) {
  const tiles = Array.from(element.querySelectorAll('.p10-icon'));
  const cells = [];
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  tiles.forEach((tile) => {
    const img = tile.querySelector('.p10-icon__icon img');
    const headline = tile.querySelector('.p10-icon__headline');
    const desc = tile.querySelector('.p10-icon__description');

    const imageFrag = document.createDocumentFragment();
    if (img) {
      // helix-importer converts <img src="*.svg"> into :icon: text; keep it an image
      // for the xwalk reference field by giving the URL a query string.
      const s = img.getAttribute('src') || '';
      if (/\.svg$/i.test(s)) img.setAttribute('src', `${s}?format=svg`);
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    const parts = [];
    if (headline && clean(headline.textContent)) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = clean(headline.textContent);
      p.appendChild(strong);
      parts.push(p);
    }
    if (desc) {
      const paras = Array.from(desc.querySelectorAll('p'));
      (paras.length ? paras : [desc]).forEach((p) => {
        const t = clean(p.textContent);
        if (!t) return;
        const np = document.createElement('p');
        np.textContent = t;
        parts.push(np);
      });
      Array.from(desc.querySelectorAll('a[href]')).forEach((a) => {
        const p = document.createElement('p');
        p.appendChild(a);
        parts.push(p);
      });
    }
    if (parts.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}
