// Deterministic screenshot scenes (?shot=cover|craft|night|title&seed=N):
// each stages a real moment of play — a stocked survivor beside a built camp,
// the crafting panel, and a night attack lit by the campfire — so the game's
// own screenshots show gathering, building, hunger, day and night, and the threat.

import { spawnWolf } from './creatures.js';

export function stageShot(state, shot) {
  const p = state.player;
  state.mode = 'play';
  p.x = 840; p.y = 660;
  p.inv = { wood: 7, stone: 4, fiber: 5, berry: 3, cooked: 1, torch: 1, axe: 1 };
  state.world.structures = [
    { kind: 'campfire', x: 790, y: 620, flame: 3.1, builtAt: 0 },
    { kind: 'shelter', x: 905, y: 600, flame: 0, builtAt: 0 },
    { kind: 'fence', x: 770, y: 700, flame: 0, builtAt: 0 },
    { kind: 'fence', x: 806, y: 700, flame: 0, builtAt: 0 },
    { kind: 'fence', x: 842, y: 700, flame: 0, builtAt: 0 },
  ];
  if (shot === 'cover') {
    state.timeOfDay = 0.3; state.day = 2;
    p.health = 88; p.hunger = 64; p.stamina = 80; p.warmth = 92;
    const w = spawnWolf(state, state.rng);
    w.x = 1060; w.y = 560; w.face = -1;
    state.wolves = [w];
    state.floaters.push({ x: p.x, y: p.y - 44, text: '+2 wood', life: 1.6, max: 1.6 });
    state.message = 'Day 2 — the camp is ready for tonight';
    state.messageAt = state.time;
  } else if (shot === 'craft') {
    state.timeOfDay = 0.44; state.day = 1;
    p.health = 96; p.hunger = 78; p.stamina = 100; p.warmth = 90;
    state.panel = 'craft';
    state.message = 'Spend wood and stone before the dark does';
    state.messageAt = state.time;
  } else if (shot === 'night') {
    state.timeOfDay = 0.78; state.day = 3;
    p.health = 71; p.hunger = 41; p.stamina = 55; p.warmth = 88;
    p.x = 812; p.y = 648; p.face = 1;
    const w1 = spawnWolf(state, state.rng); w1.x = 985; w1.y = 600; w1.face = -1;
    const w2 = spawnWolf(state, state.rng); w2.x = 1010; w2.y = 690; w2.face = -1;
    state.wolves = [w1, w2];
    state.message = 'The fire holds them back — barely';
    state.messageAt = state.time;
  } else if (shot === 'title') {
    state.mode = 'title';
    state.timeOfDay = 0.62; state.day = 1;
    p.health = 100; p.hunger = 100; p.stamina = 100; p.warmth = 100;
  }
  state.frozen = true; // hold the staged moment still for the camera
}
