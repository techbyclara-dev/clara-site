// Runs before CSS on every page to avoid a flash of the wrong theme.
(() => {
  let theme = 'dark';
  try {
    const saved = localStorage.getItem('clara-theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch { /* Storage can be disabled; the toggle still works for this page. */ }
  document.documentElement.dataset.theme = theme;
  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    function update(next) {
      theme = next;
      document.documentElement.dataset.theme = theme;
      buttons.forEach(button => {
        button.hidden = false;
        button.textContent = theme === 'dark' ? 'Light theme' : 'Dark theme';
        button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
      });
      document.dispatchEvent(new Event('themechange'));
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      update(theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem('clara-theme', theme); } catch { /* Optional persistence. */ }
    }));
    window.addEventListener('storage', event => {
      if (event.key === 'clara-theme') update(event.newValue === 'light' ? 'light' : 'dark');
    });
    update(theme);
  });
})();
