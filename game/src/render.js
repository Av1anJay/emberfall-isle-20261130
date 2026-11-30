// Drawing the island: grass, shore and water, swaying trees, rocks and berry bushes,
// the survivor and the wolves, campfire flames, rain, and the day-night light itself.

import { PALETTE as P, WORLD } from './config.js';
import { clamp } from './random.js';
import { fireGlowAt, lightRadius } from './player.js';

export function cameraFor(state, vw, vh) {
  const p = state.player;
  return {
    x: clamp(p.x - vw / 2, 0, Math.max(0, WORLD.w - vw)),
    y: clamp(p.y - vh / 2, 0, Math.max(0, WORLD.h - vh)),
  };
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function drawGround(ctx, state, cam, vw, vh) {
  ctx.fillStyle = P.waterDeep;
  ctx.fillRect(0, 0, vw, vh);
  const gx = -cam.x, gy = -cam.y;
  ctx.fillStyle = P.sand;
  roundRect(ctx, gx + 18, gy + 18, WORLD.w - 36, WORLD.h - 36, 90); ctx.fill();
  ctx.fillStyle = P.grass;
  roundRect(ctx, gx + 52, gy + 52, WORLD.w - 104, WORLD.h - 104, 70); ctx.fill();
  ctx.fillStyle = P.grassDark;
  for (let i = 0; i < 26; i++) {
    const x = gx + 90 + ((i * 379) % (WORLD.w - 180)), y = gy + 90 + ((i * 521) % (WORLD.h - 180));
    ctx.beginPath(); ctx.ellipse(x, y, 60 + (i % 4) * 18, 34 + (i % 3) * 12, i, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  roundRect(ctx, gx + 18, gy + 18, WORLD.w - 36, WORLD.h - 36, 90); ctx.stroke();
  for (const f of state.world.flowers) {
    ctx.fillStyle = f.c;
    ctx.beginPath(); ctx.arc(f.x + gx, f.y + gy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawNode(ctx, n, cam) {
  const x = n.x - cam.x, y = n.y - cam.y;
  const sway = Math.sin(n.sway) * 2;
  if (n.hp <= 0) {
    if (n.kind === 'pine' || n.kind === 'tree') { ctx.fillStyle = P.trunk; ctx.fillRect(x - 5, y - 6, 10, 8); }
    if (n.kind === 'bush') { ctx.fillStyle = '#2c5530'; blob(ctx, x, y, 12); }
    return;
  }
  if (n.kind === 'pine') {
    shadow(ctx, x, y + 16, 22, 7);
    ctx.fillStyle = P.trunk; ctx.fillRect(x - 3, y + 2, 6, 14);
    ctx.fillStyle = P.pine;
    tri(ctx, x + sway, y - 34, 30); tri(ctx, x + sway, y - 18, 36); tri(ctx, x + sway, y - 2, 42);
  } else if (n.kind === 'tree') {
    shadow(ctx, x, y + 14, 24, 8);
    ctx.fillStyle = P.trunk; ctx.fillRect(x - 4, y - 4, 8, 18);
    ctx.fillStyle = P.leaf; blob(ctx, x + sway, y - 18, 22);
    ctx.fillStyle = P.leafLight; blob(ctx, x - 8 + sway, y - 26, 13); blob(ctx, x + 10 + sway, y - 12, 12);
  } else if (n.kind === 'rock') {
    shadow(ctx, x, y + 10, 20, 6);
    ctx.fillStyle = P.rock; poly(ctx, x, y, [[-16, 8], [-10, -10], [4, -15], [16, -4], [13, 9]]);
    ctx.fillStyle = P.rockDark; poly(ctx, x, y, [[-16, 8], [-2, 2], [13, 9]]);
  } else if (n.kind === 'bush') {
    shadow(ctx, x, y + 8, 16, 5);
    ctx.fillStyle = P.berryBush; blob(ctx, x, y - 4, 15); blob(ctx, x - 9, y, 10); blob(ctx, x + 9, y, 10);
    ctx.fillStyle = P.berryDot;
    for (let i = 0; i < n.berries; i++) { ctx.beginPath(); ctx.arc(x - 8 + i * 5, y - 8 + (i % 2) * 6, 2.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (n.kind === 'grass') {
    ctx.strokeStyle = '#6fae5e'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 4, y + 6);
      ctx.quadraticCurveTo(x + i * 4 + sway, y - 4, x + i * 5 + sway * 1.6, y - 11); ctx.stroke();
    }
  }
}

function blob(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function tri(ctx, x, y, w) { ctx.beginPath(); ctx.moveTo(x, y - w * 0.55); ctx.lineTo(x - w / 2, y + w * 0.4); ctx.lineTo(x + w / 2, y + w * 0.4); ctx.closePath(); ctx.fill(); }
function poly(ctx, x, y, pts) { ctx.beginPath(); pts.forEach(([dx, dy], i) => i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)); ctx.closePath(); ctx.fill(); }

function drawStructure(ctx, s, cam, time) {
  const x = s.x - cam.x, y = s.y - cam.y;
  if (s.kind === 'campfire') {
    shadow(ctx, x, y + 8, 22, 7);
    ctx.fillStyle = P.rockDark;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; blob(ctx, x + Math.cos(a) * 14, y + Math.sin(a) * 7, 5); }
    ctx.strokeStyle = P.trunk; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 10, y + 5); ctx.lineTo(x + 10, y - 3); ctx.moveTo(x - 9, y - 3); ctx.lineTo(x + 9, y + 5); ctx.stroke();
    const f = 1 + Math.sin(s.flame || 0) * 0.16;
    ctx.fillStyle = P.fire; flame(ctx, x, y - 2, 15 * f, 26 * f);
    ctx.fillStyle = P.fireCore; flame(ctx, x, y - 1, 8 * f, 16 * f);
    ctx.fillStyle = P.ember;
    for (let i = 0; i < 3; i++) blob(ctx, x + Math.sin(time * 3 + i * 2.1) * 7, y - 14 - ((time * 22 + i * 9) % 18), 1.8);
  } else if (s.kind === 'shelter') {
    shadow(ctx, x, y + 16, 34, 9);
    ctx.fillStyle = '#8a5a33'; poly(ctx, x, y, [[-30, 14], [0, -26], [30, 14]]);
    ctx.fillStyle = '#6f4626'; poly(ctx, x, y, [[0, -26], [30, 14], [6, 14]]);
    ctx.fillStyle = '#3a2a1a'; poly(ctx, x, y, [[-9, 14], [0, -8], [9, 14]]);
    ctx.strokeStyle = '#5d3c20'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 30, y + 14); ctx.lineTo(x + 30, y + 14); ctx.stroke();
  } else if (s.kind === 'fence') {
    ctx.fillStyle = '#7c5327';
    ctx.fillRect(x - 16, y - 12, 6, 22); ctx.fillRect(x - 3, y - 14, 6, 24); ctx.fillRect(x + 10, y - 12, 6, 22);
    ctx.fillStyle = '#96683a'; ctx.fillRect(x - 18, y - 6, 36, 5);
  }
}

function flame(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.quadraticCurveTo(x + w, y - h * 0.3, x + w * 0.55, y);
  ctx.quadraticCurveTo(x, y + h * 0.18, x - w * 0.55, y);
  ctx.quadraticCurveTo(x - w, y - h * 0.3, x, y - h);
  ctx.fill();
}

function drawPlayer(ctx, state, cam) {
  const p = state.player;
  const x = p.x - cam.x, y = p.y - cam.y;
  const bob = p.moving ? Math.abs(Math.sin(p.walk)) * 2.4 : Math.sin(state.time * 2) * 0.8;
  shadow(ctx, x, y + 14, 13, 5);
  const leg = p.moving ? Math.sin(p.walk) * 5 : 0;
  ctx.fillStyle = P.pants;
  ctx.fillRect(x - 7, y + 2 - bob, 5, 11 + leg * 0.4);
  ctx.fillRect(x + 2, y + 2 - bob, 5, 11 - leg * 0.4);
  ctx.fillStyle = p.hurtT > 0 ? '#e88a7a' : P.coat;
  roundRect(ctx, x - 9, y - 12 - bob, 18, 16, 6); ctx.fill();
  ctx.fillStyle = P.coatDark; ctx.fillRect(x - 9, y - 1 - bob, 18, 3);
  ctx.fillStyle = P.skin; blob(ctx, x, y - 18 - bob, 7.5);
  ctx.fillStyle = '#4a3421'; ctx.beginPath(); ctx.arc(x, y - 20 - bob, 7.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#20303f';
  blob(ctx, x + p.face * 2.6, y - 17.6 - bob, 1.1);
  if (p.inv.torch > 0) {
    const tx = x + p.face * 13, ty = y - 8 - bob;
    ctx.strokeStyle = P.trunk; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx, ty + 8); ctx.lineTo(tx, ty - 4); ctx.stroke();
    ctx.fillStyle = P.fire; flame(ctx, tx, ty - 4, 6, 11 + Math.sin(state.time * 9) * 1.5);
  }
  if (p.gatherNode && p.swing > 0) {
    ctx.strokeStyle = P.skin; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + p.face * 8, y - 8 - bob);
    ctx.lineTo(x + p.face * (14 + p.swing * 6), y - 14 + p.swing * 8); ctx.stroke();
  }
  if (p.resting) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px system-ui';
    ctx.fillText('Z z', x + 8, y - 30 - bob);
  }
}

function drawWolf(ctx, w, cam, time) {
  const x = w.x - cam.x, y = w.y - cam.y;
  const f = w.face || 1;
  const bob = Math.abs(Math.sin(w.walk)) * 1.6;
  shadow(ctx, x, y + 10, 17, 5);
  ctx.fillStyle = w.hurtT > 0 ? '#b06a5e' : P.wolf;
  ctx.beginPath(); ctx.ellipse(x, y - 4 - bob, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  blob(ctx, x + f * 16, y - 9 - bob, 8);
  ctx.fillStyle = P.wolfDark;
  poly(ctx, x + f * 12, y - 14 - bob, [[0, 0], [3, -7], [6, 0]]);
  poly(ctx, x + f * 18, y - 14 - bob, [[0, 0], [3, -7], [6, 0]]);
  ctx.strokeStyle = P.wolfDark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - f * 15, y - 6 - bob); ctx.lineTo(x - f * 24, y - 12 - bob + Math.sin(time * 6 + w.walk) * 2); ctx.stroke();
  ctx.fillStyle = P.wolfEye; blob(ctx, x + f * 19, y - 10 - bob, 1.7);
  ctx.fillStyle = '#20242b'; blob(ctx, x + f * 23, y - 7 - bob, 2);
  ctx.fillStyle = P.wolfDark;
  const leg = Math.sin(w.walk) * 3;
  ctx.fillRect(x - 11, y + 2, 4, 8 + leg * 0.4); ctx.fillRect(x + 7, y + 2, 4, 8 - leg * 0.4);
}

export function drawWorld(ctx, state, vw, vh) {
  const cam = cameraFor(state, vw, vh);
  state.cam = cam;
  drawGround(ctx, state, cam, vw, vh);
  const drawables = [];
  for (const n of state.world.nodes) drawables.push({ y: n.y, draw: () => drawNode(ctx, n, cam) });
  for (const s of state.world.structures) drawables.push({ y: s.y + 4, draw: () => drawStructure(ctx, s, cam, state.time) });
  for (const w of state.wolves) drawables.push({ y: w.y + 6, draw: () => drawWolf(ctx, w, cam, state.time) });
  drawables.push({ y: state.player.y + 6, draw: () => drawPlayer(ctx, state, cam) });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
  if (state.nearNode && !state.player.dead) {
    const n = state.nearNode;
    ctx.strokeStyle = 'rgba(255,240,180,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(n.x - cam.x, n.y - cam.y + 8, n.r + 4, (n.r + 4) * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    if (state.player.gatherNode === n) {
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(n.x - cam.x, n.y - cam.y - 22, 9, -Math.PI / 2, -Math.PI / 2 + (state.player.gatherT / 0.55) * Math.PI * 2); ctx.stroke();
    }
  }
  if (state.building) {
    const wx = state.input.mx + cam.x, wy = state.input.my + cam.y;
    ctx.globalAlpha = 0.55;
    drawStructure(ctx, { kind: state.building.id, x: wx, y: wy, flame: state.time * 7 }, cam, state.time);
    ctx.globalAlpha = 1;
  }
  drawParticles(ctx, state, cam);
  drawDarkness(ctx, state, cam, vw, vh);
  if (state.raining) drawRain(ctx, state, vw, vh);
}

function drawParticles(ctx, state, cam) {
  for (const pt of state.particles) {
    ctx.globalAlpha = clamp(pt.life / pt.max, 0, 1);
    ctx.fillStyle = pt.color;
    blob(ctx, pt.x - cam.x, pt.y - cam.y, pt.r);
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = clamp(f.life / f.max, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(f.text, f.x - cam.x + 1, f.y - cam.y + 1);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(f.text, f.x - cam.x, f.y - cam.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

function drawDarkness(ctx, state, cam, vw, vh) {
  const d = state.darkness;
  if (d <= 0.02) return;
  const light = document.createElement('canvas');
  light.width = vw; light.height = vh;
  const lc = light.getContext('2d');
  lc.fillStyle = `rgba(8,12,34,${0.82 * d})`;
  lc.fillRect(0, 0, vw, vh);
  lc.globalCompositeOperation = 'destination-out';
  const punch = (x, y, r, a) => {
    const g = lc.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g; lc.beginPath(); lc.arc(x, y, r, 0, Math.PI * 2); lc.fill();
  };
  punch(state.player.x - cam.x, state.player.y - cam.y, lightRadius(state), 0.95);
  for (const s of state.world.structures) if (s.kind === 'campfire') punch(s.x - cam.x, s.y - cam.y, 240, 0.98);
  ctx.drawImage(light, 0, 0);
  ctx.fillStyle = `rgba(255,170,80,${0.1 * d})`;
  ctx.fillRect(0, 0, vw, vh);
}

function drawRain(ctx, state, vw, vh) {
  ctx.strokeStyle = 'rgba(170,200,235,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const x = (i * 97 + state.time * 340) % (vw + 40) - 20;
    const y = (i * 61 + state.time * 620) % (vh + 30) - 15;
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
}

export { fireGlowAt };
