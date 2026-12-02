/* eslint-disable */
/* global WebImporter */

import carouselHighlightsParser from './parsers/carousel-highlights.js';
import cardsLogosParser from './parsers/cards-logos.js';
import tabsProductParser from './parsers/tabs-product.js';
import tabsImageToggleParser from './parsers/tabs-image-toggle.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsResourceParser from './parsers/cards-resource.js';
import heroDisplayParser from './parsers/hero-display.js';
import cardsTickerParser from './parsers/cards-ticker.js';
import cleanupTransformer from './transformers/newrelic-cleanup.js';
import sectionsTransformer from './transformers/newrelic-sections.js';

const PAGE_TEMPLATE = {
  "name": "home",
  "urls": [
    "https://newrelic.com/"
  ],
  "representativeUrl": "https://newrelic.com/",
  "description": "New Relic homepage: hero with highlights carousel, customer logos, product tabs, platform comparison, AI value features, resources and signup CTA",
  "blocks": [
    {
      "name": "carousel-highlights",
      "instances": [
        ".paragraph--type--p09-carousel"
      ]
    },
    {
      "name": "cards-logos",
      "instances": [
        ".js-p06-logo-carousel"
      ]
    },
    {
      "name": "tabs-product",
      "instances": [
        ".r22-tabbed-content"
      ]
    },
    {
      "name": "tabs-image-toggle",
      "instances": [
        ".p28-image-comparison"
      ]
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > article > .bg-nr-midnight .row.row--columns-3"
      ]
    },
    {
      "name": "cards-resource",
      "instances": [
        "#main-content > article > .r01-layout .view-content"
      ]
    },
    {
      "name": "hero-display",
      "instances": [
        "#main-content > article > .r01-layout.section--bg-image"
      ]
    },
    {
      "name": "cards-ticker",
      "instances": [
        ".p29-text-carousel"
      ]
    }
  ],
  "urlPattern": "/",
  "sections": [
    {
      "id": "s1",
      "name": "Hero with highlights carousel",
      "selector": [
        "#main-content > article > .view--home_page_banner",
        "#main-content > article > div:nth-child(1)"
      ],
      "style": "split",
      "blocks": [
        "carousel-highlights"
      ],
      "defaultContent": [
        ".view--home_page_banner .p02-text__headline",
        ".view--home_page_banner .p02-text__description",
        ".view--home_page_banner .p02-text__cta-wrapper"
      ]
    },
    {
      "id": "s2",
      "name": "Customer logos",
      "selector": [
        "#main-content > article > div.r01-layout:has(.p06-v2-logo-pool)",
        "#main-content > article > div:nth-child(2)"
      ],
      "style": "dark, split",
      "blocks": [
        "cards-logos"
      ],
      "defaultContent": [
        ".p06-v2-logo-pool__caption .caption-title",
        ".p06-v2-logo-pool__caption .p06-caption-cta"
      ]
    },
    {
      "id": "s3",
      "name": "Observability toolkit intro",
      "selector": [
        "#main-content > article > div.r01-layout.bg-nr-black.view--section_header",
        "#main-content > article > div:nth-child(4)"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__description",
        ".p02-text__cta-wrapper"
      ]
    },
    {
      "id": "s4",
      "name": "Product tabs",
      "selector": [
        "#main-content > article > .r22-tabbed-content",
        "#main-content > article > div:nth-child(5)"
      ],
      "style": "dark",
      "blocks": [
        "tabs-product"
      ],
      "defaultContent": []
    },
    {
      "id": "s5",
      "name": "IDC MarketScape banner",
      "selector": [
        "#main-content > article > div.r01-layout.bg-nr-sky",
        "#main-content > article > div:nth-child(8)"
      ],
      "style": "sky-blue",
      "blocks": [],
      "defaultContent": [
        ".p02-text__description",
        ".p02-text__cta-wrapper"
      ]
    },
    {
      "id": "s6",
      "name": "New Relic vs other platforms intro",
      "selector": [
        "#main-content > article > div.section-wrapper",
        "#main-content > article > div:nth-child(10)"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__description",
        ".p02-text__cta-wrapper",
        ".p30-fig-header"
      ]
    },
    {
      "id": "s7",
      "name": "Image comparison toggle",
      "selector": [
        "#main-content > article > div.section--bg-graph-paper-dark-full",
        "#main-content > article > div:nth-child(11)"
      ],
      "style": null,
      "blocks": [
        "tabs-image-toggle"
      ],
      "defaultContent": []
    },
    {
      "id": "s8",
      "name": "AI value features",
      "selector": [
        "#main-content > article > div.r01-layout.bg-nr-midnight:has(.p10-icon)",
        "#main-content > article > div:nth-child(12)"
      ],
      "style": "dark",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": []
    },
    {
      "id": "s9",
      "name": "Observability resources",
      "selector": [
        "#main-content > article > div.r01-layout:has(.view-content)",
        "#main-content > article > div:nth-child(13)"
      ],
      "style": null,
      "blocks": [
        "cards-resource"
      ],
      "defaultContent": [
        ".p02-text__eyebrow"
      ]
    },
    {
      "id": "s10",
      "name": "Free signup CTA",
      "selector": [
        "#main-content > article > div.r01-layout.section--bg-image",
        "#main-content > article > div:nth-child(14)"
      ],
      "style": null,
      "blocks": [
        "hero-display"
      ],
      "defaultContent": []
    },
    {
      "id": "s11",
      "name": "Capabilities ticker",
      "selector": [
        "#main-content > article > div.r01-layout:has(.p29-text-carousel)",
        "#main-content > article > div:nth-child(15)"
      ],
      "style": null,
      "blocks": [
        "cards-ticker"
      ],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'carousel-highlights': carouselHighlightsParser,
  'cards-logos': cardsLogosParser,
  'tabs-product': tabsProductParser,
  'tabs-image-toggle': tabsImageToggleParser,
  'cards-icon': cardsIconParser,
  'cards-resource': cardsResourceParser,
  'hero-display': heroDisplayParser,
  'cards-ticker': cardsTickerParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    executeTransformers('preprocess', payload.document.body, payload, earlyTransformers);
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
