// lib/motion.js
// Scroll reveal and count-up animations.
// Respects prefers-reduced-motion. No dependencies.

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function formatNumber(n) {
  return n.toLocaleString('en-US');
}

/**
 * Scroll reveal: add a class when elements enter the viewport.
 * @param {string} selector - CSS selector for elements to reveal
 * @param {object} options - { threshold, rootMargin, className }
 * @returns {function} cleanup function
 */
function reveal(selector, options = {}) {
  const threshold = options.threshold ?? 0.15;
  const rootMargin = options.rootMargin ?? '0px 0px -50px 0px';
  const className = options.className ?? 'revealed';

  const elements = document.querySelectorAll(selector);
  if (elements.length === 0) return () => {};

  if (prefersReducedMotion()) {
    elements.forEach(el => el.classList.add(className));
    return () => {
      elements.forEach(el => el.classList.remove(className));
    };
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add(className);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold, rootMargin });

  elements.forEach(el => observer.observe(el));

  return () => {
    observer.disconnect();
  };
}

/**
 * Count up a number in an element.
 * @param {HTMLElement} element - Element to update
 * @param {number} target - Final number
 * @param {object} options - { duration, format }
 * @returns {function} cleanup function
 */
function countUp(element, target, options = {}) {
  const duration = options.duration ?? 1500;
  const format = options.format ?? formatNumber;

  if (prefersReducedMotion()) {
    element.textContent = format(target);
    return () => {};
  }

  let start = null;
  let rafId = null;

  function step(timestamp) {
    if (start === null) start = timestamp;
    const elapsed = timestamp - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutCubic(progress);
    const current = Math.floor(eased * target);
    element.textContent = format(current);
    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    }
  }

  rafId = requestAnimationFrame(step);

  return () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
  };
}

export { prefersReducedMotion, reveal, countUp };
