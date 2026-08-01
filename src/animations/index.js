import anime from 'animejs/lib/anime.es.js';
import { assets } from '../data/content.js';
import { duration, motionState, onPageVisible } from '../utils/motion.js';
import { preloadImage, qs, qsa } from '../utils/dom.js';

export async function runPreloader() {
  const preloader = qs('#preloader');
  const progress = qs('#load-progress');
  const percent = qs('#load-percent');
  const state = { value: 0 };
  const mediaReady = Promise.race([preloadImage(assets.hero), new Promise((resolve) => setTimeout(resolve, 1800))]);
  const progressReady = new Promise((resolve) => anime({
    targets: state, value: 100, round: 1, duration: duration(1350), easing: 'easeOutQuart',
    update: () => { progress.style.transform = `scaleX(${state.value / 100})`; percent.textContent = `${state.value}%`; }, complete: () => resolve()
  }));
  await Promise.all([mediaReady, progressReady]);
  await new Promise((resolve) => anime({ targets: preloader, translateY: ['0%', '-100%'], duration: duration(850), easing: 'easeInOutExpo', complete: () => resolve() }));
  preloader.hidden = true;
  document.body.classList.remove('is-locked');
}

export function playHeroIntro() {
  if (motionState.reduced) return;
  anime.timeline({ easing: 'easeOutExpo' })
    .add({ targets: '.site-header > *', opacity: [0, 1], translateY: [-18, 0], delay: anime.stagger(55), duration: 650 })
    .add({ targets: '.hero__eyebrow', opacity: [0, 1], translateY: [16, 0], duration: 520 }, '-=420')
    .add({ targets: '.hero-word', translateY: ['115%', '0%'], rotate: [2, 0], delay: anime.stagger(80), duration: 950 }, '-=420')
    .add({ targets: '.hero__lower > *, .hero__award, .hero__scroll', opacity: [0, 1], translateY: [22, 0], delay: anime.stagger(70), duration: 650 }, '-=580');
}

export function initScrollAnimations() {
  const reveals = qsa('.reveal, .reveal-media, .reveal-card');
  if (!motionState.reduced) anime.set(reveals, { opacity: 0, translateY: 28 });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const targets = entry.target.classList.contains('reveal-card') ? entry.target : qsa('.reveal-card', entry.target).length ? qsa('.reveal-card', entry.target) : entry.target;
      anime({ targets, opacity: [0, 1], translateY: motionState.reduced ? 0 : [28, 0], duration: duration(780), delay: Array.isArray(targets) ? anime.stagger(duration(65)) : 0, easing: 'easeOutExpo' });
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  reveals.forEach((element) => observer.observe(element));

  const stats = qs('.stats');
  const statsObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    qsa('[data-count]', stats).forEach((element) => {
      const state = { value: 0 };
      anime({ targets: state, value: Number(element.dataset.count), round: 1, duration: duration(1500), easing: 'easeOutExpo', update: () => { element.textContent = state.value; } });
    });
    statsObserver.disconnect();
  }, { threshold: .45 });
  statsObserver.observe(stats);
}

export function initStory() {
  const image = qs('#story-image');
  const chapters = qsa('.story-chapter');
  const backgrounds = ['#123b37', '#0c4548', '#172c31'];
  let active = 0;
  const show = (index) => {
    if (index === active) return;
    active = index;
    chapters.forEach((chapter, chapterIndex) => chapter.classList.toggle('is-current', chapterIndex === index));
    const swap = () => { image.src = assets.story[index]; anime({ targets: image, opacity: [0, 1], scale: motionState.reduced ? 1 : [1.035, 1], duration: duration(700), easing: 'easeOutQuad' }); };
    if (motionState.reduced) swap();
    else anime({ targets: image, opacity: 0, scale: 1.025, duration: 260, easing: 'easeInQuad', complete: swap });
    anime({ targets: '.story__chapters', backgroundColor: backgrounds[index], duration: duration(600), easing: 'linear' });
  };
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) show(Number(entry.target.dataset.story));
  }), { threshold: .55 });
  chapters.forEach((chapter) => observer.observe(chapter));
}

export function initAmbientMotion() {
  if (motionState.reduced) return;
  const seal = anime({ targets: '.seal svg', rotate: '1turn', duration: 28000, easing: 'linear', loop: true });
  const orbs = anime({ targets: '.hero__orb', translateY: [0, -16], scale: [1, 1.025], direction: 'alternate', duration: 7000, delay: anime.stagger(900), easing: 'easeInOutSine', loop: true });
  onPageVisible((visible) => { if (visible) { seal.play(); orbs.play(); } else { seal.pause(); orbs.pause(); } });

  const hero = qs('.hero'); const media = qs('.hero__media'); let ticking = false;
  const update = () => {
    const y = Math.min(window.scrollY, hero.offsetHeight);
    media.style.transform = `scale(1.04) translate3d(0, ${y * .08}px, 0)`;
    qs('.hero__content').style.transform = `translate3d(0, ${y * .025}px, 0)`;
    ticking = false;
  };
  const onScroll = () => { if (!ticking && !document.hidden) { requestAnimationFrame(update); ticking = true; } };
  window.addEventListener('scroll', onScroll, { passive: true });
}
