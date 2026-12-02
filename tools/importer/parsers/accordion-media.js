/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-media. Base: accordion.
 * Source: https://newrelic.com/platform
 * Selector: .js-r22-accordion-carousel
 * Model (item accordion-media-item): title (text), image (reference, imageAlt collapsed),
 * video (text Wistia URL), text (richtext: description + Learn More link).
 * One row per drawer: [title] [image] [video] [description, Learn More].
 *
 * The source renders each drawer's media twice (inside the subpanel for mobile and again in
 * .drawers__panels for desktop). Items are keyed on the subpanels only; the desktop copy is
 * used as a media fallback when a subpanel has none.
 */
export default function parse(element, { document }) {
  const cells = [];
  const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

  const tabs = Array.from(element.querySelectorAll('.js-drawers__tab'));
  const subpanels = Array.from(element.querySelectorAll('.js-drawers__subpanel'));
  const desktopMedia = Array.from(element.querySelectorAll('.drawers__panels .r22-drawers__media'));

  const wistiaId = (root) => {
    if (!root) return null;
    const el = root.querySelector('[class*="wistia_async_"]');
    const m = el && el.className.match(/wistia_async_([a-z0-9]+)/i);
    if (m) return m[1];
    const hashEl = root.querySelector('[data-hash-id]');
    if (hashEl) return hashEl.getAttribute('data-hash-id');
    const iframe = root.querySelector('iframe[src*="wistia"]');
    const im = iframe && iframe.getAttribute('src').match(/\/(?:iframe|medias)\/([a-z0-9]+)/i);
    return im ? im[1] : null;
  };
  const mediaImg = (root) => {
    if (!root) return null;
    const img = Array.from(root.querySelectorAll('img')).find((i) => {
      const src = i.getAttribute('src') || i.getAttribute('data-src') || '';
      return src && !src.startsWith('data:');
    });
    if (!img) return null;
    if (!img.getAttribute('src') || img.getAttribute('src').startsWith('data:')) {
      img.setAttribute('src', img.getAttribute('data-src'));
    }
    return img;
  };

  subpanels.forEach((panel, i) => {
    // Pair tab <-> subpanel by id suffix (tab-N / tabsubpanel-N), else by document order
    const idNum = (panel.id || '').replace(/^tabsubpanel-/, '');
    const tab = tabs.find((t) => t.id === `tab-${idNum}`) || tabs[i];
    const titleEl = tab && (tab.querySelector('.r22-drawers__title') || tab);
    const titleText = titleEl ? clean(titleEl.textContent) : '';

    const media = panel.querySelector('.r22-drawers__media');
    const fallbackMedia = desktopMedia[i];
    let img = mediaImg(media);
    let vid = wistiaId(media);
    if (!img && !vid) {
      img = mediaImg(fallbackMedia);
      vid = wistiaId(fallbackMedia);
    }

    const titleFrag = document.createDocumentFragment();
    if (titleText) {
      titleFrag.appendChild(document.createComment(' field:title '));
      titleFrag.appendChild(document.createTextNode(titleText));
    }

    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const videoFrag = document.createDocumentFragment();
    if (vid) {
      videoFrag.appendChild(document.createComment(' field:video '));
      videoFrag.appendChild(document.createTextNode(`https://fast.wistia.net/embed/iframe/${vid}`));
    }

    const parts = [];
    const desc = panel.querySelector('.r22-drawers__description');
    if (desc) {
      const paras = Array.from(desc.querySelectorAll('p'));
      (paras.length ? paras : [desc]).forEach((p) => {
        const t = clean(p.textContent);
        if (!t) return;
        const np = document.createElement('p');
        np.textContent = t;
        parts.push(np);
      });
    }
    const cta = panel.querySelector('a.r22-drawers-cta[href]') || panel.querySelector('a[href]');
    if (cta && clean(cta.textContent)) {
      // The CTA wraps a decorative arrow icon; rebuild it as a plain text link
      const a = document.createElement('a');
      a.setAttribute('href', cta.getAttribute('href'));
      a.textContent = clean(cta.textContent);
      const p = document.createElement('p');
      p.appendChild(a);
      parts.push(p);
    }
    const textFrag = document.createDocumentFragment();
    if (parts.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      parts.forEach((n) => textFrag.appendChild(n));
    }

    cells.push([titleFrag, imageFrag, videoFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-media', cells });
  element.replaceWith(block);
}
