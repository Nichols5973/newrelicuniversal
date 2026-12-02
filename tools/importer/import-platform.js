/* eslint-disable */
/* global WebImporter */

import videoPosterParser from './parsers/video-poster.js';
import accordionMediaParser from './parsers/accordion-media.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsResourceParser from './parsers/cards-resource.js';
import heroDisplayParser from './parsers/hero-display.js';
import cardsTickerParser from './parsers/cards-ticker.js';
import cleanupTransformer from './transformers/newrelic-cleanup.js';
import sectionsTransformer from './transformers/newrelic-sections.js';

const PAGE_TEMPLATE = {
  "name": "platform",
  "urls": [
    "https://newrelic.com/platform"
  ],
  "representativeUrl": "https://newrelic.com/platform",
  "description": "New Relic platform overview page",
  "blocks": [
    {
      "name": "video-poster",
      "instances": [
        ".p04-video"
      ]
    },
    {
      "name": "accordion-media",
      "instances": [
        ".js-r22-accordion-carousel"
      ]
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > article > div.section-wrapper .row--columns-6"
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
  "urlPattern": "/platform",
  "sections": [
    {
      "id": "s1",
      "name": "Hero intro with platform video",
      "selector": [
        "#main-content > article > div.view--hero_with_cta",
        "#main-content > article > div:nth-child(1)"
      ],
      "style": null,
      "blocks": [
        "video-poster"
      ],
      "defaultContent": [
        ".view--hero_with_cta .p02-text__eyebrow",
        ".view--hero_with_cta .p02-text__description",
        ".view--hero_with_cta .p02-text__cta-wrapper"
      ]
    },
    {
      "id": "s2",
      "name": "Grounded intelligence",
      "selector": [
        "#main-content > article > div.view--section_header:nth-child(4)"
      ],
      "style": "dark",
      "blocks": [
        "accordion-media"
      ],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__description"
      ]
    },
    {
      "id": "s3",
      "name": "One unified data layer",
      "selector": [
        "#main-content > article > div.view--section_header:nth-child(6)"
      ],
      "style": "dark",
      "blocks": [
        "accordion-media"
      ],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__description"
      ]
    },
    {
      "id": "s4",
      "name": "Complete observability",
      "selector": [
        "#main-content > article > div.section-wrapper.bg-nr-black",
        "#main-content > article > div:nth-child(8)"
      ],
      "style": "dark",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__description"
      ]
    },
    {
      "id": "s5",
      "name": "Enterprise customers case studies",
      "selector": [
        "#main-content > article > div.r01-layout:has(#built-for-teams-that-ship-at-scale)",
        "#main-content > article > div:nth-child(9)"
      ],
      "style": null,
      "blocks": [
        "cards-resource"
      ],
      "defaultContent": [
        ".p02-text__eyebrow",
        ".p02-text__headline"
      ]
    },
    {
      "id": "s6",
      "name": "Free signup CTA",
      "selector": [
        "#main-content > article > div.r01-layout.section--bg-image",
        "#main-content > article > div:nth-child(11)"
      ],
      "style": null,
      "blocks": [
        "hero-display"
      ],
      "defaultContent": []
    },
    {
      "id": "s7",
      "name": "Capabilities ticker",
      "selector": [
        "#main-content > article > div.r01-layout:has(.p29-text-carousel)",
        "#main-content > article > div:nth-child(12)"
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
  'video-poster': videoPosterParser,
  'accordion-media': accordionMediaParser,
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
