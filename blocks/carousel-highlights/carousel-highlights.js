import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let carouselId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function getSlides(block) {
  return [...block.querySelectorAll('.carousel-highlights-slide')];
}

/** marks a slide as current (classes, ARIA, focusability) without moving the track */
function setActive(block, index) {
  const slides = getSlides(block);
  if (!slides.length) return 0;
  const next = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const active = i === next;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.querySelectorAll('a, button').forEach((el) => {
      if (active) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', '-1');
    });
  });
  block.dataset.activeSlide = String(next);
  const status = block.querySelector('.carousel-highlights-status');
  if (status) status.textContent = `${next + 1} / ${slides.length}`;
  return next;
}

/** centres a slide in the scrolling track and marks it current */
function showSlide(block, index, smooth = true) {
  const next = setActive(block, index);
  const track = block.querySelector('.carousel-highlights-slides');
  const slide = getSlides(block)[next];
  if (!track || !slide) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  track.scrollTo({
    left: slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2,
    behavior: smooth && !reduceMotion ? 'smooth' : 'auto',
  });
}

/** index of the slide whose centre is closest to the track centre */
function nearestSlide(block) {
  const track = block.querySelector('.carousel-highlights-slides');
  const centre = track.scrollLeft + track.clientWidth / 2;
  let best = 0;
  let bestDistance = Infinity;
  getSlides(block).forEach((slide, i) => {
    const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - centre);
    if (distance < bestDistance) {
      best = i;
      bestDistance = distance;
    }
  });
  return best;
}

/**
 * Carousel Highlights: one row per slide.
 * Cell 1: thumbnail image. Cell 2: title, one-line description, optional CTA.
 * Slides sit in a horizontal scroll-snap track; the current slide is centred
 * with its neighbours peeking in, and prev/next arrows wrap around.
 * @param {Element} block
 */
export default function decorate(block) {
  carouselId += 1;
  const rows = [...block.children];

  const slides = document.createElement('ul');
  slides.className = 'carousel-highlights-slides';
  slides.id = `carousel-highlights-${carouselId}`;

  rows.forEach((row, i) => {
    const li = document.createElement('li');
    li.className = 'carousel-highlights-slide';
    li.setAttribute('role', 'group');
    li.setAttribute('aria-roledescription', 'slide');
    li.setAttribute('aria-label', `${i + 1} of ${rows.length}`);
    moveInstrumentation(row, li);

    const cells = [...row.children];
    // single-cell rows: treat a lone picture as the image, anything else as content
    const single = cells.length === 1;
    cells.forEach((cell, ci) => {
      const isImage = single
        ? !!cell.querySelector('picture, img') && !cell.textContent.trim()
        : ci === 0;
      cell.className = isImage ? 'carousel-highlights-slide-image' : 'carousel-highlights-slide-content';
      if (isImage && !cell.querySelector('picture, img')) cell.classList.add('empty');
      li.append(cell);
    });
    slides.append(li);
  });

  optimizeImages(slides);

  block.textContent = '';
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.append(slides);

  if (rows.length > 1) {
    const nav = document.createElement('div');
    nav.className = 'carousel-highlights-nav';
    nav.innerHTML = `
      <button type="button" class="carousel-highlights-prev" aria-controls="${slides.id}" aria-label="Previous slide"></button>
      <span class="carousel-highlights-status" aria-live="polite"></span>
      <button type="button" class="carousel-highlights-next" aria-controls="${slides.id}" aria-label="Next slide"></button>`;
    nav.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      const step = button.classList.contains('carousel-highlights-prev') ? -1 : 1;
      showSlide(block, Number(block.dataset.activeSlide) + step);
    });
    block.append(nav);

    // swipe / trackpad scrolling: keep the active state in sync with the snapped slide
    let scrollTimer;
    slides.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const nearest = nearestSlide(block);
        if (nearest !== Number(block.dataset.activeSlide)) setActive(block, nearest);
      }, 100);
    }, { passive: true });

    // re-centre the current slide when the track changes width
    new ResizeObserver(() => {
      showSlide(block, Number(block.dataset.activeSlide) || 0, false);
    }).observe(slides);
  }

  setActive(block, 0);
}
