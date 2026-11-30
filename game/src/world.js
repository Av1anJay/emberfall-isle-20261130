// The island: scattered trees, rocks, berry bushes and grass tufts on a grassy shore,
// plus the structures the player builds. Everything here is plain data the renderer draws.

import { WORLD } from './config.js';

export function generateWorld(rng) {
  const nodes = [];
  const scatter = (kind, count, hp, r) => {
    for (let i = 0; i < count; i++) {
      const x = rng.range(90, WORLD.w - 90);
      const y = rng.range(90, WORLD.h - 90);
      if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 46)) continue;
      nodes.push({ kind, x, y, hp, maxHp: hp, r, sway: rng.range(0, Math.PI * 2), regrow: 0, berries: kind === 'bush' ? rng.int(2, 4) : 0 });
    }
  };
  scatter('pine', 34, 5, 26);
  scatter('tree', 26, 4, 24);
  scatter('rock', 22, 5, 20);
  scatter('bush', 16, 1, 18);
  scatter('grass', 30, 1, 14);
  const flowers = [];
  for (let i = 0; i < 90; i++) flowers.push({ x: rng.range(60, WORLD.w - 60), y: rng.range(60, WORLD.h - 60), c: rng.pick(['#e8e3f0', '#f2d06b', '#e88bb0', '#ffffff']) });
  return { nodes, flowers, structures: [] };
}

export function nodeYield(node) {
  switch (node.kind) {
    case 'pine': case 'tree': return { wood: 2, fiber: 1 };
    case 'rock': return { stone: 2 };
    case 'bush': return { berry: Math.max(1, node.berries) };
    case 'grass': return { fiber: 2 };
    default: return {};
  }
}

export function nearestNode(world, x, y, maxDist) {
  let best = null, bestD = maxDist;
  for (const n of world.nodes) {
    if (n.hp <= 0) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

export function nearestStructure(world, x, y, kind, maxDist) {
  let best = null, bestD = maxDist;
  for (const s of world.structures) {
    if (s.kind !== kind) continue;
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

export function isBlocked(world, x, y, r) {
  if (x < r + 26 || y < r + 26 || x > WORLD.w - r - 26 || y > WORLD.h - r - 26) return true;
  for (const s of world.structures) {
    if (s.kind === 'fence' && Math.hypot(s.x - x, s.y - y) < r + 14) return true;
    if (s.kind === 'campfire' && Math.hypot(s.x - x, s.y - y) < r + 10) return true;
  }
  for (const n of world.nodes) {
    if ((n.kind === 'pine' || n.kind === 'tree' || n.kind === 'rock') && n.hp > 0 && Math.hypot(n.x - x, n.y - y) < r + n.r * 0.45) return true;
  }
  return false;
}

export function tickWorld(world, dt) {
  for (const n of world.nodes) {
    if (n.hp <= 0 && n.kind === 'bush') {
      n.regrow += dt;
      if (n.regrow > 25) { n.hp = 1; n.berries = 3; n.regrow = 0; }
    }
    n.sway += dt * 0.9;
  }
  for (const s of world.structures) if (s.kind === 'campfire') s.flame = (s.flame || 0) + dt * 7;
}
