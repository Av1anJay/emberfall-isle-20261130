// The survivor: movement, gathering, eating, resting, and the survival meters
// (health, hunger, stamina, warmth) that tie the whole loop together.

import { clamp, dist } from './random.js';
import { isBlocked, nearestNode, nearestStructure, nodeYield } from './world.js';

export function makePlayer() {
  return {
    x: 840, y: 640, r: 13, speed: 168, face: 1, walk: 0, moving: false,
    health: 100, hunger: 100, stamina: 100, warmth: 100,
    inv: { wood: 0, stone: 0, fiber: 0, berry: 0, cooked: 0, torch: 0, axe: 0 },
    gatherT: 0, gatherNode: null, swing: 0, hurtT: 0, resting: false, dead: false,
  };
}

export function gatherPower(player) {
  return player.inv.axe > 0 ? 2 : 1;
}

export function movePlayer(state, dt) {
  const p = state.player, input = state.input;
  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const sprint = input.sprint && p.stamina > 2 && (dx || dy);
  const sp = p.speed * (sprint ? 1.55 : 1) * (p.resting ? 0 : 1);
  if (dx && dy) { dx *= 0.707; dy *= 0.707; }
  p.moving = !!(dx || dy) && !p.resting;
  if (p.moving) {
    const nx = p.x + dx * sp * dt, ny = p.y + dy * sp * dt;
    if (!isBlocked(state.world, nx, p.y, p.r)) p.x = nx;
    if (!isBlocked(state.world, p.x, ny, p.r)) p.y = ny;
    if (dx) p.face = Math.sign(dx);
    p.walk += dt * (sprint ? 13 : 9);
    p.gatherNode = null; p.gatherT = 0;
  }
  p.stamina = clamp(p.stamina + (sprint && p.moving ? -22 * dt : 14 * dt), 0, 100);
}

export function updateGathering(state, dt, fx) {
  const p = state.player;
  if (p.resting || p.dead) return;
  const node = nearestNode(state.world, p.x, p.y, 56);
  state.nearNode = node;
  const want = state.input.gather || state.input.mouseDown;
  if (!node || !want) { p.gatherT = 0; p.gatherNode = null; return; }
  if (p.gatherNode !== node) { p.gatherNode = node; p.gatherT = 0; }
  p.gatherT += dt * gatherPower(p);
  p.swing = Math.min(1, p.swing + dt * 6);
  if (p.gatherT >= 0.55) {
    p.gatherT = 0;
    node.hp -= 1;
    fx.chips(node.x, node.y, node.kind);
    fx.sound('chop');
    if (node.hp <= 0) {
      const y = nodeYield(node);
      for (const [k, v] of Object.entries(y)) { p.inv[k] += v; fx.floater(p.x, p.y - 34, `+${v} ${k}`); }
      fx.sound('pickup');
      if (node.kind === 'bush') node.regrow = 0;
    }
  }
}

export function updateMeters(state, dt, fx) {
  const p = state.player;
  if (p.dead) return;
  const night = state.darkness > 0.45;
  const fire = nearestStructure(state.world, p.x, p.y, 'campfire', 150);
  const shelter = nearestStructure(state.world, p.x, p.y, 'shelter', 70);
  p.resting = !!shelter && state.input.rest;
  p.hunger = clamp(p.hunger - dt * (p.moving ? 0.85 : 0.55) - (state.raining ? dt * 0.25 : 0), 0, 100);
  const warmTarget = fire ? 100 : night ? (state.raining ? 8 : 22) : 85;
  p.warmth = clamp(p.warmth + Math.sign(warmTarget - p.warmth) * dt * (fire ? 26 : 7), 0, 100);
  if (p.hunger <= 0) p.health -= dt * 2.2;
  if (p.warmth <= 12) p.health -= dt * 1.6;
  if (p.resting) p.health = clamp(p.health + dt * 4.5, 0, 100);
  else if (fire && p.hunger > 30) p.health = clamp(p.health + dt * 0.7, 0, 100);
  p.hurtT = Math.max(0, p.hurtT - dt);
  if (p.health <= 0) { p.health = 0; p.dead = true; fx.sound('down'); }
}

export function eatBerry(state, fx) {
  const p = state.player;
  const fire = nearestStructure(state.world, p.x, p.y, 'campfire', 90);
  if (fire && p.inv.berry > 0) {
    p.inv.berry -= 1; p.inv.cooked += 1;
    fx.floater(p.x, p.y - 34, 'Roasted a berry');
    fx.sound('cook');
    return;
  }
  if (p.inv.cooked > 0) { p.inv.cooked -= 1; p.hunger = clamp(p.hunger + 42, 0, 100); p.health = clamp(p.health + 6, 0, 100); }
  else if (p.inv.berry > 0) { p.inv.berry -= 1; p.hunger = clamp(p.hunger + 24, 0, 100); }
  else { fx.message('No berries to eat — pick some from a bush'); return; }
  fx.sound('eat');
}

export function lightRadius(state) {
  const p = state.player;
  let r = p.inv.torch > 0 ? 190 : 95;
  return r;
}

export function fireGlowAt(state, x, y) {
  let g = 0;
  for (const s of state.world.structures) {
    if (s.kind !== 'campfire') continue;
    const d = dist(x, y, s.x, s.y);
    g = Math.max(g, clamp(1 - d / 230, 0, 1));
  }
  return g;
}
