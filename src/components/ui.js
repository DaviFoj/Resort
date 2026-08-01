import anime from 'animejs/lib/anime.es.js';
import { duration, motionState, setManualMotionReduction } from '../utils/motion.js';
import { qs, qsa } from '../utils/dom.js';

export function initUI() {
  const toast = qs('#toast');
  let toastTimer;
  const showToast = (message, positive = true) => {
    clearTimeout(toastTimer);
    qs('span', toast).textContent = positive ? '✓' : '!';
    qs('p', toast).textContent = message;
    anime.remove(toast);
    anime({ targets: toast, opacity: [0, 1], translateY: [25, 0], duration: duration(350), easing: 'easeOutExpo' });
    toastTimer = setTimeout(() => anime({ targets: toast, opacity: 0, translateY: 18, duration: duration(250), easing: 'easeInQuad' }), 4200);
  };

  const motionToggle = qs('#motion-toggle');
  motionToggle.checked = motionState.media.matches;
  motionToggle.addEventListener('change', () => setManualMotionReduction(motionToggle.checked));

  qs('.back-to-top').addEventListener('click', () => {
    if (motionState.reduced) window.scrollTo(0, 0);
    else anime({ targets: [document.documentElement, document.body], scrollTop: 0, duration: 900, easing: 'easeInOutQuart' });
  });

  qs('#newsletter-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = qs('#newsletter-email');
    if (!input.checkValidity()) { input.reportValidity(); return; }
    input.value = '';
    showToast('Cadastro demonstrativo concluído. Bem-vindo às Cartas do Aurora.');
  });

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cursor = qs('.cursor');
  if (finePointer.matches && !motionState.reduced) {
    let targetX = innerWidth / 2; let targetY = innerHeight / 2; let currentX = targetX; let currentY = targetY; let raf;
    const draw = () => { currentX += (targetX - currentX) * .18; currentY += (targetY - currentY) * .18; cursor.style.transform = `translate3d(${currentX - cursor.offsetWidth / 2}px, ${currentY - cursor.offsetHeight / 2}px, 0)`; raf = requestAnimationFrame(draw); };
    document.addEventListener('pointermove', (event) => { targetX = event.clientX; targetY = event.clientY; cursor.classList.add('is-visible'); }, { passive: true });
    document.addEventListener('pointerover', (event) => {
      cursor.classList.toggle('is-link', Boolean(event.target.closest('a, button, input, select')));
      cursor.classList.toggle('is-view', Boolean(event.target.closest('.gallery-item, .experience-card, .suite-card')));
    });
    draw();
    document.addEventListener('motion-preference-change', (event) => { if (event.detail.reduced) { cancelAnimationFrame(raf); cursor.remove(); } }, { once: true });
  }

  qsa('.suite-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (!finePointer.matches || motionState.reduced) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--y', `${event.clientY - rect.top}px`);
      const rotateX = ((event.clientY - rect.top) / rect.height - .5) * -2.2;
      const rotateY = ((event.clientX - rect.left) / rect.width - .5) * 2.2;
      card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }, { passive: true });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  qsa('a[href="#"]').forEach((link) => link.addEventListener('click', (event) => event.preventDefault()));
  return showToast;
}
