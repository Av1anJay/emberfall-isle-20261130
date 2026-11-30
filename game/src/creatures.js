// Night wolves: they circle in from the dark, fear firelight and fences,
// and teach the player why the day is for building.

import { clamp, dist } from './random.js';
import { isBlocked } from './world.js';
import { fireGlowAt, gatherPower } from './player.js';

export function spawnWolf(state, rng) {
  const p = state.player;
  const a = rng.range(0, Math.PI * 2);
  const d = rng.range(430, 560);
  return {
    x: clamp(p.x + Math.cos(a) * d, 40, 1640), y: clamp(p.y + Math.sin(a) * d, 40, 1220),
    r: 14, hp: 4, speed: rng.range(96, 118), walk: rng.range(0, 6), biteT: 0, hurtT: 0, flee: 0,
  };
}

export function updateWolves(state, dt, fx) {
  const p = state.player;
  const night = state.darkness > 0.4;
  if (night && !p.dead) {
    state.wolfTimer -= dt;
    const want = Math.min(2 + state.day, 6);
    if (state.wolfTimer <= 0 && state.wolves.length < want) {
      state.wolves.push(spawnWolf(state, state.rng));
      state.wolfTimer = 9;
      fx.sound('howl');
      fx.message('Something howls in the dark…');
    }
  }
  for (const w of state.wolves) {
    const d = dist(w.x, w.y, p.x, p.y);
    const glow = fireGlowAt(state, w.x, w.y);
    w.hurtT = Math.max(0, w.hurtT - dt);
    w.biteT = Math.max(0, w.biteT - dt);
    let tx = p.x, ty = p.y, sp = w.speed;
    if (w.flee > 0) { w.flee -= dt; tx = w.x + (w.x - p.x); ty = w.y + (w.y - p.y); sp *= 1.25; }
    else if (glow > 0.35 && d > 120) { tx = w.x + (w.x - p.x) * 0.4; ty = w.y + (w.y - p.y) * 0.4; sp *= 0.55; }
    else if (!night) { tx = w.x + (w.x - p.x); ty = w.y + (w.y - p.y); sp *= 1.1; }
    const a = Math.atan2(ty - w.y, tx - w.x);
    const nx = w.x + Math.cos(a) * sp * dt, ny = w.y + Math.sin(a) * sp * dt;
    if (!isBlocked(state.world, nx, w.y, w.r)) w.x = nx;
    if (!isBlocked(state.world, w.x, ny, w.r)) w.y = ny;
    w.walk += dt * 10;
    w.face = Math.cos(a) >= 0 ? 1 : -1;
    if (d < 34 && w.biteT <= 0 && !p.dead && w.flee <= 0) {
      w.biteT = 0.9;
      p.health = clamp(p.health - 8, 0, 100);
      p.hurtT = 0.35;
      fx.sound('bite');
      fx.chips(p.x, p.y, 'hurt');
      if (p.health <= 0) { p.dead = true; fx.sound('down'); }
    }
  }
  if (!night) state.wolves = state.wolves.filter((w) => dist(w.x, w.y, p.x, p.y) < 700);
}

export function attackWolves(state, fx) {
  const p = state.player;
  let hit = false;
  for (const w of state.wolves) {
    if (dist(w.x, w.y, p.x, p.y) < 58) {
      w.hp -= gatherPower(p);
      w.hurtT = 0.3;
      w.flee = 1.4;
      hit = true;
      fx.chips(w.x, w.y, 'hurt');
      if (w.hp <= 0) {
        fx.floater(w.x, w.y - 26, 'Wolf driven off!');
        state.wolvesGone += 1;
        fx.sound('pickup');
      }
    }
  }
  state.wolves = state.wolves.filter((w) => w.hp > 0);
  if (!hit) fx.sound('swing');
  return hit;
}
