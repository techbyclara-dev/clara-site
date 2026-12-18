export function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Data may be regenerated: accept only paths inside this static site.
export function localPath(value) {
  if (typeof value !== 'string' || !value || /^(?:[a-z][\w+.-]*:|[\\/])/i.test(value)) return null;
  if (/[\\\s]/.test(value) || /%2e|%2f|%5c/i.test(value)) return null;
  if (value.split(/[/?#]/).includes('..')) return null;
  return value;
}
