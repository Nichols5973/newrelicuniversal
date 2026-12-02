/* eslint-disable */
/* global WebImporter */

/**
 * New Relic cleanup transformer.
 * Removes non-authorable chrome (promo bar, header, footer, Osano cookie banner,
 * decorative section dividers, empty wrappers) and tracking attributes.
 * All selectors taken from migration-work/cleaned.html.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'preprocess' || hookName === 'beforeTransform') {
    // The Osano consent script keeps a reference to its window and re-inserts it into the live
    // page whenever it is removed, including after the importer re-creates the body and just
    // before the result is serialized. Empty the original window (preprocess, before the body is
    // re-created) and any copy (beforeTransform) so only an empty container can come back.
    element.querySelectorAll('.osano-cm-window, .osano-modal-overlay').forEach((el) => {
      el.replaceChildren();
    });
  }

  if (hookName === 'beforeTransform') {

    // Overlays / widgets that could interfere with block matching
    WebImporter.DOMUtils.remove(element, [
      '.osano-cm-window',
      '.osano-modal-overlay',
      'wistia-tag-manager',
      'a.skip-link',
      'body > iframe',
      // Decorative background image of the image-comparison section (styled in CSS)
      '.section--bg-graph-paper-dark-full > img',
    ]);

    // The importer turns computed CSS backgrounds into inline styles and then into images.
    // The graph-paper pattern is decorative (recreated in CSS), so drop it.
    element.querySelectorAll('.section--bg-graph-paper-dark-full').forEach((el) => {
      el.style.removeProperty('background-image');
    });

    const doc = element.ownerDocument || element;

    // Rotating headline: keep one deterministic word (the first real one) instead of
    // concatenating every rotating word plus the layout phantom.
    element.querySelectorAll('.p02-text__rotating-words-container').forEach((container) => {
      container.querySelectorAll('.p02-text__rotating-word-phantom').forEach((el) => el.remove());
      const words = [...container.querySelectorAll('.p02-text__rotating-word')];
      if (words.length) container.replaceWith(doc.createTextNode(words[0].textContent.trim()));
    });

    // The home banner headline is the page title: author it as h1.
    element.querySelectorAll('.view--home_page_banner h2.p02-text__headline').forEach((h2) => {
      const h1 = doc.createElement('h1');
      h1.innerHTML = h2.innerHTML;
      h2.replaceWith(h1);
    });

    // A description paragraph made only of large display text is a heading: hero-large text
    // is the page title (h1, once per page), sub-large text a section heading (h2).
    // Line breaks are kept; a green-highlighted line becomes <em> so it stays authorable.
    const headingLevel = (p) => {
      const parts = [...p.childNodes].filter((n) => n.nodeType === 1 || n.textContent.trim());
      if (!parts.length) return null;
      if (parts.every((n) => n.nodeName === 'BR' || (n.nodeName === 'SPAN' && n.classList.contains('text-sub-large')))) return 'h2';
      if (parts.every((n) => n.nodeName === 'BR' || (n.nodeName === 'SPAN' && n.classList.contains('text-hero-large')))) return 'h1';
      return null;
    };
    element.querySelectorAll('.p02-text__description p').forEach((p) => {
      if (p.closest('h1, h2, h3')) return;
      let level = headingLevel(p);
      if (!level) return;
      if (level === 'h1' && element.querySelector('h1')) level = 'h2';
      const heading = doc.createElement(level);
      [...p.childNodes].forEach((n) => {
        if (n.nodeName === 'BR') {
          heading.append(doc.createElement('br'));
        } else if (n.nodeName === 'SPAN') {
          const text = doc.createTextNode(n.textContent.trim());
          if (n.classList.contains('text-nr-green')) {
            const em = doc.createElement('em');
            em.append(text);
            heading.append(em);
          } else {
            heading.append(text);
          }
        }
      });
      p.replaceWith(heading);
    });
  }

  if (hookName === 'afterTransform') {
    // Keep only the page article. The Osano consent banner is re-rendered by its own script
    // after the early cleanup, and tracking pixels / hidden links sit outside the article.
    const article = element.querySelector('#main-content > article');
    if (article) {
      element.replaceChildren(...article.childNodes);
    }

    // Consent banner remnants and tracking pixels, wherever they end up
    WebImporter.DOMUtils.remove(element, [
      '[class*="osano-"]',
      'img[src*="googleadservices"]',
      'img[src*="doubleclick"]',
      'img[src*="facebook.com/tr"]',
    ]);

    // Site chrome
    WebImporter.DOMUtils.remove(element, [
      '.page__hat',
      '#block-erno-nr-alerts-block',
      '.page__header',
      'header',
      '.page__footer',
      'footer',
      'nav',
      // Decorative pixel-strip dividers (removed after sections so nth-child
      // section fallbacks still resolve in beforeTransform)
      '.section-divider',
      // Empty leading wrapper under #main-content
      '#main-content > div.section',
      // Non-authorable technical elements
      'script',
      'style',
      'noscript',
      'iframe',
      'link',
      'source',
    ]);

    // Tracking / framework attributes
    element.querySelectorAll('[data-once]').forEach((el) => el.removeAttribute('data-once'));
    element.querySelectorAll('[onclick]').forEach((el) => el.removeAttribute('onclick'));
  }
}
