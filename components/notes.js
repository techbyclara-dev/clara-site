export function mount(el, ctx) {
  const { state, copy, signal, effect } = ctx;
  const sectionCopy = copy.notes;

  const notesView = signal('scanner');
  state.notesView = notesView;

  const header = document.createElement('header');
  const title = document.createElement('h2');
  title.textContent = sectionCopy.headline;
  header.appendChild(title);

  const toggleBar = document.createElement('div');
  toggleBar.className = 'notes__toggle-bar';
  toggleBar.setAttribute('role', 'tablist');
  toggleBar.setAttribute('aria-label', 'View mode');

  const scannerBtn = document.createElement('button');
  scannerBtn.className = 'notes__toggle-btn';
  scannerBtn.setAttribute('role', 'tab');
  scannerBtn.textContent = 'Scanner';

  const replayBtn = document.createElement('button');
  replayBtn.className = 'notes__toggle-btn';
  replayBtn.setAttribute('role', 'tab');
  replayBtn.textContent = 'Replay';

  toggleBar.appendChild(scannerBtn);
  toggleBar.appendChild(replayBtn);

  const viewContainer = document.createElement('div');
  viewContainer.className = 'notes__view-container';
  viewContainer.setAttribute('role', 'tabpanel');

  const scannerView = document.createElement('div');
  scannerView.className = 'notes__view notes__view--scanner';

  const scannerStats = document.createElement('div');
  scannerStats.className = 'notes__stats';

  const screened = document.createElement('div');
  screened.className = 'notes__stat';
  const screenedNum = document.createElement('span');
  screenedNum.className = 'notes__stat-number';
  screenedNum.textContent = '33,393';
  const screenedLabel = document.createElement('span');
  screenedLabel.className = 'notes__stat-label';
  screenedLabel.textContent = 'screened';
  screened.appendChild(screenedNum);
  screened.appendChild(screenedLabel);

  const passed = document.createElement('div');
  passed.className = 'notes__stat';
  const passedNum = document.createElement('span');
  passedNum.className = 'notes__stat-number';
  passedNum.textContent = '92';
  const passedLabel = document.createElement('span');
  passedLabel.className = 'notes__stat-label';
  passedLabel.textContent = 'passed';
  passed.appendChild(passedNum);
  passed.appendChild(passedLabel);

  scannerStats.appendChild(screened);
  scannerStats.appendChild(passed);
  scannerView.appendChild(scannerStats);

  const scannerBody = document.createElement('p');
  scannerBody.className = 'notes__body';
  scannerBody.textContent = 'Latest run. Strict checks applied. Paper money only.';
  scannerView.appendChild(scannerBody);

  const replayView = document.createElement('div');
  replayView.className = 'notes__view notes__view--replay';

  const replayStatus = document.createElement('div');
  replayStatus.className = 'notes__replay-status';
  const replayIcon = document.createElement('span');
  replayIcon.className = 'notes__replay-icon';
  replayIcon.textContent = '⏳';
  const replayText = document.createElement('span');
  replayText.className = 'notes__replay-text';
  replayText.textContent = '5-year historical replay is still waiting.';
  replayStatus.appendChild(replayIcon);
  replayStatus.appendChild(replayText);
  replayView.appendChild(replayStatus);

  viewContainer.appendChild(scannerView);
  viewContainer.appendChild(replayView);

  effect(() => {
    const view = notesView.value;
    if (view === 'scanner') {
      scannerView.style.display = '';
      replayView.style.display = 'none';
      scannerBtn.classList.add('notes__toggle-btn--active');
      scannerBtn.setAttribute('aria-selected', 'true');
      replayBtn.classList.remove('notes__toggle-btn--active');
      replayBtn.setAttribute('aria-selected', 'false');
    } else {
      scannerView.style.display = 'none';
      replayView.style.display = '';
      replayBtn.classList.add('notes__toggle-btn--active');
      replayBtn.setAttribute('aria-selected', 'true');
      scannerBtn.classList.remove('notes__toggle-btn--active');
      scannerBtn.setAttribute('aria-selected', 'false');
    }
  });

  scannerBtn.addEventListener('click', () => {
    notesView.value = 'scanner';
  });

  replayBtn.addEventListener('click', () => {
    notesView.value = 'replay';
  });

  el.appendChild(header);
  el.appendChild(toggleBar);
  el.appendChild(viewContainer);
}
