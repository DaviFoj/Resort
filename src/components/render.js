import { assets, experiences, gallery, suites } from '../data/content.js';
import { qs } from '../utils/dom.js';

const image = (source, alt, eager = false) => `<img src="${source}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;

export function applyGlobalAssets() {
  qs('.hero__media').style.setProperty('--image', `url("${assets.hero}")`);
  qs('.final-cta__media').style.setProperty('--image', `url("${assets.hero}")`);
  qs('#intro-image').src = assets.intro;
  qs('#gastronomy-image').src = assets.dining;
  qs('#story-image').src = assets.story[0];
}

export function renderSuites() {
  qs('#suite-grid').innerHTML = suites.map((suite, index) => `
    <article class="suite-card ${suite.wide ? 'suite-card--wide' : ''} reveal-card" tabindex="0" data-room="${suite.slug}">
      <div class="suite-card__image">${image(suite.image, `${suite.name} no Aurora Maris`)}</div>
      <div class="suite-card__shade" aria-hidden="true"></div>
      <div class="suite-card__top"><span>${suite.size}</span><span>${suite.guests}</span></div>
      <div class="suite-card__content">
        <span class="suite-card__number">${String(index + 1).padStart(2, '0')} · ACOMODAÇÃO</span>
        <h3>${suite.name}</h3>
        <p class="suite-card__description">${suite.description}</p>
        <div class="suite-card__amenities">${suite.amenities.map((item) => `<span>${item}</span>`).join('')}</div>
        <div class="suite-card__footer">
          <div class="suite-card__price"><span>A partir de</span><strong>${suite.price}</strong> <small>/ noite</small></div>
          <button class="suite-card__link" type="button" data-select-room="${suite.slug}">Conhecer suíte ↗</button>
        </div>
      </div>
    </article>`).join('');
}

export function renderExperiences() {
  qs('#experience-grid').innerHTML = experiences.map((item) => `
    <article class="experience-card experience-card--${item.size} reveal-card" data-category="${item.category}" tabindex="0">
      <div class="experience-card__image">${image(item.image, item.title)}</div>
      <div class="experience-card__overlay" aria-hidden="true"></div>
      <span class="experience-card__time">${item.time}</span>
      <div class="experience-card__content"><span class="experience-card__category">${item.categoryLabel}</span><h3>${item.title}</h3><p>${item.description}</p></div>
      <span class="experience-card__arrow" aria-hidden="true">↗</span>
    </article>`).join('');
}

export function renderGallery() {
  const categories = ['Todos', ...new Set(gallery.map((item) => item.category))];
  qs('.gallery-filters').innerHTML = categories.map((category, index) => `
    <button class="filter-chip ${index === 0 ? 'is-active' : ''}" data-gallery-filter="${category}" aria-pressed="${index === 0}">${category}${index === 0 ? ` <span>${String(gallery.length).padStart(2, '0')}</span>` : ''}</button>`).join('');
  qs('#gallery-grid').innerHTML = gallery.map((item, index) => `
    <button class="gallery-item gallery-item--${item.shape} reveal-card" type="button" data-gallery-index="${index}" data-category="${item.category}" aria-label="Abrir imagem: ${item.caption}">
      ${image(item.image, item.alt)}
      <span class="gallery-item__meta"><span><span>${item.category}</span><strong>${item.caption}</strong></span><i aria-hidden="true">＋</i></span>
    </button>`).join('');
}

export function setImageFallbacks() {
  document.addEventListener('error', (event) => {
    if (!(event.target instanceof HTMLImageElement) || event.target.dataset.fallback) return;
    event.target.dataset.fallback = 'true';
    event.target.alt = `${event.target.alt} (imagem indisponível)`;
    event.target.src = assets.hero;
  }, true);
}
