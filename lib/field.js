// A small, deterministic 3D mesh. No telemetry or network input.
export function mountField(canvas, button) {
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const vertices = Array.from({ length: 88 }, (_, i) => {
    const y = 1 - (i / 87) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    return { x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius };
  });
  const edges = [];
  vertices.forEach((a, i) => {
    vertices.slice(i + 1).forEach((b, offset) => {
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < .52) edges.push([i, i + offset + 1]);
    });
  });

  let width = 0, height = 0, frame = 0, time = 0, previous = 0;
  let visible = true, paused = false, ink = '', light = false;
  function palette() {
    light = document.documentElement.dataset.theme === 'light';
    ink = light ? '32,100,65' : '160,237,198';
  }

  function draw() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    const mobile = width < 768;
    const radius = Math.min(width * (mobile ? .57 : .29), height * .39);
    const cx = width * (mobile ? .88 : .77);
    const cy = height * (mobile ? .42 : .45);
    const angle = time * .045;
    const points = vertices.map((v, i) => {
      const x = v.x * Math.cos(angle) - v.z * Math.sin(angle);
      const z = v.x * Math.sin(angle) + v.z * Math.cos(angle);
      const y = v.y + Math.sin(time * .2 + i) * .012;
      const scale = 2.8 / (2.8 - z * .23);
      return { x: cx + x * radius * scale, y: cy + y * radius * scale, z };
    });
    context.lineWidth = 1;
    // Instrument rings stay subtle; the mesh carries the moving packets.
    [1.16, 1.29].forEach(scale => {
      context.beginPath();
      context.ellipse(cx, cy, radius * scale, radius * scale, 0, 0, Math.PI * 2);
      context.strokeStyle = `rgba(${ink},${light ? .12 : .09})`;
      context.stroke();
    });
    context.setLineDash([3, 9]);
    context.beginPath();
    context.moveTo(cx - radius * 1.5, cy); context.lineTo(cx + radius * 1.5, cy);
    context.moveTo(cx, cy - radius * 1.5); context.lineTo(cx, cy + radius * 1.5);
    context.strokeStyle = `rgba(${ink},.12)`; context.stroke();
    context.setLineDash([]);
    edges.forEach(([a, b], index) => {
      const start = points[a], end = points[b];
      const depth = (start.z + end.z + 2) / 4;
      context.beginPath(); context.moveTo(start.x, start.y); context.lineTo(end.x, end.y);
      context.strokeStyle = `rgba(${ink},${.09 + depth * .28})`; context.stroke();
      if (index % 7 !== 0) return;
      const p = (time * .12 + index * .137) % 1;
      context.beginPath();
      context.arc(start.x + (end.x - start.x) * p, start.y + (end.y - start.y) * p, 2.2, 0, Math.PI * 2);
      context.fillStyle = light ? '#8c4a16' : '#f1bb83'; context.fill();
    });
    points.forEach((point, index) => {
      const pulse = (Math.sin(time * 1.1 + index * 1.6) + 1) / 2;
      const front = (point.z + 1) / 2;
      if (index % 9 === 0) {
        context.beginPath(); context.arc(point.x, point.y, 5 + pulse * 3, 0, Math.PI * 2);
        context.fillStyle = `rgba(${ink},${.025 + pulse * .07})`; context.fill();
      }
      context.beginPath(); context.arc(point.x, point.y, 1.4 + front, 0, Math.PI * 2);
      context.fillStyle = `rgba(${ink},${.25 + front * .65})`; context.fill();
    });
  }

  function shouldRun() { return !media.matches && !paused && visible && !document.hidden; }
  function tick(now) {
    frame = 0;
    if (!shouldRun()) return;
    if (previous && now - previous < 1000 / 30) { frame = requestAnimationFrame(tick); return; }
    time += previous ? Math.min((now - previous) / 1000, .1) : 0;
    previous = now; draw(); frame = requestAnimationFrame(tick);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; previous = 0;
    if (media.matches) time = 0;
    draw();
    if (shouldRun()) frame = requestAnimationFrame(tick);
    if (button) {
      button.hidden = false; button.disabled = media.matches;
      button.textContent = media.matches ? 'Motion reduced' : paused ? 'Resume animation' : 'Pause animation';
      button.setAttribute('aria-pressed', String(paused || media.matches));
    }
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width; height = box.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    sync();
  }
  button?.addEventListener('click', () => { paused = !paused; sync(); });
  media.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('themechange', () => { palette(); draw(); });
  window.addEventListener('pagehide', () => { if (frame) cancelAnimationFrame(frame); frame = 0; });
  window.addEventListener('pageshow', sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); });
    observer.observe(canvas.parentElement);
  }
  palette();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas.parentElement);
  else window.addEventListener('resize', resize);
  resize();
}
