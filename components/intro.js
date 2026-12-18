export function mount(el, { copy }) {
  el.replaceChildren();
  const paragraph = document.createElement('p');
  paragraph.className = 'hero-description';
  paragraph.textContent = copy.intro.body[0];
  el.append(paragraph);
}
