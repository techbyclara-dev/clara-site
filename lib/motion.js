// Progressive scroll reveals and one-shot counters, with live motion preferences.
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function reveal(selector, options = {}) {
  const elements = [...document.querySelectorAll(selector)];
  const className = options.className ?? 'revealed';
  if (!elements.length) return () => {};
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add(className));
    return () => {};
  }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const show = el => { el.classList.remove('reveal-pending'); el.classList.add(className); };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
    });
  }, { threshold: options.threshold ?? .1, rootMargin: options.rootMargin ?? '0px 0px -20px 0px' });
  elements.forEach(el => { el.classList.add('reveal-pending'); observer.observe(el); });
  function onMotionChange() {
    if (media.matches) { elements.forEach(show); observer.disconnect(); }
  }
  media.addEventListener('change', onMotionChange);
  return () => { observer.disconnect(); media.removeEventListener('change', onMotionChange); elements.forEach(show); };
}

export function countUp(element, target, options = {}) {
  const format = options.format ?? (n => n.toLocaleString('en-US'));
  const duration = options.duration ?? 1500;
  if (prefersReducedMotion() || duration <= 0) { element.textContent = format(target); return () => {}; }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let start = null, frame = 0;
  function finish() {
    cancelAnimationFrame(frame); element.textContent = format(target);
    media.removeEventListener('change', onMotionChange);
  }
  function onMotionChange() { if (media.matches) finish(); }
  function step(timestamp) {
    if (start === null) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    element.textContent = format(Math.floor((1 - Math.pow(1 - progress, 3)) * target));
    if (progress < 1) frame = requestAnimationFrame(step);
    else finish();
  }
  media.addEventListener('change', onMotionChange);
  frame = requestAnimationFrame(step);
  return finish;
}
