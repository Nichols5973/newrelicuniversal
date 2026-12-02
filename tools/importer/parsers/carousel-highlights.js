/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-highlights. Base: carousel.
 * Source: https://newrelic.com/
 * Selector: .paragraph--type--p09-carousel
 * Model (item carousel-highlights-slide): image (reference, imageAlt collapsed), text (richtext).
 * One row per slide: [thumbnail image] [title heading + description].
 */
export default function parse(element, { document }) {
  const slides = Array.from(element.querySelectorAll('.p09-carousel-slide-multi'));
  const cells = [];

  slides.forEach((slide) => {
    const img = slide.querySelector('.p09-highlight--banner > div:first-child img');
    const title = slide.querySelector('.p09-carousel-headline');
    const body = slide.querySelector('.p09-carousel-body-text');

    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    const hasText = (title && title.textContent.trim()) || (body && body.textContent.trim());
    if (hasText) {
      textFrag.appendChild(document.createComment(' field:text '));
      if (title && title.textContent.trim()) {
        const h = document.createElement('h3');
        h.textContent = title.textContent.trim();
        textFrag.appendChild(h);
      }
      if (body) {
        const paras = Array.from(body.querySelectorAll('p'));
        if (paras.length) {
          paras.forEach((p) => {
            const t = p.textContent.trim();
            if (!t) return;
            const np = document.createElement('p');
            np.textContent = t;
            textFrag.appendChild(np);
          });
        } else if (body.textContent.trim()) {
          const np = document.createElement('p');
          np.textContent = body.textContent.trim();
          textFrag.appendChild(np);
        }
      }
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-highlights', cells });
  element.replaceWith(block);
}
