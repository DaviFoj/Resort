import anime from 'animejs/lib/anime.es.js';
import { suites } from '../data/content.js';
import { duration, motionState } from '../utils/motion.js';
import { qs, qsa } from '../utils/dom.js';

const formatDateInput = (date) => date.toISOString().slice(0, 10);

export function initBookingForm(showToast) {
  const form = qs('#booking-form');
  const checkin = qs('#checkin');
  const checkout = qs('#checkout');
  const guests = qs('#guests');
  const room = qs('#room');
  const results = qs('#booking-results');
  const submit = qs('.booking-submit');
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  checkin.min = formatDateInput(tomorrow);
  checkout.min = formatDateInput(tomorrow);

  const setError = (input, message) => {
    const field = input.closest('.field');
    field.classList.toggle('has-error', Boolean(message));
    qs('.field-error', field).textContent = message;
    input.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) input.setAttribute('aria-describedby', `${input.id}-error`);
    else input.removeAttribute('aria-describedby');
  };

  const validate = () => {
    let valid = true;
    setError(checkin, ''); setError(checkout, ''); setError(guests, '');
    if (!checkin.value) { setError(checkin, 'Escolha a data de chegada.'); valid = false; }
    if (!checkout.value) { setError(checkout, 'Escolha a data de saída.'); valid = false; }
    if (!guests.value) { setError(guests, 'Informe o número de hóspedes.'); valid = false; }
    if (checkin.value && checkout.value && checkout.value <= checkin.value) { setError(checkout, 'A saída deve ser após a chegada.'); valid = false; }
    return valid;
  };

  checkin.addEventListener('change', () => {
    const minimum = new Date(`${checkin.value}T12:00:00`);
    minimum.setDate(minimum.getDate() + 1);
    checkout.min = formatDateInput(minimum);
    if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
    setError(checkin, '');
  });
  [checkout, guests].forEach((input) => input.addEventListener('change', () => setError(input, '')));

  qsa('[data-select-room]').forEach((button) => button.addEventListener('click', () => {
    room.value = button.dataset.selectRoom;
    qs('#disponibilidade').scrollIntoView({ behavior: motionState.reduced ? 'auto' : 'smooth' });
    setTimeout(() => checkin.focus(), motionState.reduced ? 0 : 650);
  }));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      showToast('Revise os campos destacados para continuar.', false);
      return;
    }
    submit.disabled = true;
    submit.classList.add('is-loading');
    submit.setAttribute('aria-label', 'Consultando disponibilidade');
    const wait = motionState.reduced ? 20 : 950;
    setTimeout(() => {
      const selected = room.value === 'all' ? suites[0] : suites.find((suite) => suite.slug === room.value) || suites[0];
      const nights = Math.max(1, Math.round((new Date(`${checkout.value}T12:00:00`) - new Date(`${checkin.value}T12:00:00`)) / 86400000));
      results.innerHTML = `<div class="results-heading"><h3>Encontramos um refúgio para você.</h3><p>${nights} ${nights === 1 ? 'noite' : 'noites'} · ${guests.value} ${guests.value === '1' ? 'hóspede' : 'hóspedes'} · Valores demonstrativos</p></div><article class="result-card"><img src="${selected.image}" alt="${selected.name}" /><div><h4>${selected.name}</h4><p>${selected.description}</p><div class="result-card__benefits"><span>Café da manhã incluído</span><span>Transfer cortesia</span><span>Cancelamento flexível</span></div></div><div class="result-card__price"><small>Por noite, a partir de</small><strong>${selected.price}</strong><button class="button button--ink" type="button" data-demo-reserve><span>Solicitar reserva</span></button></div></article>`;
      results.hidden = false;
      submit.disabled = false;
      submit.classList.remove('is-loading');
      submit.removeAttribute('aria-label');
      anime({ targets: results, opacity: [0, 1], translateY: motionState.reduced ? 0 : [20, 0], duration: duration(550), easing: 'easeOutExpo' });
      qs('[data-demo-reserve]', results).addEventListener('click', () => showToast('Solicitação demonstrativa registrada. Nosso concierge entraria em contato.', true));
      showToast('Disponibilidade simulada encontrada.', true);
    }, wait);
  });
}
