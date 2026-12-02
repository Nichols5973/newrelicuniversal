/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-image-toggle. Base: tabs.
 * Source: https://newrelic.com/
 * Selector: .p28-image-comparison
 * Model (item tabs-image-toggle-item): title (text option label), image (reference, imageAlt collapsed).
 * One row per option: [label] [image]. Toggle buttons and stacked images are paired by document order.
 */
export default function parse(element, { document }) {
  const buttons = Array.from(element.querySelectorAll('button.js-comparison-button'));
  const imageWrap = element.querySelector('.aspect-video') || element;
  const images = Array.from(imageWrap.querySelectorAll('picture img, img'))
    .filter((img, i, arr) => arr.indexOf(img) === i && !(img.getAttribute('src') || '').startsWith('data:'));

  const count = Math.max(buttons.length, images.length);
  const cells = [];

  for (let i = 0; i < count; i += 1) {
    const btn = buttons[i];
    const img = images[i];
    const label = btn ? btn.textContent.replace(/\s+/g, ' ').trim() : '';

    const labelFrag = document.createDocumentFragment();
    if (label) {
      labelFrag.appendChild(document.createComment(' field:title '));
      labelFrag.appendChild(document.createTextNode(label));
    }

    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    cells.push([labelFrag, imageFrag]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-image-toggle', cells });
  element.replaceWith(block);
}
