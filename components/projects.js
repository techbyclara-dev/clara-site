export function mount(el, ctx) {
  const { state, copy, effect } = ctx;
  const sectionCopy = copy.projects;

  const header = document.createElement('header');
  header.className = 'projects__header';

  const headline = document.createElement('h2');
  headline.className = 'projects__headline';
  headline.textContent = sectionCopy.headline;
  header.appendChild(headline);

  sectionCopy.body.forEach(p => {
    const para = document.createElement('p');
    para.className = 'projects__body';
    para.textContent = p;
    header.appendChild(para);
  });

  el.appendChild(header);

  const projects = [
    { id: 'phoenix', title: 'Phoenix', status: 'active', desc: 'Hobby rocketry, simulation first' },
    { id: 'sentry', title: 'Sentry', status: 'active', desc: 'Sky watch and tracking' },
    { id: 'watchtower', title: 'Watchtower', status: 'research', desc: 'Property sensors, local-first' },
    { id: 'stonks', title: 'Stonks', status: 'waiting', desc: 'Paper-money market notebook' },
    { id: 'study', title: 'Study Notes', status: 'active', desc: 'Ongoing fact-checking' }
  ];

  const filterBar = document.createElement('div');
  filterBar.className = 'projects__filter-bar';
  filterBar.setAttribute('role', 'group');
  filterBar.setAttribute('aria-label', 'Filter projects by status');

  const filters = ['all', 'active', 'waiting', 'research'];
  const filterButtons = {};

  filters.forEach(f => {
    const btn = document.createElement('button');
    btn.className = 'projects__filter-btn';
    btn.textContent = f.charAt(0).toUpperCase() + f.slice(1);
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => {
      state.projectFilter.value = f;
    });
    filterBar.appendChild(btn);
    filterButtons[f] = btn;
  });

  el.appendChild(filterBar);

  const grid = document.createElement('div');
  grid.className = 'projects__grid';
  grid.setAttribute('role', 'list');

  const cards = {};
  projects.forEach(p => {
    const card = document.createElement('article');
    card.className = 'projects__card';
    card.setAttribute('role', 'listitem');
    card.dataset.status = p.status;

    const title = document.createElement('h3');
    title.className = 'projects__card-title';
    title.textContent = p.title;

    const badge = document.createElement('span');
    badge.className = 'projects__badge projects__badge--' + p.status;
    badge.textContent = p.status.charAt(0).toUpperCase() + p.status.slice(1);

    const desc = document.createElement('p');
    desc.className = 'projects__card-desc';
    desc.textContent = p.desc;

    card.appendChild(title);
    card.appendChild(badge);
    card.appendChild(desc);
    grid.appendChild(card);
    cards[p.id] = card;
  });

  el.appendChild(grid);

  effect(() => {
    const filter = state.projectFilter.value;

    projects.forEach(p => {
      const card = cards[p.id];
      const visible = filter === 'all' || p.status === filter;
      card.style.display = visible ? '' : 'none';
      card.setAttribute('aria-hidden', visible ? 'false' : 'true');
    });

    filters.forEach(f => {
      const btn = filterButtons[f];
      const active = f === filter;
      btn.classList.toggle('projects__filter-btn--active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  });

  return () => {};
}
