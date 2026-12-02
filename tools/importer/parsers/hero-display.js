/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-display. Base: hero.
 * Source: https://newrelic.com/
 * Selector: #main-content > article > .r01-layout.section--bg-image
 * Model (standalone hero-display): image (reference background, imageAlt collapsed), text (richtext).
 * Row 1: background image. Row 2: display lines (all-caps paragraphs), sub copy, CTA.
 *
 * The source spreads the display lines over two columns interleaved with the sub copy and
 * CTA; the block expects all display lines first, so content is regrouped by role.
 */
export default function parse(element, { document }) {
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  // Row 1: background image (direct child of the section wrapper)
  // Live page: inline style="background-image: url(...)"; cached/cleaned HTML: a direct <img>.
  let bg = element.querySelector(':scope > img');
  if (!bg) {
    const style = element.getAttribute('style') || '';
    const m = style.match(/background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (m) {
      bg = document.createElement('img');
      bg.setAttribute('src', m[1]);
      bg.setAttribute('alt', '');
    }
  }
  const imageFrag = document.createDocumentFragment();
  if (bg) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(bg);
  }

  // Row 2: text
  const displayLines = [];
  const subCopy = [];
  Array.from(element.querySelectorAll('.p02-text__description p')).forEach((p) => {
    if (!clean(p.textContent)) return;
    if (p.querySelector('.text-hero-xl')) {
      const np = document.createElement('p');
      np.textContent = clean(p.textContent);
      displayLines.push(np);
    } else {
      // keep line breaks between the sub-copy spans
      const np = document.createElement('p');
      Array.from(p.childNodes).forEach((n) => {
        if (n.nodeType === 1 && n.tagName === 'BR') np.appendChild(document.createElement('br'));
        else if (clean(n.textContent)) np.appendChild(document.createTextNode(clean(n.textContent)));
      });
      subCopy.push(np);
    }
  });

  const ctas = Array.from(element.querySelectorAll('.p02-text__cta-wrapper a[href]')).map((a) => {
    const label = a.querySelector('.button-container span') || a;
    const link = document.createElement('a');
    link.setAttribute('href', a.getAttribute('href'));
    link.textContent = clean(label.textContent);
    const p = document.createElement('p');
    p.appendChild(link);
    return p;
  });

  const textFrag = document.createDocumentFragment();
  const parts = [...displayLines, ...subCopy, ...ctas];
  if (parts.length) {
    textFrag.appendChild(document.createComment(' field:text '));
    parts.forEach((n) => textFrag.appendChild(n));
  }

  const cells = [[imageFrag], [textFrag]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-display', cells });
  element.replaceWith(block);
}
