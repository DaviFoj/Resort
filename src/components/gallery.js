import anime from 'animejs/lib/anime.es.js';
import { gallery } from '../data/content.js';
import { duration, motionState } from '../utils/motion.js';
import { getFocusable, qs, qsa, trapFocus } from '../utils/dom.js';

export function initGallery() {
  const grid = qs('#gallery-grid');
  const filterButtons = qsa('[data-gallery-filter]');
  const lightbox = qs('#lightbox');
  const lightboxImage = qs('#lightbox-image');
  const caption = qs('#lightbox-caption');
  const count = qs('#lightbox-count');
  let activeIndexes = gallery.map((_, index) => index);
  let current = 0;
  let previousFocus;

  const updateLightbox = (animate = true) => {
    const item = gallery[current];
    const place = activeIndexes.indexOf(current) + 1;
    const swap = () => {
      lightboxImage.src = item.image;
      lightboxImage.alt = item.alt;
      caption.textContent = `${item.category} — ${item.caption}`;
      count.textContent = `${String(place).padStart(2, '0')} / ${String(activeIndexes.length).padStart(2, '0')}`;
      if (animate) anime({ targets: [lightboxImage, caption], opacity: [0, 1], scale: motionState.reduced ? 1 : [.985, 1], duration: duration(420), easing: 'easeOutQuad' });
    };
    if (animate && !motionState.reduced) anime({ targets: [lightboxImage, caption], opacity: 0, duration: 150, easing: 'linear', complete: swap });
    else swap();
  };

  const open = (index, opener) => {
    current = index;
    previousFocus = opener;
    lightbox.showModal();
    document.body.classList.add('is-locked');
    updateLightbox(false);
    anime({ targets: lightbox, opacity: [0, 1], duration: duration(300), easing: 'easeOutQuad' });
    qs('.lightbox__close').focus();
  };

  const close = () => {
    anime({ targets: lightbox, opacity: [1, 0], duration: duration(220), easing: 'easeInQuad', complete: () => {
      lightbox.close();
      document.body.classList.remove('is-locked');
      previousFocus?.focus();
    }});
  };

  const move = (direction) => {
    const position = activeIndexes.indexOf(current);
    current = activeIndexes[(position + direction + activeIndexes.length) % activeIndexes.length];
    updateLightbox();
  };

  grid.addEventListener('click', (event) => {
    const item = event.target.closest('[data-gallery-index]');
    if (item) open(Number(item.dataset.galleryIndex), item);
  });
  qs('.lightbox__close').addEventListener('click', close);
  qs('.lightbox__nav--prev').addEventListener('click', () => move(-1));
  qs('.lightbox__nav--next').addEventListener('click', () => move(1));
  lightbox.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
    trapFocus(event, lightbox);
  });

  filterButtons.forEach((button) => button.addEventListener('click', () => {
    if (button.classList.contains('is-active')) return;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const filter = button.dataset.galleryFilter;
    const items = qsa('.gallery-item', grid);
    const visible = items.filter((item) => filter === 'Todos' || item.dataset.category === filter);
    activeIndexes = visible.map((item) => Number(item.dataset.galleryIndex));
    const show = () => {
      items.forEach((item) => { item.hidden = !visible.includes(item); });
      anime({ targets: visible, opacity: [0, 1], scale: motionState.reduced ? 1 : [.97, 1], delay: anime.stagger(duration(35)), duration: duration(400), easing: 'easeOutExpo' });
    };
    if (motionState.reduced) show();
    else anime({ targets: items.filter((item) => !item.hidden), opacity: 0, duration: 160, easing: 'linear', complete: show });
  }));
}
