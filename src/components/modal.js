import anime from 'animejs/lib/anime.es.js';
import { duration } from '../utils/motion.js';
import { getFocusable, qs, qsa, trapFocus } from '../utils/dom.js';

export function initModal() {
  const modal = qs('#tasting-menu');
  const openers = qsa('[data-open-modal="tasting-menu"]');
  const close = qs('.modal__close', modal);
  let previousFocus;
  let closing = false;

  const closeModal = () => {
    if (!modal.open || closing) return;
    closing = true;
    anime({ targets: '.modal__shell', opacity: [1, 0], translateY: [0, 24], duration: duration(260), easing: 'easeInQuad', complete: () => {
      modal.close();
      document.body.classList.remove('is-locked');
      closing = false;
      previousFocus?.focus();
    }});
  };

  const openModal = (opener) => {
    previousFocus = opener;
    modal.showModal();
    document.body.classList.add('is-locked');
    anime({ targets: '.modal__shell', opacity: [0, 1], translateY: [30, 0], duration: duration(520), easing: 'easeOutExpo' });
    getFocusable(modal)[0]?.focus();
  };

  openers.forEach((opener) => opener.addEventListener('click', () => openModal(opener)));
  close.addEventListener('click', closeModal);
  modal.addEventListener('cancel', (event) => { event.preventDefault(); closeModal(); });
  modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  modal.addEventListener('keydown', (event) => trapFocus(event, modal));
}
