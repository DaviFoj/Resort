import anime from 'animejs/lib/anime.es.js';
import { duration, motionState } from '../utils/motion.js';
import { qs, qsa } from '../utils/dom.js';

export function initExperienceFilters() {
  const container = qs('#experience-grid');
  const buttons = qsa('[data-filter]');
  let busy = false;

  buttons.forEach((button) => button.addEventListener('click', () => {
    if (busy || button.classList.contains('is-active')) return;
    busy = true;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const filter = button.dataset.filter;
    const cards = qsa('.experience-card', container);
    const visible = cards.filter((card) => filter === 'all' || card.dataset.category.split(' ').includes(filter));
    const apply = () => {
      cards.forEach((card) => { card.hidden = !visible.includes(card); });
      anime({ targets: visible, opacity: [0, 1], translateY: motionState.reduced ? 0 : [22, 0], scale: motionState.reduced ? 1 : [.98, 1], delay: anime.stagger(duration(45)), duration: duration(450), easing: 'easeOutExpo', complete: () => { busy = false; } });
      container.setAttribute('aria-label', `${visible.length} experiências exibidas`);
    };
    if (motionState.reduced) apply();
    else anime({ targets: cards.filter((card) => !card.hidden), opacity: 0, scale: .98, duration: 180, easing: 'easeInQuad', complete: apply });
  }));
}
