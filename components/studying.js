import { countUp } from '../lib/motion.js';
import { node } from '../lib/dom.js';

export function mount(el, { copy, facts }) {
  const [snapshot, numbers] = Object.entries(facts).find(([key]) => key.startsWith('numbers_as_of_')) || ['', {}];
  el.replaceChildren();
  el.append(node('p', 'section-lead', copy.studying.body[0]));
  const stats = node('div', 'study-stats');
  stats.dataset.reveal = '';
  const counters = [
    ['Fact-checked cards', numbers.fact_checked_study_cards],
    ['Library sources', numbers.library_sources],
    ['Passages to explore', numbers.library_passages]
  ].map(([label, rawValue]) => {
    const value = Number(rawValue) || 0;
    const card = node('div', 'study-stat');
    const number = node('span', 'study-number', value.toLocaleString('en-US'));
    number.setAttribute('aria-hidden', 'true');
    const accessible = node('span', 'sr-only', `${value.toLocaleString('en-US')} ${label}`);
    const caption = node('span', 'study-label', label);
    caption.setAttribute('aria-hidden', 'true');
    card.append(number, caption, accessible); stats.append(card);
    return { number, value };
  });
  el.append(stats);
  const asOf = snapshot.replace('numbers_as_of_', '').replaceAll('_', '-');
  el.append(node('p', 'snapshot mono', `Notebook snapshot · ${asOf} · ${numbers.public_study_topics_through_review} topics reviewed`));
  const topics = node('ul', 'topic-list');
  copy.studying.items.forEach(topic => topics.append(node('li', 'tag', topic)));
  el.append(topics);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        counters.forEach(({ number, value }) => countUp(number, value, { duration: 1350 }));
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(stats);
  }
}
