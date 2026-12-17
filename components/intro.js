export function mount(el, ctx) {
  const { state, copy, assets } = ctx;
  const sectionCopy = copy.intro;

  const headline = document.createElement('h2');
  headline.className = 'intro__headline';
  headline.textContent = sectionCopy.headline;
  el.appendChild(headline);

  const taglineWrapper = document.createElement('div');
  taglineWrapper.className = 'intro__tagline-wrapper';

  const tagline = document.createElement('span');
  tagline.className = 'intro__tagline';
  tagline.textContent = 'Studying, building, watching.';

  const underline = document.createElement('span');
  underline.className = 'intro__underline';

  taglineWrapper.appendChild(tagline);
  taglineWrapper.appendChild(underline);
  el.appendChild(taglineWrapper);

  for (const text of sectionCopy.body) {
    const p = document.createElement('p');
    p.className = 'intro__paragraph';
    p.textContent = text;
    el.appendChild(p);
  }

  const button = document.createElement('button');
  button.className = 'intro__explore';
  button.textContent = sectionCopy.buttons[0];
  button.addEventListener('click', () => {
    const target = document.getElementById('studying');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
  el.appendChild(button);

  const deskPath = assets && assets.desk;
  if (deskPath) {
    const img = document.createElement('img');
    img.className = 'intro__desk-image';
    img.src = deskPath;
    img.alt = 'A tidy workspace with a notebook, pen, and coffee cup';
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      img.replaceWith(createPlaceholder());
    });
    el.insertBefore(img, el.firstChild);
  } else {
    el.insertBefore(createPlaceholder(), el.firstChild);
  }

  return null;
}

function createPlaceholder() {
  const div = document.createElement('div');
  div.className = 'intro__image-placeholder';
  div.setAttribute('role', 'img');
  div.setAttribute('aria-label', 'desk workspace');
  div.textContent = 'desk';
  return div;
}
