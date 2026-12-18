import { node } from '../lib/dom.js';

export function mount(el, { copy, facts, signal, effect }) {
  const numbers = Object.entries(facts).find(([key]) => key.startsWith('numbers_as_of_'))?.[1] || {};
  el.replaceChildren();
  const heading = node('h3', '', copy.notes.headline); heading.id = 'notes-heading';
  el.append(node('p', 'eyebrow', 'RESEARCH / PAPER MONEY'), heading, node('p', 'muted', copy.notes.body[0]));
  const mode = signal('scanner');
  const group = node('div', 'filter-bar');
  group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Market notebook view');
  const buttons = ['scanner', 'replay'].map(value => {
    const button = node('button', 'filter-button', value === 'scanner' ? 'Scanner' : 'Replay');
    button.type = 'button'; button.addEventListener('click', () => { mode.value = value; });
    group.append(button); return { button, value };
  });
  const panel = node('div', 'notes-panel'); panel.setAttribute('aria-live', 'polite');
  el.append(group, panel);
  effect(() => {
    const current = mode.value;
    buttons.forEach(({ button, value }) => button.setAttribute('aria-pressed', String(value === current)));
    panel.replaceChildren();
    if (current === 'scanner') {
      const stats = node('dl', 'notes-stats');
      [[numbers.stocks_screened_latest, 'Stocks screened'], [numbers.stocks_that_met_every_check_latest, 'Met every check']].forEach(([number, label]) => {
        const row = node('div'); row.append(node('dt', '', label), node('dd', '', Number(number).toLocaleString('en-US'))); stats.append(row);
      });
      panel.append(stats, node('p', 'small muted', 'Recorded notebook run. Paper money only.'));
    } else panel.append(node('p', 'muted', 'The 5-year historical replay is still waiting.'));
  });
  if (copy.sky) {
    const sky = node('details', 'sky-note');
    sky.append(node('summary', '', 'Also watching the sky'), node('p', 'small muted', copy.sky.body.join(' ')));
    el.append(sky);
  }
}
