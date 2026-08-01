export const motionState = {
  media: window.matchMedia('(prefers-reduced-motion: reduce)'),
  manual: false,
  get reduced() {
    return this.media.matches || this.manual;
  }
};

export function setManualMotionReduction(value) {
  motionState.manual = value;
  document.documentElement.classList.toggle('reduce-motion', value);
  document.dispatchEvent(new CustomEvent('motion-preference-change', { detail: { reduced: motionState.reduced } }));
}

export const duration = (value) => motionState.reduced ? 1 : value;

export function onPageVisible(callback) {
  const handler = () => callback(!document.hidden);
  document.addEventListener('visibilitychange', handler);
  return () => document.removeEventListener('visibilitychange', handler);
}
