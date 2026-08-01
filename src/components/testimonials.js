import anime from 'animejs/lib/anime.es.js';
import { testimonials } from '../data/content.js';
import { duration, motionState, onPageVisible } from '../utils/motion.js';
import { qs } from '../utils/dom.js';

export function initTestimonials() {
  const region = qs('.testimonial');
  const content = qs('#testimonial-content');
  const counter = qs('#testimonial-count');
  const pause = qs('#testimonial-pause');
  let index = 0;
  let paused = false;
  let hovered = false;
  let focused = false;
  let visible = true;
  let timer;

  const markup = (item) => `<blockquote>“${item.quote}”</blockquote><div class="guest"><strong>${item.name}</strong><span>${item.country} · ${item.stay}</span><span aria-label="${item.rating} de 5 estrelas">${'★'.repeat(item.rating)}</span></div>`;
  const schedule = () => {
    clearTimeout(timer);
    if (!paused && !hovered && !focused && visible && !motionState.reduced) timer = setTimeout(() => change(1), 6500);
  };
  const render = () => {
    content.innerHTML = markup(testimonials[index]);
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(testimonials.length).padStart(2, '0')}`;
    anime({ targets: content.children, opacity: [0, 1], translateY: motionState.reduced ? 0 : [18, 0], delay: anime.stagger(duration(70)), duration: duration(480), easing: 'easeOutExpo' });
    schedule();
  };
  const change = (direction) => {
    const next = (index + direction + testimonials.length) % testimonials.length;
    anime({ targets: content, opacity: [1, 0], translateX: motionState.reduced ? 0 : [0, direction * -18], duration: duration(190), easing: 'easeInQuad', complete: () => { index = next; content.style.transform = ''; render(); } });
  };

  qs('#testimonial-prev').addEventListener('click', () => change(-1));
  qs('#testimonial-next').addEventListener('click', () => change(1));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-label', paused ? 'Retomar reprodução' : 'Pausar reprodução');
    pause.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
    schedule();
  });
  region.addEventListener('pointerenter', () => { hovered = true; schedule(); });
  region.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  region.addEventListener('focusin', () => { focused = true; schedule(); });
  region.addEventListener('focusout', (event) => { if (!region.contains(event.relatedTarget)) { focused = false; schedule(); } });
  onPageVisible((isVisible) => { visible = isVisible; schedule(); });
  document.addEventListener('motion-preference-change', schedule);
  render();
}
