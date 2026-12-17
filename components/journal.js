import { signal } from '../lib/reactive.js';

export function mount(el, ctx) {
  const { state, copy } = ctx;
  const journalCopy = copy.journal;

  const expanded = signal(new Set());

  const header = document.createElement('h2');
  header.className = 'journal__header';
  header.textContent = journalCopy.headline;
  el.appendChild(header);

  for (const paragraph of journalCopy.body) {
    const p = document.createElement('p');
    p.className = 'journal__intro';
    p.textContent = paragraph;
    el.appendChild(p);
  }

  const container = document.createElement('div');
  container.className = 'journal__accordion';

  journalCopy.items.forEach((item, index) => {
    const parts = item.split(' | ');
    const date = parts[0].trim();
    const title = parts[1].trim();
    const content = parts.slice(2).join(' | ').trim();

    const entry = document.createElement('div');
    entry.className = 'journal__entry';

    const toggle = document.createElement('button');
    toggle.className = 'journal__toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', `journal-content-${index}`);

    const dateEl = document.createElement('span');
    dateEl.className = 'journal__date';
    dateEl.textContent = date;

    const titleEl = document.createElement('span');
    titleEl.className = 'journal__title';
    titleEl.textContent = title;

    const chevron = document.createElement('span');
    chevron.className = 'journal__chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▸';

    toggle.appendChild(dateEl);
    toggle.appendChild(titleEl);
    toggle.appendChild(chevron);

    const panel = document.createElement('div');
    panel.className = 'journal__panel';
    panel.id = `journal-content-${index}`;
    panel.setAttribute('hidden', '');
    panel.setAttribute('aria-live', 'polite');

    const contentEl = document.createElement('p');
    contentEl.className = 'journal__content';
    contentEl.textContent = content;
    panel.appendChild(contentEl);

    entry.appendChild(toggle);
    entry.appendChild(panel);
    container.appendChild(entry);

    toggle.addEventListener('click', () => {
      const current = expanded.value;
      const newSet = new Set(current);

      if (newSet.has(index)) {
        newSet.delete(index);
        toggle.setAttribute('aria-expanded', 'false');
        panel.setAttribute('hidden', '');
        chevron.classList.remove('journal__chevron--open');
      } else {
        newSet.add(index);
        toggle.setAttribute('aria-expanded', 'true');
        panel.removeAttribute('hidden');
        chevron.classList.add('journal__chevron--open');
      }

      expanded.value = newSet;
    });
  });

  el.appendChild(container);
}
