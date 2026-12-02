import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

// round play button (midnight disc, sand triangle), as on the source
const PLAY_SVG = '<svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true" focusable="false">'
  + '<circle cx="40" cy="40" r="40" fill="currentColor"/>'
  + '<path d="M25.5 20L61 40L25.5 60V20Z" fill="var(--nr-sand, #e5e4d8)"/></svg>';

const VIDEO_FILE = /\.(mp4|webm|mov|m4v|ogg)$/i;

/**
 * Resolve an authored video URL to a playable element.
 * Supports Wistia (embed/iframe/<id>, medias/<id>, ?wvideo=<id>) and direct video files.
 * @param {string} href
 * @returns {HTMLElement|null}
 */
function buildPlayer(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
  if (VIDEO_FILE.test(url.pathname)) {
    const video = document.createElement('video');
    video.src = url.href;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    return video;
  }
  if (/wistia\.(com|net)$/i.test(url.hostname)) {
    const id = url.pathname.match(/\/(?:medias|iframe)\/([a-z0-9]+)/i)?.[1] || url.searchParams.get('wvideo');
    if (!id) return null;
    const iframe = document.createElement('iframe');
    iframe.src = `https://fast.wistia.net/embed/iframe/${id}?autoPlay=true`;
    iframe.title = 'Video';
    iframe.allow = 'autoplay; fullscreen';
    return iframe;
  }
  return null;
}

function isVideoUrl(value) {
  return /wistia\.(com|net)\//i.test(value) || VIDEO_FILE.test(value.split('?')[0]);
}

/**
 * Video Poster: poster image with a centered round play button; clicking plays the video in place.
 * Content: a poster image and a video URL (Wistia or video file), in one cell or in separate rows.
 * @param {Element} block
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const link = [...block.querySelectorAll('a[href]')].find((a) => isVideoUrl(a.href));
  let href = link?.href;
  if (!href) {
    href = [...block.querySelectorAll('div > div, p')]
      .map((el) => el.textContent.trim())
      .find((text) => isVideoUrl(text));
  }

  const frame = document.createElement('div');
  frame.className = 'video-poster-frame';
  const firstRow = block.firstElementChild;
  if (firstRow) moveInstrumentation(firstRow, frame);

  if (picture) {
    const img = picture.querySelector('img');
    let poster = picture;
    if (img) {
      const url = new URL(img.src, window.location.href);
      if (url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
        poster = createOptimizedPicture(img.src, img.alt, true, [{ media: '(width >= 900px)', width: '2000' }, { width: '900' }]);
        moveInstrumentation(img, poster.querySelector('img'));
      }
    }
    poster.classList.add('video-poster-image');
    frame.append(poster);
  } else {
    frame.classList.add('no-poster');
  }

  block.textContent = '';
  block.append(frame);
  if (!href) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'video-poster-play';
  button.setAttribute('aria-label', picture?.querySelector('img')?.alt ? `Play video: ${picture.querySelector('img').alt}` : 'Play video');
  button.innerHTML = PLAY_SVG;
  frame.append(button);

  button.addEventListener('click', () => {
    const player = buildPlayer(href);
    if (!player) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    player.classList.add('video-poster-player');
    frame.append(player);
    frame.classList.add('is-playing');
    button.remove();
    player.focus();
  });
}
