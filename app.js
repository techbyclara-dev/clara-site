import { signal, effect } from './lib/reactive.js';
import { reveal } from './lib/motion.js';
import { mount as mountIntro } from './components/intro.js';
import { mount as mountProjects } from './components/projects.js';
import { mount as mountFlagship } from './components/flagship.js';
import { mount as mountStudying } from './components/studying.js';
import { mount as mountNotes } from './components/notes.js';
import { mount as mountJournal } from './components/journal.js';
import { mountField } from './lib/field.js';

mountField(document.getElementById('signal-field'), document.getElementById('motion-toggle'));

async function readData(file) {
  const response = await fetch(new URL(`./data/${file}.json`, import.meta.url));
  if (!response.ok) throw new Error(`Could not load ${file}`);
  return response.json();
}

const [copy, facts, workshop, flagship] = await Promise.allSettled(
  ['copy', 'facts', 'workshop', 'flagship'].map(readData)
);
const ctx = {
  copy: copy.status === 'fulfilled' ? copy.value : {},
  facts: facts.status === 'fulfilled' ? facts.value : {},
  workshop: workshop.status === 'fulfilled' ? workshop.value : [],
  flagship: flagship.status === 'fulfilled' ? flagship.value : null,
  state: { projectFilter: signal('all') }, signal, effect
};

function mount(id, render, available) {
  const el = document.getElementById(id);
  if (!available) {
    // The readable HTML snapshot remains available if a data file is missing.
    el.dataset.loadState = 'snapshot';
    return;
  }
  const snapshot = el.innerHTML;
  try { render(el, ctx); }
  catch (error) {
    console.error('Section could not be displayed:', id, error);
    el.innerHTML = snapshot;
    el.dataset.loadState = 'snapshot';
  }
}

if (ctx.copy.intro) mountIntro(document.getElementById('intro-copy'), ctx);
mount('workshop-cards', mountProjects, workshop.status === 'fulfilled' && facts.status === 'fulfilled');
mount('flagship-plan', mountFlagship, Boolean(ctx.flagship));
mount('study-content', mountStudying, ctx.copy.studying && facts.status === 'fulfilled');
mount('journal-content', mountJournal, ctx.copy.journal);
mount('notes', mountNotes, ctx.copy.notes && facts.status === 'fulfilled');

reveal('[data-reveal]');

// Navigation follows reading position without taking over normal keyboard scrolling.
if ('IntersectionObserver' in window) {
  const activeSection = signal('intro');
  effect(() => {
    document.querySelectorAll('.site-header nav a').forEach(link => {
      if (link.hash === `#${activeSection.value}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) activeSection.value = entry.target.id;
  }, { rootMargin: '-15% 0px -55% 0px' });
  document.querySelectorAll('main > section').forEach(section => observer.observe(section));
}
