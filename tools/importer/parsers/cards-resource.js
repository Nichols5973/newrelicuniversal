/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-resource. Base: cards.
 * Source: https://newrelic.com/
 * Selector: #main-content > article > .r01-layout .view-content
 * Model (item cards-resource-card): image (reference, imageAlt collapsed), type (text badge),
 * text (richtext: linked title + optional description), tag (text category).
 * One row per card: [image] [type badge] [linked title, description] [category tag].
 */
export default function parse(element, { document }) {
  const cards = Array.from(element.querySelectorAll('.card-tile'));
  const cells = [];
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  cards.forEach((card) => {
    const link = card.querySelector('a[href]');
    const href = link ? link.getAttribute('href') : null;
    const img = card.querySelector('picture img, img');
    const badge = card.querySelector('.card-tile__btn');
    const title = card.querySelector('.card-tile__title');
    const desc = card.querySelector('.card-tile__description');
    const pill = card.querySelector('.pill');

    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const typeFrag = document.createDocumentFragment();
    if (badge && clean(badge.textContent)) {
      typeFrag.appendChild(document.createComment(' field:type '));
      typeFrag.appendChild(document.createTextNode(clean(badge.textContent)));
    }

    const textFrag = document.createDocumentFragment();
    let titleText = title ? clean(title.textContent) : '';
    let descText = desc ? clean(desc.textContent) : '';
    // Platform case-study cards (https://newrelic.com/platform): the title div is empty; the stat
    // headline is the first description paragraph, the rest is the description, and a
    // "View Case Study" CTA follows. Only applies when the title is empty (home cards all have one).
    let extraParas = [];
    let ctaText = '';
    if (!titleText && desc) {
      const paras = Array.from(desc.querySelectorAll('p')).map((p) => clean(p.textContent)).filter(Boolean);
      if (paras.length) {
        [titleText, ...extraParas] = paras;
        descText = '';
      }
      const cta = desc.nextElementSibling;
      if (cta && !cta.classList.contains('pill')) ctaText = clean(cta.textContent);
    }
    if (titleText || descText) {
      textFrag.appendChild(document.createComment(' field:text '));
      if (titleText) {
        const p = document.createElement('p');
        if (href) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          a.textContent = titleText;
          p.appendChild(a);
        } else {
          p.textContent = titleText;
        }
        textFrag.appendChild(p);
      }
      if (descText) {
        const p = document.createElement('p');
        p.textContent = descText;
        textFrag.appendChild(p);
      }
      extraParas.forEach((t) => {
        const p = document.createElement('p');
        p.textContent = t;
        textFrag.appendChild(p);
      });
      if (ctaText) {
        const p = document.createElement('p');
        if (href) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          a.textContent = ctaText;
          p.appendChild(a);
        } else {
          p.textContent = ctaText;
        }
        textFrag.appendChild(p);
      }
    }

    const tagFrag = document.createDocumentFragment();
    if (pill && clean(pill.textContent)) {
      tagFrag.appendChild(document.createComment(' field:tag '));
      tagFrag.appendChild(document.createTextNode(clean(pill.textContent)));
    }

    cells.push([imageFrag, typeFrag, textFrag, tagFrag]);
  });

  // "View all" link lives inside the carousel wrapper but is not a card; the card model has
  // no field for it, so keep it as default content right after the block.
  const viewAll = Array.from(element.querySelectorAll('a[href]')).find((a) => !a.closest('.card-tile'));

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-resource', cells });
  element.replaceWith(block);

  if (viewAll && clean(viewAll.textContent)) {
    const a = document.createElement('a');
    a.setAttribute('href', viewAll.getAttribute('href'));
    a.textContent = clean(viewAll.textContent);
    const p = document.createElement('p');
    p.appendChild(a);
    block.after(p);
  }
}
