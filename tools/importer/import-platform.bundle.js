/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-platform.js
  var import_platform_exports = {};
  __export(import_platform_exports, {
    default: () => import_platform_default
  });

  // tools/importer/parsers/video-poster.js
  function parse(element, { document: document2 }) {
    var _a;
    const cells = [];
    let img = element.querySelector("img.p04-video__thumbnail");
    if (!img) {
      const thumbUrl = (_a = element.querySelector('meta[itemprop="thumbnailUrl"]')) == null ? void 0 : _a.getAttribute("content");
      if (thumbUrl) {
        img = document2.createElement("img");
        img.setAttribute("src", thumbUrl);
        img.setAttribute("alt", "Video thumbnail");
      }
    }
    const idFrom = (s) => {
      if (!s) return null;
      const m = s.match(/data-hash-id=["']?([a-z0-9]{6,})/i) || s.match(/wistia_async_([a-z0-9]{6,})/i) || s.match(/wistia\.(?:net|com)\/(?:embed\/iframe|medias|embed\/medias)\/([a-z0-9]{6,})/i) || s.match(/[?&]wvideo=([a-z0-9]{6,})/i);
      return m ? m[1] : null;
    };
    let id = null;
    const carriers = [
      ...element.querySelectorAll("[data-video-iframe]")
    ].map((el) => el.getAttribute("data-video-iframe"));
    carriers.push(...[...element.querySelectorAll("[data-hash-id]")].map((el) => `data-hash-id="${el.getAttribute("data-hash-id")}"`));
    carriers.push(...[...element.querySelectorAll('[class*="wistia_async_"]')].map((el) => el.className));
    carriers.push(...[...element.querySelectorAll("meta[content], link[href]")].map((el) => el.getAttribute("content") || el.getAttribute("href")));
    carriers.push(...[...element.querySelectorAll("iframe[src]")].map((el) => el.getAttribute("src")));
    for (const c of carriers) {
      id = idFrom(c);
      if (id) break;
    }
    const imageFrag = document2.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(img);
    }
    cells.push([imageFrag]);
    const videoFrag = document2.createDocumentFragment();
    if (id) {
      videoFrag.appendChild(document2.createComment(" field:video "));
      videoFrag.appendChild(document2.createTextNode(`https://fast.wistia.net/embed/iframe/${id}`));
    }
    cells.push([videoFrag]);
    const block = WebImporter.Blocks.createBlock(document2, { name: "video-poster", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-media.js
  function parse2(element, { document: document2 }) {
    const cells = [];
    const clean = (s) => (s || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
    const tabs = Array.from(element.querySelectorAll(".js-drawers__tab"));
    const subpanels = Array.from(element.querySelectorAll(".js-drawers__subpanel"));
    const desktopMedia = Array.from(element.querySelectorAll(".drawers__panels .r22-drawers__media"));
    const wistiaId = (root) => {
      if (!root) return null;
      const el = root.querySelector('[class*="wistia_async_"]');
      const m = el && el.className.match(/wistia_async_([a-z0-9]+)/i);
      if (m) return m[1];
      const hashEl = root.querySelector("[data-hash-id]");
      if (hashEl) return hashEl.getAttribute("data-hash-id");
      const iframe = root.querySelector('iframe[src*="wistia"]');
      const im = iframe && iframe.getAttribute("src").match(/\/(?:iframe|medias)\/([a-z0-9]+)/i);
      return im ? im[1] : null;
    };
    const mediaImg = (root) => {
      if (!root) return null;
      const img = Array.from(root.querySelectorAll("img")).find((i) => {
        const src = i.getAttribute("src") || i.getAttribute("data-src") || "";
        return src && !src.startsWith("data:");
      });
      if (!img) return null;
      if (!img.getAttribute("src") || img.getAttribute("src").startsWith("data:")) {
        img.setAttribute("src", img.getAttribute("data-src"));
      }
      return img;
    };
    subpanels.forEach((panel, i) => {
      const idNum = (panel.id || "").replace(/^tabsubpanel-/, "");
      const tab = tabs.find((t) => t.id === `tab-${idNum}`) || tabs[i];
      const titleEl = tab && (tab.querySelector(".r22-drawers__title") || tab);
      const titleText = titleEl ? clean(titleEl.textContent) : "";
      const media = panel.querySelector(".r22-drawers__media");
      const fallbackMedia = desktopMedia[i];
      let img = mediaImg(media);
      let vid = wistiaId(media);
      if (!img && !vid) {
        img = mediaImg(fallbackMedia);
        vid = wistiaId(fallbackMedia);
      }
      const titleFrag = document2.createDocumentFragment();
      if (titleText) {
        titleFrag.appendChild(document2.createComment(" field:title "));
        titleFrag.appendChild(document2.createTextNode(titleText));
      }
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const videoFrag = document2.createDocumentFragment();
      if (vid) {
        videoFrag.appendChild(document2.createComment(" field:video "));
        videoFrag.appendChild(document2.createTextNode(`https://fast.wistia.net/embed/iframe/${vid}`));
      }
      const parts = [];
      const desc = panel.querySelector(".r22-drawers__description");
      if (desc) {
        const paras = Array.from(desc.querySelectorAll("p"));
        (paras.length ? paras : [desc]).forEach((p) => {
          const t = clean(p.textContent);
          if (!t) return;
          const np = document2.createElement("p");
          np.textContent = t;
          parts.push(np);
        });
      }
      const cta = panel.querySelector("a.r22-drawers-cta[href]") || panel.querySelector("a[href]");
      if (cta && clean(cta.textContent)) {
        const a = document2.createElement("a");
        a.setAttribute("href", cta.getAttribute("href"));
        a.textContent = clean(cta.textContent);
        const p = document2.createElement("p");
        p.appendChild(a);
        parts.push(p);
      }
      const textFrag = document2.createDocumentFragment();
      if (parts.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
        parts.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([titleFrag, imageFrag, videoFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "accordion-media", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse3(element, { document: document2 }) {
    const tiles = Array.from(element.querySelectorAll(".p10-icon"));
    const cells = [];
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    tiles.forEach((tile) => {
      const img = tile.querySelector(".p10-icon__icon img");
      const headline = tile.querySelector(".p10-icon__headline");
      const desc = tile.querySelector(".p10-icon__description");
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        const s = img.getAttribute("src") || "";
        if (/\.svg$/i.test(s)) img.setAttribute("src", `${s}?format=svg`);
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      const parts = [];
      if (headline && clean(headline.textContent)) {
        const p = document2.createElement("p");
        const strong = document2.createElement("strong");
        strong.textContent = clean(headline.textContent);
        p.appendChild(strong);
        parts.push(p);
      }
      if (desc) {
        const paras = Array.from(desc.querySelectorAll("p"));
        (paras.length ? paras : [desc]).forEach((p) => {
          const t = clean(p.textContent);
          if (!t) return;
          const np = document2.createElement("p");
          np.textContent = t;
          parts.push(np);
        });
        Array.from(desc.querySelectorAll("a[href]")).forEach((a) => {
          const p = document2.createElement("p");
          p.appendChild(a);
          parts.push(p);
        });
      }
      if (parts.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
        parts.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag]);
    });
    if (!tiles.length) {
      Array.from(element.querySelectorAll(".p33-navigation-links")).forEach((tile) => {
        const img = tile.querySelector(".p33-navigation-links__icon img");
        const title = tile.querySelector(".p33-navigation-links__title");
        const links = Array.from(tile.querySelectorAll(".p33-navigation-links__list a[href]"));
        const imageFrag = document2.createDocumentFragment();
        if (img) {
          const s = img.getAttribute("src") || "";
          if (/\.svg$/i.test(s)) img.setAttribute("src", `${s}?format=svg`);
          imageFrag.appendChild(document2.createComment(" field:image "));
          imageFrag.appendChild(img);
        }
        const textFrag = document2.createDocumentFragment();
        const parts = [];
        if (title && clean(title.textContent)) {
          const p = document2.createElement("p");
          const strong = document2.createElement("strong");
          strong.textContent = clean(title.textContent);
          p.appendChild(strong);
          parts.push(p);
        }
        const ul = document2.createElement("ul");
        links.forEach((a) => {
          const t = clean(a.textContent);
          if (!t) return;
          const li = document2.createElement("li");
          const na = document2.createElement("a");
          na.setAttribute("href", a.getAttribute("href"));
          na.textContent = t;
          li.appendChild(na);
          ul.appendChild(li);
        });
        if (ul.children.length) parts.push(ul);
        if (parts.length) {
          textFrag.appendChild(document2.createComment(" field:text "));
          parts.forEach((n) => textFrag.appendChild(n));
        }
        cells.push([imageFrag, textFrag]);
      });
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-icon", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-resource.js
  function parse4(element, { document: document2 }) {
    const cards = Array.from(element.querySelectorAll(".card-tile"));
    const cells = [];
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    cards.forEach((card) => {
      const link = card.querySelector("a[href]");
      const href = link ? link.getAttribute("href") : null;
      const img = card.querySelector("picture img, img");
      const badge = card.querySelector(".card-tile__btn");
      const title = card.querySelector(".card-tile__title");
      const desc = card.querySelector(".card-tile__description");
      const pill = card.querySelector(".pill");
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const typeFrag = document2.createDocumentFragment();
      if (badge && clean(badge.textContent)) {
        typeFrag.appendChild(document2.createComment(" field:type "));
        typeFrag.appendChild(document2.createTextNode(clean(badge.textContent)));
      }
      const textFrag = document2.createDocumentFragment();
      let titleText = title ? clean(title.textContent) : "";
      let descText = desc ? clean(desc.textContent) : "";
      let extraParas = [];
      let ctaText = "";
      if (!titleText && desc) {
        const paras = Array.from(desc.querySelectorAll("p")).map((p) => clean(p.textContent)).filter(Boolean);
        if (paras.length) {
          [titleText, ...extraParas] = paras;
          descText = "";
        }
        const cta = desc.nextElementSibling;
        if (cta && !cta.classList.contains("pill")) ctaText = clean(cta.textContent);
      }
      if (titleText || descText) {
        textFrag.appendChild(document2.createComment(" field:text "));
        if (titleText) {
          const p = document2.createElement("p");
          if (href) {
            const a = document2.createElement("a");
            a.setAttribute("href", href);
            a.textContent = titleText;
            p.appendChild(a);
          } else {
            p.textContent = titleText;
          }
          textFrag.appendChild(p);
        }
        if (descText) {
          const p = document2.createElement("p");
          p.textContent = descText;
          textFrag.appendChild(p);
        }
        extraParas.forEach((t) => {
          const p = document2.createElement("p");
          p.textContent = t;
          textFrag.appendChild(p);
        });
        if (ctaText) {
          const p = document2.createElement("p");
          if (href) {
            const a = document2.createElement("a");
            a.setAttribute("href", href);
            a.textContent = ctaText;
            p.appendChild(a);
          } else {
            p.textContent = ctaText;
          }
          textFrag.appendChild(p);
        }
      }
      const tagFrag = document2.createDocumentFragment();
      if (pill && clean(pill.textContent)) {
        tagFrag.appendChild(document2.createComment(" field:tag "));
        tagFrag.appendChild(document2.createTextNode(clean(pill.textContent)));
      }
      cells.push([imageFrag, typeFrag, textFrag, tagFrag]);
    });
    const viewAll = Array.from(element.querySelectorAll("a[href]")).find((a) => !a.closest(".card-tile"));
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-resource", cells });
    element.replaceWith(block);
    if (viewAll && clean(viewAll.textContent)) {
      const a = document2.createElement("a");
      a.setAttribute("href", viewAll.getAttribute("href"));
      a.textContent = clean(viewAll.textContent);
      const p = document2.createElement("p");
      p.appendChild(a);
      block.after(p);
    }
  }

  // tools/importer/parsers/hero-display.js
  function parse5(element, { document: document2 }) {
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    let bg = element.querySelector(":scope > img");
    if (!bg) {
      const style = element.getAttribute("style") || "";
      const m = style.match(/background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
      if (m) {
        bg = document2.createElement("img");
        bg.setAttribute("src", m[1]);
        bg.setAttribute("alt", "");
      }
    }
    const imageFrag = document2.createDocumentFragment();
    if (bg) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(bg);
    }
    const displayLines = [];
    const subCopy = [];
    Array.from(element.querySelectorAll(".p02-text__description p")).forEach((p) => {
      if (!clean(p.textContent)) return;
      if (p.querySelector(".text-hero-xl")) {
        const np = document2.createElement("p");
        np.textContent = clean(p.textContent);
        displayLines.push(np);
      } else {
        const np = document2.createElement("p");
        Array.from(p.childNodes).forEach((n) => {
          if (n.nodeType === 1 && n.tagName === "BR") np.appendChild(document2.createElement("br"));
          else if (clean(n.textContent)) np.appendChild(document2.createTextNode(clean(n.textContent)));
        });
        subCopy.push(np);
      }
    });
    const ctas = Array.from(element.querySelectorAll(".p02-text__cta-wrapper a[href]")).map((a) => {
      const label = a.querySelector(".button-container span") || a;
      const link = document2.createElement("a");
      link.setAttribute("href", a.getAttribute("href"));
      link.textContent = clean(label.textContent);
      const p = document2.createElement("p");
      p.appendChild(link);
      return p;
    });
    const textFrag = document2.createDocumentFragment();
    const parts = [...displayLines, ...subCopy, ...ctas];
    if (parts.length) {
      textFrag.appendChild(document2.createComment(" field:text "));
      parts.forEach((n) => textFrag.appendChild(n));
    }
    const cells = [[imageFrag], [textFrag]];
    const block = WebImporter.Blocks.createBlock(document2, { name: "hero-display", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-ticker.js
  function parse6(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".p29-carousel-slide"));
    const seen = /* @__PURE__ */ new Set();
    const cells = [];
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    slides.forEach((slide) => {
      const img = slide.querySelector(".p10-icon__icon img") || slide.querySelector("img");
      const headline = slide.querySelector(".p10-icon__headline");
      const text = headline ? clean(headline.textContent) : "";
      const key = text || (img ? img.getAttribute("src") : "");
      if (!key || seen.has(key)) return;
      seen.add(key);
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        const s = img.getAttribute("src") || "";
        if (/\.svg$/i.test(s)) img.setAttribute("src", `${s}?format=svg`);
        const alt = img.getAttribute("alt");
        if (alt) img.setAttribute("alt", alt.trim());
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      if (text) {
        textFrag.appendChild(document2.createComment(" field:text "));
        const p = document2.createElement("p");
        p.textContent = text;
        textFrag.appendChild(p);
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-ticker", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/newrelic-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "preprocess" || hookName === "beforeTransform") {
      element.querySelectorAll(".osano-cm-window, .osano-modal-overlay").forEach((el) => {
        el.replaceChildren();
      });
    }
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".osano-cm-window",
        ".osano-modal-overlay",
        "wistia-tag-manager",
        "a.skip-link",
        "body > iframe",
        // Decorative background image of the image-comparison section (styled in CSS)
        ".section--bg-graph-paper-dark-full > img"
      ]);
      element.querySelectorAll(".section--bg-graph-paper-dark-full").forEach((el) => {
        el.style.removeProperty("background-image");
      });
      const doc = element.ownerDocument || element;
      element.querySelectorAll(".p02-text__rotating-words-container").forEach((container) => {
        container.querySelectorAll(".p02-text__rotating-word-phantom").forEach((el) => el.remove());
        const words = [...container.querySelectorAll(".p02-text__rotating-word")];
        if (words.length) container.replaceWith(doc.createTextNode(words[0].textContent.trim()));
      });
      element.querySelectorAll(".view--home_page_banner h2.p02-text__headline").forEach((h2) => {
        const h1 = doc.createElement("h1");
        h1.innerHTML = h2.innerHTML;
        h2.replaceWith(h1);
      });
      const headingLevel = (p) => {
        const parts = [...p.childNodes].filter((n) => n.nodeType === 1 || n.textContent.trim());
        if (!parts.length) return null;
        if (parts.every((n) => n.nodeName === "BR" || n.nodeName === "SPAN" && n.classList.contains("text-sub-large"))) return "h2";
        if (parts.every((n) => n.nodeName === "BR" || n.nodeName === "SPAN" && n.classList.contains("text-hero-large"))) return "h1";
        return null;
      };
      element.querySelectorAll(".p02-text__description p").forEach((p) => {
        if (p.closest("h1, h2, h3")) return;
        let level = headingLevel(p);
        if (!level) return;
        if (level === "h1" && element.querySelector("h1")) level = "h2";
        const heading = doc.createElement(level);
        [...p.childNodes].forEach((n) => {
          if (n.nodeName === "BR") {
            heading.append(doc.createElement("br"));
          } else if (n.nodeName === "SPAN") {
            const text = doc.createTextNode(n.textContent.trim());
            if (n.classList.contains("text-nr-green")) {
              const em = doc.createElement("em");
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
    if (hookName === "afterTransform") {
      const article = element.querySelector("#main-content > article");
      if (article) {
        element.replaceChildren(...article.childNodes);
      }
      WebImporter.DOMUtils.remove(element, [
        '[class*="osano-"]',
        'img[src*="googleadservices"]',
        'img[src*="doubleclick"]',
        'img[src*="facebook.com/tr"]'
      ]);
      WebImporter.DOMUtils.remove(element, [
        ".page__hat",
        "#block-erno-nr-alerts-block",
        ".page__header",
        "header",
        ".page__footer",
        "footer",
        "nav",
        // Decorative pixel-strip dividers (removed after sections so nth-child
        // section fallbacks still resolve in beforeTransform)
        ".section-divider",
        // Empty leading wrapper under #main-content
        "#main-content > div.section",
        // Non-authorable technical elements
        "script",
        "style",
        "noscript",
        "iframe",
        "link",
        "source"
      ]);
      element.querySelectorAll("[data-once]").forEach((el) => el.removeAttribute("data-once"));
      element.querySelectorAll("[onclick]").forEach((el) => el.removeAttribute("onclick"));
    }
  }

  // tools/importer/transformers/newrelic-sections.js
  var MARKER = "data-excat-section-id";
  function findSection(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections;
    if (!sections || sections.length < 2) return;
    const doc = element.ownerDocument || document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSection(element, section);
        if (!el || !el.parentNode) continue;
        if (i === 0 && !section.style) continue;
        const hr = doc.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const meta = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (marker) {
          let end = marker.nextElementSibling;
          let last = null;
          while (end && end.tagName !== "HR") {
            last = end;
            end = end.nextElementSibling;
          }
          if (end) {
            end.parentNode.insertBefore(meta, end);
          } else if (last) {
            last.after(meta);
          } else {
            marker.after(meta);
          }
          if (i === 0) {
            marker.remove();
          } else {
            marker.removeAttribute(MARKER);
          }
        } else {
          const el = findSection(element, section);
          if (el) el.after(meta);
        }
      }
    }
  }

  // tools/importer/import-platform.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "video-poster": parse,
    "accordion-media": parse2,
    "cards-icon": parse3,
    "cards-resource": parse4,
    "hero-display": parse5,
    "cards-ticker": parse6
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document2, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document2.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document: document2, params } = payload;
    executeTransformers("beforeTransform", document2.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document2, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document2.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_platform_default = {
    preprocess: (payload) => {
      executeTransformers("preprocess", payload.document.body, payload, earlyTransformers);
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document: document2, url, params } = payload;
      const main = document2.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document2.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document: document2, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document2.createElement("hr"));
      WebImporter.rules.createMetadata(main, document2);
      WebImporter.rules.transformBackgroundImages(main, document2);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document2);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document2.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_platform_exports);
})();
