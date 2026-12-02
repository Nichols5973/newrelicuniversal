/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon. Base: cards.
 * Source: https://newrelic.com/
 * Selector: #main-content > article > .bg-nr-midnight .row.row--columns-3
 * Model (item cards-icon-card): image (reference icon, imageAlt collapsed), text (richtext).
 * One row per tile: [icon] [bold title + description].
 * Also handles https://newrelic.com/platform (.p33-navigation-links tiles: [icon] [bold title + link list]).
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

  // Platform page (https://newrelic.com/platform): navigation-link tiles
  // (#main-content > article > div.section-wrapper .row--columns-6). Each tile has a header
  // (title + icon) and a list of links. Same model: [icon] [bold title + link list].
  // Only used when the home .p10-icon tiles are absent, so home output is unchanged.
  if (!tiles.length) {
    Array.from(element.querySelectorAll('.p33-navigation-links')).forEach((tile) => {
      const img = tile.querySelector('.p33-navigation-links__icon img');
      const title = tile.querySelector('.p33-navigation-links__title');
      const links = Array.from(tile.querySelectorAll('.p33-navigation-links__list a[href]'));

      const imageFrag = document.createDocumentFragment();
      if (img) {
        const s = img.getAttribute('src') || '';
        if (/\.svg$/i.test(s)) img.setAttribute('src', `${s}?format=svg`);
        imageFrag.appendChild(document.createComment(' field:image '));
        imageFrag.appendChild(img);
      }

      const textFrag = document.createDocumentFragment();
      const parts = [];
      if (title && clean(title.textContent)) {
        const p = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = clean(title.textContent);
        p.appendChild(strong);
        parts.push(p);
      }
      const ul = document.createElement('ul');
      links.forEach((a) => {
        const t = clean(a.textContent);
        if (!t) return;
        const li = document.createElement('li');
        const na = document.createElement('a');
        na.setAttribute('href', a.getAttribute('href'));
        na.textContent = t;
        li.appendChild(na);
        ul.appendChild(li);
      });
      if (ul.children.length) parts.push(ul);
      if (parts.length) {
        textFrag.appendChild(document.createComment(' field:text '));
        parts.forEach((n) => textFrag.appendChild(n));
      }

      cells.push([imageFrag, textFrag]);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}
