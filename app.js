import { signal, computed, effect, batch } from './lib/reactive.js';
import { prefersReducedMotion, reveal, countUp } from './lib/motion.js';
import { mount as mountIntro } from './components/intro.js';
import { mount as mountStudying } from './components/studying.js';
import { mount as mountProjects } from './components/projects.js';
import { mount as mountSky } from './components/sky.js';
import { mount as mountNotes } from './components/notes.js';
import { mount as mountJournal } from './components/journal.js';

const copy = await fetch('./data/copy.json').then(r => r.json());
const facts = await fetch('./data/facts.json').then(r => r.json());
const assets = await fetch('./data/assets.json').then(r => r.json());

const state = {
  theme: signal('light'),
  activeSection: signal('intro'),
  projectFilter: signal('all'),
  reducedMotion: signal(prefersReducedMotion()),
  journalExpanded: signal({}),
  skyRefresh: signal(0),
  studyDomain: signal(null),
  notesView: signal('scanner')
};

function setTheme(theme) {
  state.theme.value = theme;
  try {
    localStorage.setItem('clara-theme', theme);
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
}

try {
  const saved = localStorage.getItem('clara-theme');
  if (saved) setTheme(saved);
} catch (e) {}

const themeBtn = document.createElement('button');
themeBtn.id = 'theme-toggle';
themeBtn.textContent = '🌙';
themeBtn.setAttribute('aria-label', 'Toggle between light and dark theme');
themeBtn.style.position = 'fixed';
themeBtn.style.top = '1rem';
themeBtn.style.right = '1rem';
themeBtn.style.zIndex = '100';
themeBtn.style.background = 'var(--surface)';
themeBtn.style.color = 'var(--text)';
themeBtn.style.border = '1px solid var(--muted)';
themeBtn.style.borderRadius = '50%';
themeBtn.style.width = '2.5rem';
themeBtn.style.height = '2.5rem';
themeBtn.style.display = 'flex';
themeBtn.style.alignItems = 'center';
themeBtn.style.justifyContent = 'center';
themeBtn.style.cursor = 'pointer';
document.body.appendChild(themeBtn);

themeBtn.addEventListener('click', () => {
  setTheme(state.theme.value === 'light' ? 'dark' : 'light');
});

const ctx = { state, copy, facts, assets, signal, computed, effect };

mountIntro(document.getElementById('intro'), ctx);
mountStudying(document.getElementById('studying'), ctx);
mountProjects(document.getElementById('projects'), ctx);
mountSky(document.getElementById('sky'), ctx);
mountNotes(document.getElementById('notes'), ctx);
mountJournal(document.getElementById('journal'), ctx);

const sections = document.querySelectorAll('section[id]');
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      state.activeSection.value = entry.target.id;
    }
  }
}, { threshold: 0.5 });

sections.forEach(section => observer.observe(section));

effect(() => {
  const active = state.activeSection.value;
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const href = link.getAttribute('href');
    if (href === '#' + active) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
});

const sectionIds = ['intro', 'studying', 'projects', 'sky', 'notes', 'journal'];
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  const current = state.activeSection.value;
  const idx = sectionIds.indexOf(current);

  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault();
    const next = sectionIds[(idx + 1) % sectionIds.length];
    document.getElementById(next)?.scrollIntoView({ behavior: state.reducedMotion.value ? 'auto' : 'smooth' });
  }

  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const prev = sectionIds[(idx - 1 + sectionIds.length) % sectionIds.length];
    document.getElementById(prev)?.scrollIntoView({ behavior: state.reducedMotion.value ? 'auto' : 'smooth' });
  }
});

const params = new URLSearchParams(window.location.search);
if (params.get('tour') === '1') {
  runTour();
}

async function runTour() {
  const reduced = state.reducedMotion.value;

  while (true) {
    for (const id of sectionIds) {
      const section = document.getElementById(id);
      if (section) {
        section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
      await sleep(6000);
    }

    setTheme(state.theme.value === 'light' ? 'dark' : 'light');
    await sleep(2000);

    state.projectFilter.value = 'active';
    await sleep(2000);
    state.projectFilter.value = 'all';
    await sleep(2000);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
