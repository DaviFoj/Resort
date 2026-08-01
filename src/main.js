import './styles/base.css';
import './styles/components.css';
import './styles/responsive.css';
import { applyGlobalAssets, renderExperiences, renderGallery, renderSuites, setImageFallbacks } from './components/render.js';
import { initNavigation } from './components/navigation.js';
import { initModal } from './components/modal.js';
import { initExperienceFilters } from './components/experiences.js';
import { initGallery } from './components/gallery.js';
import { initTestimonials } from './components/testimonials.js';
import { initBookingForm } from './components/form.js';
import { initUI } from './components/ui.js';
import { initAmbientMotion, initScrollAnimations, initStory, playHeroIntro, runPreloader } from './animations/index.js';

document.body.classList.add('is-locked');
applyGlobalAssets();
renderSuites();
renderExperiences();
renderGallery();
setImageFallbacks();

initNavigation();
initModal();
initExperienceFilters();
initGallery();
initTestimonials();
const showToast = initUI();
initBookingForm(showToast);
initScrollAnimations();
initStory();
initAmbientMotion();

runPreloader().then(playHeroIntro).catch(() => {
  document.querySelector('#preloader')?.remove();
  document.body.classList.remove('is-locked');
  playHeroIntro();
});
