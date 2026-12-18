import { node } from '../lib/dom.js';

export function mount(el, { flagship }) {
  document.getElementById('flagship-heading').textContent = flagship.title;
  document.getElementById('flagship-status').textContent = flagship.status;
  document.getElementById('flagship-summary').textContent = flagship.summary;
  const total = Math.max(0, Math.floor(Number(flagship.parts) || 0));
  const done = Math.min(total, Math.max(0, Math.floor(Number(flagship.parts_done) || 0)));
  el.replaceChildren();
  const progressLabel = node('div', 'build-progress-label');
  progressLabel.append(node('span', 'mono', 'BUILD PROGRESS'), node('strong', '', `${done} / ${total} parts`));
  const progress = node('progress', 'build-progress');
  progress.max = total || 1; progress.value = done;
  progress.setAttribute('aria-label', `${done} of ${total} build parts complete`);
  const list = node('ol', 'roadmap');
  (flagship.roadmap || []).forEach(item => {
    const row = node('li', item.done ? 'is-done' : '');
    const marker = node('span', 'roadmap-marker', item.done ? '✓' : '');
    marker.setAttribute('aria-hidden', 'true');
    row.append(marker, node('span', '', item.step), node('span', 'roadmap-state', item.done ? 'Done' : 'Planned'));
    list.append(row);
  });
  el.append(progressLabel, progress, list);
}
