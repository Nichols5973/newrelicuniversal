/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tabs-product. Base: tabs.
 * Source: https://newrelic.com/
 * Selector: .r22-tabbed-content
 * Model (item tabs-product-item): title (text), image (reference, imageAlt collapsed),
 * video (text, Wistia URL), text (richtext: title, tag list, description, CTA).
 * One row per tab: [label] [image] [video URL] [panel content].
 *
 * The source renders each tab twice: desktop panels (.js-drawers__panel, one item each)
 * and mobile drawer subpanels that repeat every item. Only the desktop panels are read;
 * they are paired with their tab buttons by id (tab-N <-> tabpanel-N), falling back to
 * document order.
 */
export default function parse(element, { document }) {
  const tabs = Array.from(element.querySelectorAll('button.js-drawers__tab'));
  const panels = Array.from(element.querySelectorAll('.js-drawers__panel'));
  const cells = [];

  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

  panels.forEach((panel, i) => {
    const item = panel.querySelector('.r22-item');
    if (!item) return;

    // Tab label
    const suffix = (panel.id || '').replace(/^tabpanel-/, '');
    const tab = (suffix && tabs.find((t) => t.id === `tab-${suffix}`)) || tabs[i];
    const titleEl = item.querySelector('.r22-item__title .title');
    const label = clean(tab ? tab.textContent : '') || clean(titleEl ? titleEl.textContent : '');

    const labelFrag = document.createDocumentFragment();
    if (label) {
      labelFrag.appendChild(document.createComment(' field:title '));
      labelFrag.appendChild(document.createTextNode(label));
    }

    // Media: Wistia video id from the embed's wistia_async_<id> class (or its id attribute)
    const media = item.querySelector('.r22-item__media');
    let videoId = null;
    if (media) {
      const embed = media.querySelector('.wistia_embed, [class*="wistia_async_"]');
      if (embed) {
        const cls = Array.from(embed.classList).find((c) => c.startsWith('wistia_async_'));
        if (cls) videoId = cls.replace('wistia_async_', '');
        else {
          const m = (embed.id || '').match(/^wistia-([a-z0-9]+)-\d+$/i);
          if (m) videoId = m[1];
        }
      }
    }

    // Image: a real (non data-URI) image in the media area, e.g. a Wistia poster thumbnail
    const imageFrag = document.createDocumentFragment();
    if (media) {
      const img = Array.from(media.querySelectorAll('img'))
        .find((im) => {
          const src = im.getAttribute('src') || '';
          return src && !src.startsWith('data:');
        });
      if (img) {
        const pic = document.createElement('img');
        pic.setAttribute('src', img.getAttribute('src'));
        const alt = img.getAttribute('alt');
        pic.setAttribute('alt', alt && alt !== 'Video Thumbnail' ? alt : `${label} video`);
        imageFrag.appendChild(document.createComment(' field:image '));
        imageFrag.appendChild(pic);
      }
    }

    const videoFrag = document.createDocumentFragment();
    if (videoId) {
      videoFrag.appendChild(document.createComment(' field:video '));
      videoFrag.appendChild(document.createTextNode(`https://fast.wistia.net/embed/iframe/${videoId}`));
    }

    // Panel content: title, tag list, description, CTA
    const textFrag = document.createDocumentFragment();
    const content = item.querySelector('.r22-item__content');
    if (content) {
      const parts = [];
      if (titleEl && clean(titleEl.textContent)) {
        const h = document.createElement('h3');
        h.textContent = clean(titleEl.textContent);
        parts.push(h);
      }
      const pills = Array.from(content.querySelectorAll('.pill'))
        .map((p) => clean(p.textContent)).filter(Boolean);
      if (pills.length) {
        const ul = document.createElement('ul');
        pills.forEach((t) => {
          const li = document.createElement('li');
          li.textContent = t;
          ul.appendChild(li);
        });
        parts.push(ul);
      }
      const body = content.querySelector('.r22-item__body');
      if (body) {
        Array.from(body.querySelectorAll('p')).forEach((p) => {
          const spans = Array.from(p.querySelectorAll(':scope > span'));
          const np = document.createElement('p');
          if (spans.length > 1) {
            // lead phrase in bold, followed by the supporting sentence
            const strong = document.createElement('strong');
            strong.textContent = clean(spans[0].textContent);
            np.appendChild(strong);
            np.appendChild(document.createTextNode(` ${spans.slice(1).map((s) => clean(s.textContent)).join(' ')}`));
          } else {
            np.textContent = clean(p.textContent);
          }
          if (clean(np.textContent)) parts.push(np);
        });
      }
      const cta = content.querySelector('.r22-item__cta a[href]');
      if (cta) {
        const span = cta.querySelector('.button-container span') || cta;
        const a = document.createElement('a');
        a.setAttribute('href', cta.getAttribute('href'));
        a.textContent = clean(span.textContent);
        const p = document.createElement('p');
        p.appendChild(a);
        parts.push(p);
      }
      if (parts.length) {
        textFrag.appendChild(document.createComment(' field:text '));
        parts.forEach((n) => textFrag.appendChild(n));
      }
    }

    cells.push([labelFrag, imageFrag, videoFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-product', cells });
  element.replaceWith(block);
}
