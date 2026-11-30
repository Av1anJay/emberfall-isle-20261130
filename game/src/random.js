// Deterministic seeded random numbers, so screenshot scenes and world layouts repeat exactly.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + next() * (b - a),
    int: (a, b) => Math.floor(a + next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}

export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const n = Number(q.get('seed'));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 7;
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot') || '';
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
