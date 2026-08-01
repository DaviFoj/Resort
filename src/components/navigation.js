import anime from 'animejs/lib/anime.es.js';
import { duration, motionState } from '../utils/motion.js';
import { qs, qsa, trapFocus } from '../utils/dom.js';

export function initNavigation() {
  const header = qs('#site-header');
  const toggle = qs('.menu-toggle');
  const menu = qs('#mobile-menu');
  const links = qsa('a[href^="#"]');
  let open = false;
  let lastFocused = null;

  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const closeMenu = (restoreFocus = false) => {
    if (!open) return;
    open = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    anime({ targets: menu, opacity: 0, duration: duration(320), easing: 'easeOutQuad', complete: () => { menu.style.visibility = 'hidden'; } });
    if (restoreFocus && lastFocused) lastFocused.focus();
  };

  const openMenu = () => {
    open = true;
    lastFocused = document.activeElement;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    menu.setAttribute('aria-hidden', 'false');
    menu.style.visibility = 'visible';
    document.body.classList.add('is-locked');
    anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: menu, opacity: [0, 1], duration: duration(400) })
      .add({ targets: qsa('nav a', menu), opacity: [0, 1], translateY: [24, 0], delay: anime.stagger(duration(55)), duration: duration(500) }, '-=250');
    if (!motionState.reduced) setTimeout(() => qs('nav a', menu)?.focus(), 260);
    else qs('nav a', menu)?.focus();
  };

  toggle.addEventListener('click', () => open ? closeMenu(true) : openMenu());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) closeMenu(true);
    if (open) trapFocus(event, menu);
  });
  links.forEach((link) => link.addEventListener('click', () => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;
    if (open) closeMenu();
  }));

  return () => window.removeEventListener('scroll', updateHeader);
}
