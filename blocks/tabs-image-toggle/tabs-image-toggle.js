import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

let toggleId = 0;

function select(block, index) {
  block.querySelectorAll('.tabs-image-toggle-option').forEach((btn, i) => {
    const active = i === index;
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  });
  block.querySelectorAll('.tabs-image-toggle-panel').forEach((panel, i) => {
    const active = i === index;
    panel.classList.toggle('active', active);
    panel.setAttribute('aria-hidden', String(!active));
  });
}

/**
 * Tabs Image Toggle: one row per option.
 * Cell 1: option label (e.g. "With New Relic"). Cell 2: image shown for that option.
 * Renders the images stacked in one stage with a segmented toggle below.
 * @param {Element} block
 */
export default function decorate(block) {
  toggleId += 1;
  const stage = document.createElement('div');
  stage.className = 'tabs-image-toggle-stage';

  const toggle = document.createElement('div');
  toggle.className = 'tabs-image-toggle-options';
  toggle.setAttribute('role', 'tablist');

  [...block.children].forEach((row, i) => {
    const [labelCell, ...rest] = [...row.children];
    const id = `tabs-image-toggle-${toggleId}-${i + 1}`;

    const panel = document.createElement('div');
    panel.className = 'tabs-image-toggle-panel';
    panel.id = id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `${id}-tab`);
    moveInstrumentation(row, panel);
    rest.forEach((cell) => panel.append(...cell.children));
    stage.append(panel);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tabs-image-toggle-option';
    button.id = `${id}-tab`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', id);
    button.innerHTML = labelCell?.querySelector('p')?.innerHTML || labelCell?.innerHTML || `Option ${i + 1}`;
    button.addEventListener('click', () => select(block, i));
    toggle.append(button);
  });

  toggle.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const buttons = [...toggle.children];
    const current = buttons.indexOf(document.activeElement);
    if (current < 0) return;
    const next = (current + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    select(block, next);
    buttons[next].focus();
  });

  stage.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '1600' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  block.textContent = '';
  block.append(stage, toggle);
  select(block, 0);
}
