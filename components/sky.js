export function mount(el, ctx) {
  const { state, copy, signal, computed, effect } = ctx;
  const skyCopy = copy.sky;

  const aircraft = signal([]);
  const refreshing = signal(false);

  function generateAircraft(count) {
    const planes = [];
    for (let i = 0; i < count; i++) {
      planes.push({
        id: i,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 80,
        heading: Math.random() * 360,
        speed: 0.08 + Math.random() * 0.15
      });
    }
    return planes;
  }

  aircraft.value = generateAircraft(8);

  const container = document.createElement('div');
  container.className = 'sky__container';

  const headline = document.createElement('h2');
  headline.className = 'sky__headline';
  headline.textContent = skyCopy.headline;
  container.appendChild(headline);

  const body = document.createElement('p');
  body.className = 'sky__body';
  body.textContent = skyCopy.body.join(' ');
  container.appendChild(body);

  const radar = document.createElement('div');
  radar.className = 'sky__radar';

  for (let i = 1; i <= 4; i++) {
    const ring = document.createElement('div');
    ring.className = 'sky__ring';
    ring.style.width = `${i * 25}%`;
    ring.style.height = `${i * 25}%`;
    radar.appendChild(ring);
  }

  const crossH = document.createElement('div');
  crossH.className = 'sky__crosshair sky__crosshair-h';
  radar.appendChild(crossH);

  const crossV = document.createElement('div');
  crossV.className = 'sky__crosshair sky__crosshair-v';
  radar.appendChild(crossV);

  const sweep = document.createElement('div');
  sweep.className = 'sky__sweep';
  radar.appendChild(sweep);

  const dotsContainer = document.createElement('div');
  dotsContainer.className = 'sky__dots';
  radar.appendChild(dotsContainer);

  container.appendChild(radar);

  const status = document.createElement('div');
  status.className = 'sky__status';

  const countLabel = document.createElement('span');
  countLabel.className = 'sky__count-label';
  countLabel.textContent = 'Simulated contacts: ';
  status.appendChild(countLabel);

  const countValue = document.createElement('span');
  countValue.className = 'sky__count-value';
  effect(() => {
    countValue.textContent = String(aircraft.value.length);
  });
  status.appendChild(countValue);

  container.appendChild(status);

  const refreshBtn = document.createElement('button');
  refreshBtn.className = 'sky__refresh';
  refreshBtn.textContent = 'Refresh';
  let refreshTimeout = null;
  refreshBtn.addEventListener('click', () => {
    refreshing.value = true;
    refreshTimeout = setTimeout(() => {
      aircraft.value = generateAircraft(6 + Math.floor(Math.random() * 6));
      refreshing.value = false;
    }, 600);
  });
  container.appendChild(refreshBtn);

  el.appendChild(container);

  const dotElements = [];
  function createDots(count) {
    while (dotsContainer.firstChild) {
      dotsContainer.removeChild(dotsContainer.firstChild);
    }
    dotElements.length = 0;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'sky__dot';
      dotsContainer.appendChild(dot);
      dotElements.push(dot);
    }
  }

  function updateDotPositions(planes) {
    planes.forEach((plane, i) => {
      if (dotElements[i]) {
        dotElements[i].style.left = `${plane.x}%`;
        dotElements[i].style.top = `${plane.y}%`;
      }
    });
  }

  effect(() => {
    createDots(aircraft.value.length);
    updateDotPositions(aircraft.value);
  });

  effect(() => {
    if (refreshing.value) {
      radar.classList.add('sky__radar-spinning');
    } else {
      radar.classList.remove('sky__radar-spinning');
    }
  });

  let animFrame = null;
  let stopped = false;
  function animate() {
    if (stopped) return;
    const planes = aircraft.value.map(p => {
      let newX = p.x + Math.cos(p.heading * Math.PI / 180) * p.speed;
      let newY = p.y + Math.sin(p.heading * Math.PI / 180) * p.speed;
      if (newX < 0) newX = 100;
      if (newX > 100) newX = 0;
      if (newY < 0) newY = 100;
      if (newY > 100) newY = 0;
      return { ...p, x: newX, y: newY };
    });
    aircraft.value = planes;
    updateDotPositions(planes);
    animFrame = requestAnimationFrame(animate);
  }
  animFrame = requestAnimationFrame(animate);

  return () => {
    stopped = true;
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame);
    }
    if (refreshTimeout !== null) {
      clearTimeout(refreshTimeout);
    }
  };
}
