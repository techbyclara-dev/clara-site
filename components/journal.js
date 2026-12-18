import { node } from '../lib/dom.js';

export function mount(el, { copy }) {
  el.replaceChildren();
  el.append(node('p', 'muted journal-intro', copy.journal.body.join(' ')));
  copy.journal.items.forEach(item => {
    const [date, title, ...body] = item.split(' | ');
    const entry = node('details', 'journal-entry');
    const summary = node('summary');
    const time = node('time', 'mono', date);
    time.dateTime = date;
    summary.append(time, node('span', 'journal-title', title), node('span', 'journal-expand', '+'));
    summary.lastChild.setAttribute('aria-hidden', 'true');
    entry.append(summary, node('p', '', body.join(' | ')));
    el.append(entry);
  });
}
