// Emberfall Isle — game loop and state. A survivor washes ashore with empty hands:
// gather wood, stone, fiber and berries by day, craft tools, build a campfire,
// shelter and fences before dark, then keep the fire between you and the wolves.

import { DAY_SECONDS, RECIPES } from './config.js';
import { makeRng, seedFromUrl, shotFromUrl, clamp } from './random.js';
import { generateWorld, tickWorld } from './world.js';
import { makePlayer, movePlayer, updateGathering, updateMeters, eatBerry } from './player.js';
import { updateWolves, attackWolves } from './creatures.js';
import { craftRecipe, placeStructure } from './crafting.js';
import { drawWorld } from './render.js';
import { drawHud, drawTitle, drawGameOver } from './hud.js';
import { makeInput } from './input.js';
import { playSound, setMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener('resize', fitCanvas);
fitCanvas();

function freshState() {
  const rng = makeRng(seedFromUrl());
  return {
    rng,
    world: generateWorld(rng),
    player: makePlayer(),
    wolves: [],
    wolfTimer: 4,
    wolvesGone: 0,
    time: 0,
    timeOfDay: 0.28,
    day: 1,
    darkness: 0,
    raining: false,
    rainTimer: 40,
    mode: 'title',
    panel: '',
    building: null,
    nearNode: null,
    particles: [],
    floaters: [],
    message: '',
    messageAt: -99,
    muted: false,
    frozen: false,
    cam: { x: 0, y: 0 },
    craftRects: [],
    input: null,
  };
}

let state = freshState();

const fx = {
  sound: (n) => playSound(n),
  message: (t) => { state.message = t; state.messageAt = state.time; statusEl.textContent = t; },
  floater: (x, y, text) => state.floaters.push({ x, y, text, life: 1.6, max: 1.6 }),
  chips: (x, y, kind) => {
    const colors = { pine: '#3f8a45', tree: '#3f8a45', rock: '#9aa3ad', bush: '#8a6fe8', grass: '#6fae5e', hurt: '#e5534b', build: '#d8c56a' };
    for (let i = 0; i < 8; i++) {
      state.particles.push({
        x, y, vx: state.rng.range(-70, 70), vy: state.rng.range(-110, -20),
        r: state.rng.range(1.6, 3.4), life: 0.55, max: 0.55, color: colors[kind] || '#ffffff',
      });
    }
  },
};

function restart() {
  const shot = shotFromUrl();
  state = freshState();
  state.input = input;
  if (shot) stageShot(state, shot);
  else state.mode = 'play';
}

const input = makeInput(canvas, {
  attack: () => { if (state.mode === 'play' && !state.player.dead) attackWolves(state, fx); },
  eat: () => { if (state.mode === 'play') eatBerry(state, fx); },
  toggleCraft: () => { if (state.mode === 'play') state.panel = state.panel === 'craft' ? '' : 'craft'; },
  toggleMute: () => { state.muted = !state.muted; setMuted(state.muted); fx.message(state.muted ? 'Sound off' : 'Sound on'); },
  confirm: () => { if (state.mode === 'title' || state.player.dead) restart(); },
  cancel: () => { state.building = null; state.panel = ''; },
  quickCraft: (i) => {
    if (state.mode !== 'play') return;
    const r = RECIPES[i];
    if (r) craftRecipe(state, r, fx);
  },
  pointerDown: (mx, my) => {
    if (state.mode === 'title' || state.player.dead) { restart(); return; }
    if (state.panel === 'craft') {
      const hit = state.craftRects.find((r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h);
      if (hit) craftRecipe(state, hit.recipe, fx);
      return;
    }
    if (state.building) placeStructure(state, mx + state.cam.x, my + state.cam.y, fx);
  },
});
state.input = input;

function darknessFor(t) {
  // t: 0 dawn, 0.25 noon, 0.5 dusk, 0.75 midnight.
  const day = Math.cos((t - 0.25) * Math.PI * 2);
  return clamp(0.62 - day * 0.72, 0, 1);
}

function update(dt) {
  state.time += dt;
  if (state.frozen) {
    state.darkness = darknessFor(state.timeOfDay);
    for (const s of state.world.structures) if (s.kind === 'campfire') s.flame = (s.flame || 0) + dt * 7;
    return;
  }
  if (state.mode !== 'play') { state.darkness = darknessFor(state.timeOfDay); return; }
  const wasNight = state.darkness > 0.5;
  state.timeOfDay += dt / DAY_SECONDS;
  if (state.timeOfDay >= 1) {
    state.timeOfDay -= 1;
    state.day += 1;
    fx.sound('dawn');
    fx.message(`Dawn of day ${state.day} — you made it through the night`);
  }
  state.darkness = darknessFor(state.timeOfDay);
  if (!wasNight && state.darkness > 0.5) fx.message('Night falls. Stay near the fire.');
  state.rainTimer -= dt;
  if (state.rainTimer <= 0) {
    state.raining = !state.raining;
    state.rainTimer = state.raining ? state.rng.range(18, 34) : state.rng.range(45, 95);
    if (state.raining) fx.message('Rain — warmth drains faster');
  }
  movePlayer(state, dt);
  updateGathering(state, dt, fx);
  updateMeters(state, dt, fx);
  updateWolves(state, dt, fx);
  tickWorld(state.world, dt);
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt; }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  for (const f of state.floaters) { f.y -= 26 * dt; f.life -= dt; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  update(dt);
  const vw = canvas.width, vh = canvas.height;
  drawWorld(ctx, state, vw, vh);
  if (state.mode === 'title') drawTitle(ctx, state, vw, vh);
  else {
    drawHud(ctx, state, vw, vh);
    if (state.player.dead) drawGameOver(ctx, state, vw, vh);
  }
}

const shot = shotFromUrl();
if (shot) stageShot(state, shot);
requestAnimationFrame(frame);
