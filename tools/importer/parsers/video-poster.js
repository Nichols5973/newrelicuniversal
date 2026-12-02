/* eslint-disable */
/* global WebImporter */

/**
 * Parser for video-poster. Base: video.
 * Source: https://newrelic.com/platform
 * Selector: .p04-video
 * Model (video-poster): image (reference poster, imageAlt collapsed), video (text Wistia URL).
 * Rows: [poster image] [https://fast.wistia.net/embed/iframe/<id>].
 *
 * The Wistia id lives in the play button's data-video-iframe attribute (escaped embed markup with
 * data-hash-id / wistia_async_<id>); schema.org meta/link tags are checked as fallbacks.
 */
export default function parse(element, { document }) {
  const cells = [];

  // Poster image: the thumbnail inside the play button (the play-icon svg/img is decorative)
  let img = element.querySelector('img.p04-video__thumbnail');
  if (!img) {
    const thumbUrl = element.querySelector('meta[itemprop="thumbnailUrl"]')?.getAttribute('content');
    if (thumbUrl) {
      img = document.createElement('img');
      img.setAttribute('src', thumbUrl);
      img.setAttribute('alt', 'Video thumbnail');
    }
  }

  // Wistia id
  const idFrom = (s) => {
    if (!s) return null;
    const m = s.match(/data-hash-id=["']?([a-z0-9]{6,})/i)
      || s.match(/wistia_async_([a-z0-9]{6,})/i)
      || s.match(/wistia\.(?:net|com)\/(?:embed\/iframe|medias|embed\/medias)\/([a-z0-9]{6,})/i)
      || s.match(/[?&]wvideo=([a-z0-9]{6,})/i);
    return m ? m[1] : null;
  };
  let id = null;
  const carriers = [
    ...element.querySelectorAll('[data-video-iframe]'),
  ].map((el) => el.getAttribute('data-video-iframe'));
  carriers.push(...[...element.querySelectorAll('[data-hash-id]')].map((el) => `data-hash-id="${el.getAttribute('data-hash-id')}"`));
  carriers.push(...[...element.querySelectorAll('[class*="wistia_async_"]')].map((el) => el.className));
  carriers.push(...[...element.querySelectorAll('meta[content], link[href]')].map((el) => el.getAttribute('content') || el.getAttribute('href')));
  carriers.push(...[...element.querySelectorAll('iframe[src]')].map((el) => el.getAttribute('src')));
  for (const c of carriers) {
    id = idFrom(c);
    if (id) break;
  }

  const imageFrag = document.createDocumentFragment();
  if (img) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  }
  cells.push([imageFrag]);

  const videoFrag = document.createDocumentFragment();
  if (id) {
    videoFrag.appendChild(document.createComment(' field:video '));
    videoFrag.appendChild(document.createTextNode(`https://fast.wistia.net/embed/iframe/${id}`));
  }
  cells.push([videoFrag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'video-poster', cells });
  element.replaceWith(block);
}
