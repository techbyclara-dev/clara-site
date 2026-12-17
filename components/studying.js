export function mount(el, ctx) {
  const { state, copy, signal, effect } = ctx;
  const sectionCopy = copy.studying;

  const selectedDomain = signal(null);

  const stats = [
    { label: 'Cards', value: 588 },
    { label: 'Sources', value: 88 },
    { label: 'Passages', value: 88040 }
  ];

  const topicsReviewed = 128;
  const topicsTotal = 166;
  const progressPct = Math.round((topicsReviewed / topicsTotal) * 100);

  const header = document.createElement('h2');
  header.className = 'studying__header';
  header.textContent = sectionCopy.headline;
  el.appendChild(header);

  const desc = document.createElement('p');
  desc.className = 'studying__desc';
  desc.textContent = sectionCopy.body[0];
  el.appendChild(desc);

  const desc2 = document.createElement('p');
  desc2.className = 'studying__desc';
  desc2.textContent = sectionCopy.body[1];
  el.appendChild(desc2);

  const statsRow = document.createElement('div');
  statsRow.className = 'studying__stats';

  for (const stat of stats) {
    const statCard = document.createElement('div');
    statCard.className = 'studying__stat';

    const statValue = document.createElement('div');
    statValue.className = 'studying__stat-value';
    statValue.textContent = stat.value.toLocaleString();

    const statLabel = document.createElement('div');
    statLabel.className = 'studying__stat-label';
    statLabel.textContent = stat.label;

    statCard.appendChild(statValue);
    statCard.appendChild(statLabel);
    statsRow.appendChild(statCard);
  }

  el.appendChild(statsRow);

  const progressContainer = document.createElement('div');
  progressContainer.className = 'studying__progress-container';

  const progressLabel = document.createElement('div');
  progressLabel.className = 'studying__progress-label';
  progressLabel.textContent = `Topics reviewed: ${topicsReviewed} of ${topicsTotal} (${progressPct}%)`;
  progressContainer.appendChild(progressLabel);

  const progressBar = document.createElement('div');
  progressBar.className = 'studying__progress-bar';
  progressBar.setAttribute('role', 'progressbar');
  progressBar.setAttribute('aria-valuenow', topicsReviewed);
  progressBar.setAttribute('aria-valuemin', 0);
  progressBar.setAttribute('aria-valuemax', topicsTotal);

  const progressFill = document.createElement('div');
  progressFill.className = 'studying__progress-fill';
  progressFill.style.width = `${progressPct}%`;

  progressBar.appendChild(progressFill);
  progressContainer.appendChild(progressBar);
  el.appendChild(progressContainer);

  const tagsContainer = document.createElement('div');
  tagsContainer.className = 'studying__tags';

  const tagsLabel = document.createElement('h3');
  tagsLabel.className = 'studying__tags-label';
  tagsLabel.textContent = 'Study domains';
  tagsContainer.appendChild(tagsLabel);

  const tagsRow = document.createElement('div');
  tagsRow.className = 'studying__tags-row';

  for (const domain of sectionCopy.items) {
    const tag = document.createElement('button');
    tag.className = 'studying__tag';
    tag.textContent = domain;
    tag.setAttribute('type', 'button');

    tag.addEventListener('click', () => {
      selectedDomain.value = selectedDomain.value === domain ? null : domain;
    });

    tagsRow.appendChild(tag);
  }

  tagsContainer.appendChild(tagsRow);
  el.appendChild(tagsContainer);

  effect(() => {
    const selected = selectedDomain.value;
    const tags = tagsRow.querySelectorAll('.studying__tag');
    tags.forEach(tag => {
      if (tag.textContent === selected) {
        tag.classList.add('studying__tag--active');
      } else {
        tag.classList.remove('studying__tag--active');
      }
    });
  });

  effect(() => {
    const theme = state.theme.value;
    if (theme === 'dark') {
      el.classList.add('studying--dark');
    } else {
      el.classList.remove('studying--dark');
    }
  });
}
