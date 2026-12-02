/* eslint-disable */
/* global WebImporter */

/**
 * New Relic sections transformer.
 * beforeTransform: insert <hr> section breaks (and markers for styled sections)
 * while the original section elements still exist.
 * afterTransform: insert Section Metadata blocks at the end of each styled section.
 */
const MARKER = 'data-excat-section-id';

function findSection(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // unsupported selector (e.g. :has) - try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = template && template.sections;
  if (!sections || sections.length < 2) return;
  const doc = element.ownerDocument || document;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSection(element, section);
      if (!el || !el.parentNode) continue;
      if (i === 0 && !section.style) continue;
      const hr = doc.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const meta = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

      if (marker) {
        // Section content runs from marker to the next <hr> (or end of parent)
        let end = marker.nextElementSibling;
        let last = null;
        while (end && end.tagName !== 'HR') {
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
