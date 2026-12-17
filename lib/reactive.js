let active = null;
let batchDepth = 0;
let pending = new Set();

export function signal(initial) {
  let value = initial;
  const subs = new Set();
  const obj = {
    get value() {
      if (active) {
        subs.add(active);
        active.deps.add(obj);
      }
      return value;
    },
    set value(v) {
      if (value === v) return;
      value = v;
      if (batchDepth > 0) {
        subs.forEach(s => pending.add(s));
      } else {
        const r = [...subs];
        r.forEach(s => s());
      }
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    _subs: subs
  };
  return obj;
}

export function computed(fn) {
  let value, dirty = true;
  const subs = new Set();
  function recompute() {
    recompute.deps.forEach(d => d._subs.delete(recompute));
    recompute.deps.clear();
    const prev = active;
    active = recompute;
    try {
      value = fn();
    } finally {
      active = prev;
    }
    dirty = false;
    if (batchDepth > 0) {
      subs.forEach(s => pending.add(s));
    } else {
      const r = [...subs];
      r.forEach(s => s());
    }
  }
  recompute.deps = new Set();
  const obj = {
    get value() {
      if (dirty) recompute();
      if (active) {
        subs.add(active);
        active.deps.add(obj);
      }
      return value;
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    _subs: subs
  };
  return obj;
}

export function effect(fn) {
  function run() {
    run.deps.forEach(d => d._subs.delete(run));
    run.deps.clear();
    const prev = active;
    active = run;
    try {
      fn();
    } finally {
      active = prev;
    }
  }
  run.deps = new Set();
  run();
  return () => run.deps.forEach(d => d._subs.delete(run));
}

export function batch(fn) {
  batchDepth++;
  try {
    fn();
  } finally {
    batchDepth--;
    if (batchDepth === 0) {
      const r = [...pending];
      pending.clear();
      r.forEach(f => f());
    }
  }
}
