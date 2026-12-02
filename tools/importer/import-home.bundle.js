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

  // tools/importer/import-home.js
  var import_home_exports = {};
  __export(import_home_exports, {
    default: () => import_home_default
  });

  // tools/importer/parsers/carousel-highlights.js
  function parse(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".p09-carousel-slide-multi"));
    const cells = [];
    slides.forEach((slide) => {
      const img = slide.querySelector(".p09-highlight--banner > div:first-child img");
      const title = slide.querySelector(".p09-carousel-headline");
      const body = slide.querySelector(".p09-carousel-body-text");
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      const hasText = title && title.textContent.trim() || body && body.textContent.trim();
      if (hasText) {
        textFrag.appendChild(document2.createComment(" field:text "));
        if (title && title.textContent.trim()) {
          const h = document2.createElement("h3");
          h.textContent = title.textContent.trim();
          textFrag.appendChild(h);
        }
        if (body) {
          const paras = Array.from(body.querySelectorAll("p"));
          if (paras.length) {
            paras.forEach((p) => {
              const t = p.textContent.trim();
              if (!t) return;
              const np = document2.createElement("p");
              np.textContent = t;
              textFrag.appendChild(np);
            });
          } else if (body.textContent.trim()) {
            const np = document2.createElement("p");
            np.textContent = body.textContent.trim();
            textFrag.appendChild(np);
          }
        }
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-highlights", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-logos.js
  function parse2(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".p06-carousel-slide"));
    const seen = /* @__PURE__ */ new Set();
    const cells = [];
    slides.forEach((slide) => {
      const img = slide.querySelector("img.p06-v2-logo__img") || slide.querySelector("img");
      const labelEl = slide.querySelector(".text-code");
      const label = labelEl ? labelEl.textContent.trim().replace(/\s+/g, " ") : "";
      const src = img ? (img.getAttribute("src") || "").split("?")[0].split("/").pop() : "";
      const key = `${img ? img.getAttribute("alt") || src : ""}|${label}`;
      if (key === "|" || seen.has(key)) return;
      seen.add(key);
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        const s = img.getAttribute("src") || "";
        if (/\.svg$/i.test(s)) img.setAttribute("src", `${s}?format=svg`);
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      if (label) {
        textFrag.appendChild(document2.createComment(" field:text "));
        const p = document2.createElement("p");
        p.textContent = label;
        textFrag.appendChild(p);
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-logos", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-product.js
  function parse3(element, { document: document2 }) {
    const tabs = Array.from(element.querySelectorAll("button.js-drawers__tab"));
    const panels = Array.from(element.querySelectorAll(".js-drawers__panel"));
    const cells = [];
    const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
    panels.forEach((panel, i) => {
      const item = panel.querySelector(".r22-item");
      if (!item) return;
      const suffix = (panel.id || "").replace(/^tabpanel-/, "");
      const tab = suffix && tabs.find((t) => t.id === `tab-${suffix}`) || tabs[i];
      const titleEl = item.querySelector(".r22-item__title .title");
      const label = clean(tab ? tab.textContent : "") || clean(titleEl ? titleEl.textContent : "");
      const labelFrag = document2.createDocumentFragment();
      if (label) {
        labelFrag.appendChild(document2.createComment(" field:title "));
        labelFrag.appendChild(document2.createTextNode(label));
      }
      const media = item.querySelector(".r22-item__media");
      let videoId = null;
      if (media) {
        const embed = media.querySelector('.wistia_embed, [class*="wistia_async_"]');
        if (embed) {
          const cls = Array.from(embed.classList).find((c) => c.startsWith("wistia_async_"));
          if (cls) videoId = cls.replace("wistia_async_", "");
          else {
            const m = (embed.id || "").match(/^wistia-([a-z0-9]+)-\d+$/i);
            if (m) videoId = m[1];
          }
        }
      }
      const imageFrag = document2.createDocumentFragment();
      if (media) {
        const img = Array.from(media.querySelectorAll("img")).find((im) => {
          const src = im.getAttribute("src") || "";
          return src && !src.startsWith("data:");
        });
        if (img) {
          const pic = document2.createElement("img");
          pic.setAttribute("src", img.getAttribute("src"));
          const alt = img.getAttribute("alt");
          pic.setAttribute("alt", alt && alt !== "Video Thumbnail" ? alt : `${label} video`);
          imageFrag.appendChild(document2.createComment(" field:image "));
          imageFrag.appendChild(pic);
        }
      }
      const videoFrag = document2.createDocumentFragment();
      if (videoId) {
        videoFrag.appendChild(document2.createComment(" field:video "));
        videoFrag.appendChild(document2.createTextNode(`https://fast.wistia.net/embed/iframe/${videoId}`));
      }
      const textFrag = document2.createDocumentFragment();
      const content = item.querySelector(".r22-item__content");
      if (content) {
        const parts = [];
        if (titleEl && clean(titleEl.textContent)) {
          const h = document2.createElement("h3");
          h.textContent = clean(titleEl.textContent);
          parts.push(h);
        }
        const pills = Array.from(content.querySelectorAll(".pill")).map((p) => clean(p.textContent)).filter(Boolean);
        if (pills.length) {
          const ul = document2.createElement("ul");
          pills.forEach((t) => {
            const li = document2.createElement("li");
            li.textContent = t;
            ul.appendChild(li);
          });
          parts.push(ul);
        }
        const body = content.querySelector(".r22-item__body");
        if (body) {
          Array.from(body.querySelectorAll("p")).forEach((p) => {
            const spans = Array.from(p.querySelectorAll(":scope > span"));
            const np = document2.createElement("p");
            if (spans.length > 1) {
              const strong = document2.createElement("strong");
              strong.textContent = clean(spans[0].textContent);
              np.appendChild(strong);
              np.appendChild(document2.createTextNode(` ${spans.slice(1).map((s) => clean(s.textContent)).join(" ")}`));
            } else {
              np.textContent = clean(p.textContent);
            }
            if (clean(np.textContent)) parts.push(np);
          });
        }
        const cta = content.querySelector(".r22-item__cta a[href]");
        if (cta) {
          const span = cta.querySelector(".button-container span") || cta;
          const a = document2.createElement("a");
          a.setAttribute("href", cta.getAttribute("href"));
          a.textContent = clean(span.textContent);
          const p = document2.createElement("p");
          p.appendChild(a);
          parts.push(p);
        }
        if (parts.length) {
          textFrag.appendChild(document2.createComment(" field:text "));
          parts.forEach((n) => textFrag.appendChild(n));
        }
      }
      cells.push([labelFrag, imageFrag, videoFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "tabs-product", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-image-toggle.js
  function parse4(element, { document: document2 }) {
    const buttons = Array.from(element.querySelectorAll("button.js-comparison-button"));
    const imageWrap = element.querySelector(".aspect-video") || element;
    const images = Array.from(imageWrap.querySelectorAll("picture img, img")).filter((img, i, arr) => arr.indexOf(img) === i && !(img.getAttribute("src") || "").startsWith("data:"));
    const count = Math.max(buttons.length, images.length);
    const cells = [];
    for (let i = 0; i < count; i += 1) {
      const btn = buttons[i];
      const img = images[i];
      const label = btn ? btn.textContent.replace(/\s+/g, " ").trim() : "";
      const labelFrag = document2.createDocumentFragment();
      if (label) {
        labelFrag.appendChild(document2.createComment(" field:title "));
        labelFrag.appendChild(document2.createTextNode(label));
      }
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      cells.push([labelFrag, imageFrag]);
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "tabs-image-toggle", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse5(element, { document: document2 }) {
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
  function parse6(element, { document: document2 }) {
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
  function parse7(element, { document: document2 }) {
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
  function parse8(element, { document: document2 }) {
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

  // tools/importer/import-home.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "carousel-highlights": parse,
    "cards-logos": parse2,
    "tabs-product": parse3,
    "tabs-image-toggle": parse4,
    "cards-icon": parse5,
    "cards-resource": parse6,
    "hero-display": parse7,
    "cards-ticker": parse8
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
  var import_home_default = {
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
  return __toCommonJS(import_home_exports);
})();
