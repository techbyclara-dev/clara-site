import { node, localPath } from '../lib/dom.js';

export function mount(el, { workshop, facts, state, effect }) {
  el.replaceChildren();
  workshop.forEach(project => {
    const card = node('article', 'project-card');
    card.dataset.reveal = '';
    const visual = node('figure', 'project-visual');
    const imagePath = localPath(project.thumbnail);
    if (imagePath) {
      const image = node('img');
      image.src = imagePath;
      image.alt = project.alt || `${project.title} project illustration`;
      image.width = 960; image.height = 640;
      image.loading = 'lazy'; image.decoding = 'async';
      visual.append(image);
    } else {
      visual.classList.add('project-visual-fallback');
      visual.append(node('span', 'mono', '{ build · test · learn }'));
    }
    visual.append(node('figcaption', 'visual-caption', project.thumbnail_caption || 'From the workshop'));
    const body = node('div', 'project-body');
    const meta = node('div', 'project-meta');
    meta.append(node('span', 'tag', project.tech), node('span', 'verdict', `Verdict: ${project.verdict}`));
    const heading = node('h3', '', project.title);
    body.append(meta, heading, node('p', 'muted', project.summary));
    const metrics = node('ul', 'project-metrics');
    (project.metrics || []).forEach(metric => metrics.append(node('li', '', metric)));
    body.append(metrics);
    const href = localPath(project.href);
    if (href) {
      const link = node('a', 'text-link', 'Read the write-up');
      link.href = href;
      link.setAttribute('aria-label', `Read the write-up: ${project.title}`);
      body.append(link);
    }
    card.append(visual, body); el.append(card);
  });
  if (!workshop.length) el.append(node('p', 'muted', 'The next write-up is still on the bench.'));

  const filters = document.getElementById('project-filters');
  const grid = document.getElementById('project-cards');
  filters.replaceChildren(); grid.replaceChildren();
  const buttons = ['all', 'active', 'research', 'waiting'].map(filter => {
    const button = node('button', 'filter-button', filter[0].toUpperCase() + filter.slice(1));
    button.type = 'button';
    button.addEventListener('click', () => { state.projectFilter.value = filter; });
    filters.append(button);
    return { button, filter };
  });
  const cards = facts.projects.map(project => {
    const card = node('article', 'bench-card');
    card.dataset.reveal = '';
    const category = project.category || 'research';
    card.append(node('span', 'tag', project.tech || 'EXPERIMENT'), node('h4', '', project.name), node('p', 'muted', project.summary), node('p', 'bench-status', project.status));
    grid.append(card);
    return { card, category };
  });
  effect(() => {
    const filter = state.projectFilter.value;
    cards.forEach(({ card, category }) => { card.hidden = filter !== 'all' && category !== filter; });
    buttons.forEach(({ button, filter: value }) => button.setAttribute('aria-pressed', String(value === filter)));
  });
}
