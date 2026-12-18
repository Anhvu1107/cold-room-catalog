'use strict';

function initProductGallery() {
  const main = document.querySelector('.main-photo');
  const photo = main.querySelector('img');
  const choices = [...document.querySelectorAll('.photo-options button')];
  const viewer = document.querySelector('#photo-viewer');
  const viewport = viewer.querySelector('.viewer-scroll');
  const large = viewport.querySelector('img');
  const levels = [1, 1.5, 2, 3];
  let current = 0;
  let level = 0;
  let drag = null;

  function sizePhoto(next, x = .5, y = .5) {
    if (!large.naturalWidth || !viewer.open) return;
    level = Math.min(levels.length - 1, Math.max(0, next));
    const fit = Math.min(viewport.clientWidth / large.naturalWidth, viewport.clientHeight / large.naturalHeight);
    large.style.width = Math.floor(large.naturalWidth * fit * levels[level]) + 'px';
    large.style.height = Math.floor(large.naturalHeight * fit * levels[level]) + 'px';
    large.classList.toggle('magnified', level > 0);
    viewport.scrollLeft = large.clientWidth * x - viewport.clientWidth / 2;
    viewport.scrollTop = large.clientHeight * y - viewport.clientHeight / 2;
    viewer.querySelector('[data-zoom="-1"]').disabled = level === 0;
    viewer.querySelector('[data-zoom="1"]').disabled = level === levels.length - 1;
  }

  function showLarge() {
    viewer.querySelector('.viewer-caption').textContent =
      (current + 1) + ' / ' + choices.length + '  ·  ' + choices[current].dataset.kind;
    large.alt = photo.alt;
    large.src = photo.src;
    if (large.complete) sizePhoto(0);
  }

  function select(index) {
    current = (index + choices.length) % choices.length;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(current === i)));
    const thumb = choices[current].querySelector('img');
    photo.src = thumb.src;
    photo.alt = thumb.alt;
    main.style.setProperty('--backdrop', 'url("' + thumb.src + '")');
    main.querySelector('.photo-kind span').textContent = choices[current].dataset.kind;
    if (viewer.open) showLarge();
  }

  select(0);
  choices.forEach((button, index) => button.addEventListener('click', () => select(index)));
  main.addEventListener('click', () => {
    viewer.showModal();
    showLarge();
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.photo-prev').addEventListener('click', () => select(current - 1));
  viewer.querySelector('.photo-next').addEventListener('click', () => select(current + 1));
  viewer.querySelectorAll('[data-zoom]').forEach(button => {
    button.addEventListener('click', () => sizePhoto(level + Number(button.dataset.zoom)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') select(current + 1);
    else if (event.key === 'ArrowLeft') select(current - 1);
    else if (event.key === '+' || event.key === '=') sizePhoto(level + 1);
    else if (event.key === '-') sizePhoto(level - 1);
    else return;
    event.preventDefault();
  });

  large.addEventListener('load', () => sizePhoto(0));
  window.addEventListener('resize', () => sizePhoto(level));
  // Touch uses native scrolling. Allow mouse drag to pan a magnified photo too.
  large.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.pointerType !== 'mouse') return;
    drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop, moved: false };
    large.setPointerCapture(event.pointerId);
  });
  large.addEventListener('pointermove', event => {
    if (!drag || !level || !event.buttons) return;
    const dx = drag.x - event.clientX;
    const dy = drag.y - event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    viewport.scrollLeft = drag.left + dx;
    viewport.scrollTop = drag.top + dy;
  });
  large.addEventListener('pointercancel', () => { drag = null; });
  large.addEventListener('click', event => {
    const moved = drag?.moved;
    drag = null;
    if (moved) return;
    const rect = large.getBoundingClientRect();
    sizePhoto(level ? 0 : 2, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  viewport.addEventListener('click', event => { if (event.target === viewport) viewer.close(); });
}

initProductGallery();
