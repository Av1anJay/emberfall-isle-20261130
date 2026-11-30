// The heads-up display: health, hunger, stamina and warmth bars, the day-night dial,
// the inventory hotbar, the crafting panel, the minimap, and title / game-over screens.

import { HOTBAR, ITEMS, PALETTE as P, RECIPES, WORLD } from './config.js';
import { clamp } from './random.js';
import { canAfford, costText } from './crafting.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = P.hud;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = P.hudLine; ctx.lineWidth = 1; ctx.stroke();
}

function bar(ctx, x, y, w, label, value, color, icon) {
  ctx.fillStyle = color; ctx.font = 'bold 12px system-ui';
  ctx.fillText(icon, x, y + 10);
  ctx.fillStyle = P.text;
  ctx.fillText(label, x + 16, y + 10);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x + 86, y, w, 12, 6); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, (w - 2) * clamp(value / 100, 0, 1));
  if (fw > 2) { ctx.beginPath(); ctx.roundRect(x + 87, y + 1, fw, 10, 5); ctx.fill(); }
  ctx.fillStyle = P.dim; ctx.font = '11px system-ui';
  ctx.fillText(String(Math.round(value)), x + 92 + w, y + 10);
}

export function drawHud(ctx, state, vw, vh) {
  const p = state.player;
  panel(ctx, 14, 14, 300, 118);
  bar(ctx, 26, 26, 150, 'Health', p.health, P.health, '♥');
  bar(ctx, 26, 48, 150, 'Hunger', p.hunger, P.hunger, '◉');
  bar(ctx, 26, 70, 150, 'Stamina', p.stamina, P.stamina, '⚡');
  bar(ctx, 26, 92, 150, 'Warmth', p.warmth, P.warmth, '♨');
  ctx.fillStyle = P.text; ctx.font = 'bold 13px system-ui';
  ctx.fillText(`Day ${state.day}`, 26, 124);

  drawDayDial(ctx, state, vw - 92, 62);
  drawMinimap(ctx, state, vw - 176, 118);
  drawHotbar(ctx, state, vw, vh);
  if (state.panel === 'craft') drawCraftPanel(ctx, state, vw, vh);
  if (state.building) banner(ctx, vw, `Building ${state.building.name} — click to place · Esc cancels`);
  else if (state.message && state.time - state.messageAt < 4) banner(ctx, vw, state.message);
  drawHints(ctx, state, vh);
}

function banner(ctx, vw, text) {
  ctx.font = 'bold 15px system-ui';
  const w = ctx.measureText(text).width + 36;
  panel(ctx, (vw - w) / 2, 16, w, 34);
  ctx.fillStyle = P.text; ctx.textAlign = 'center';
  ctx.fillText(text, vw / 2, 38);
  ctx.textAlign = 'left';
}

function drawDayDial(ctx, state, cx, cy) {
  panel(ctx, cx - 48, cy - 48, 96, 96);
  const t = state.timeOfDay;
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.stroke();
  const a = t * Math.PI * 2 - Math.PI / 2;
  const sx = cx + Math.cos(a) * 30, sy = cy + Math.sin(a) * 30;
  ctx.fillStyle = state.darkness > 0.5 ? '#cfd8ff' : '#ffd94d';
  ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fc76a';
  ctx.beginPath(); ctx.arc(cx, cy + 12, 22, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.text; ctx.font = 'bold 11px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(state.darkness > 0.5 ? 'NIGHT' : state.darkness > 0.15 ? 'DUSK' : 'DAY', cx, cy + 40);
  ctx.textAlign = 'left';
}

function drawMinimap(ctx, state, x, y) {
  const w = 162, h = 122;
  panel(ctx, x, y, w, h);
  const sx = (v) => x + 6 + (v / WORLD.w) * (w - 12);
  const sy = (v) => y + 6 + (v / WORLD.h) * (h - 12);
  ctx.fillStyle = '#33502f';
  ctx.beginPath(); ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 8); ctx.fill();
  ctx.fillStyle = '#ffb347';
  for (const s of state.world.structures) if (s.kind === 'campfire') { ctx.beginPath(); ctx.arc(sx(s.x), sy(s.y), 3.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#e8e3f0';
  for (const s of state.world.structures) if (s.kind === 'shelter') { ctx.fillRect(sx(s.x) - 3, sy(s.y) - 3, 6, 6); }
  ctx.fillStyle = '#ff5a4d';
  for (const wlf of state.wolves) { ctx.beginPath(); ctx.arc(sx(wlf.x), sy(wlf.y), 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#20303f'; ctx.stroke();
}

function drawHotbar(ctx, state, vw, vh) {
  const slot = 62, gap = 8;
  const total = HOTBAR.length * slot + (HOTBAR.length - 1) * gap;
  const x0 = (vw - total) / 2, y0 = vh - slot - 16;
  panel(ctx, x0 - 10, y0 - 10, total + 20, slot + 20);
  HOTBAR.forEach((id, i) => {
    const x = x0 + i * (slot + gap);
    const item = ITEMS[id];
    const n = state.player.inv[id] || 0;
    ctx.fillStyle = n > 0 ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x, y0, slot, slot, 8); ctx.fill();
    ctx.strokeStyle = P.hudLine; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.globalAlpha = n > 0 ? 1 : 0.35;
    drawItemIcon(ctx, id, x + slot / 2, y0 + 22);
    ctx.globalAlpha = 1;
    ctx.fillStyle = P.text; ctx.font = 'bold 12px system-ui';
    ctx.fillText(`×${n}`, x + slot / 2, y0 + 48);
    ctx.fillStyle = P.dim; ctx.font = '9px system-ui';
    ctx.fillText(item.name, x + slot / 2, y0 + 59);
    ctx.textAlign = 'left';
  });
}

// Vector item icons, drawn with paths so they render identically everywhere
// (no emoji font needed): a log, a rock, wheat, berries, a skewer, a torch, an axe.
function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'wood') {
    ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.roundRect(-13, -5, 26, 10, 5); ctx.fill();
    ctx.fillStyle = '#c99a63'; ctx.beginPath(); ctx.arc(-10, 0, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-10, 0, 2.2, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'stone') {
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-7, -7); ctx.lineTo(4, -10); ctx.lineTo(12, -2); ctx.lineTo(9, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#767f89';
    ctx.beginPath(); ctx.moveTo(-12, 6); ctx.lineTo(-1, 1); ctx.lineTo(9, 7); ctx.closePath(); ctx.fill();
  } else if (id === 'fiber') {
    ctx.strokeStyle = '#d8c56a'; ctx.lineWidth = 2.2;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(dx, 9); ctx.quadraticCurveTo(dx + 2, -2, dx, -10); ctx.stroke();
      ctx.fillStyle = '#e8d98a';
      ctx.beginPath(); ctx.ellipse(dx, -8, 2.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'berry') {
    ctx.fillStyle = '#7a5fd0';
    for (const [dx, dy] of [[-6, 2], [0, -4], [6, 2], [0, 5]]) { ctx.beginPath(); ctx.arc(dx, dy, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#4d8a45';
    ctx.beginPath(); ctx.ellipse(3, -9, 5, 2.6, -0.5, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'cooked') {
    ctx.strokeStyle = '#c99a63'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-9, 9); ctx.lineTo(9, -9); ctx.stroke();
    ctx.fillStyle = '#e08a4c';
    for (const t of [-4, 1, 6]) { ctx.beginPath(); ctx.arc(t, -t, 4.6, 0, Math.PI * 2); ctx.fill(); }
  } else if (id === 'torch') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -2); ctx.stroke();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(7, -5, 4, 0); ctx.quadraticCurveTo(0, 3, -4, 0); ctx.quadraticCurveTo(-7, -5, 0, -13); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(0, -4, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'axe') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(5, -8); ctx.stroke();
    ctx.fillStyle = '#c9d1d9';
    ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(13, -6); ctx.lineTo(11, 3); ctx.lineTo(1, -2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawCraftPanel(ctx, state, vw, vh) {
  const w = 430, h = 76 + RECIPES.length * 52;
  const x = (vw - w) / 2, y = (vh - h) / 2 - 20;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = P.text; ctx.font = 'bold 19px system-ui';
  ctx.fillText('Craft & Build', x + 20, y + 34);
  ctx.fillStyle = P.dim; ctx.font = '12px system-ui';
  ctx.fillText('Press 1–5 or click a recipe · C closes', x + 20, y + 54);
  RECIPES.forEach((r, i) => {
    const ry = y + 68 + i * 52;
    const ok = canAfford(state.player.inv, r.cost);
    ctx.fillStyle = ok ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(x + 14, ry, w - 28, 44, 8); ctx.fill();
    ctx.fillStyle = ok ? P.text : P.dim; ctx.font = 'bold 15px system-ui';
    ctx.fillText(`${i + 1}. ${r.name}`, x + 26, ry + 20);
    ctx.font = '12px system-ui';
    ctx.fillText(r.hint, x + 26, ry + 37);
    ctx.textAlign = 'right';
    ctx.fillStyle = ok ? '#ffd76a' : '#e88a7a';
    ctx.fillText(costText(r.cost), x + w - 26, ry + 27);
    ctx.textAlign = 'left';
  });
  state.craftRects = RECIPES.map((r, i) => ({ x: x + 14, y: y + 68 + i * 52, w: w - 28, h: 44, recipe: r }));
}

function drawHints(ctx, state, vh) {
  ctx.fillStyle = 'rgba(242,240,230,0.85)';
  ctx.font = '12px system-ui';
  const lines = state.panel === 'craft' ? [] : [
    'WASD move · Shift sprint · E / click gather · Space fight',
    'F eat or roast · C craft & build · R rest in shelter · M mute',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 16, vh - 44 + i * 17));
  if (state.nearNode && !state.player.dead) {
    const names = { pine: 'Pine — wood + fiber', tree: 'Tree — wood + fiber', rock: 'Rock — stone', bush: 'Berry bush — food', grass: 'Grass — fiber' };
    ctx.font = 'bold 13px system-ui'; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`Hold E: ${names[state.nearNode.kind] || ''}`, 16, vh - 66);
  }
}

export function drawTitle(ctx, state, vw, vh) {
  ctx.fillStyle = 'rgba(6,10,20,0.55)';
  ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347'; ctx.font = 'bold 64px system-ui';
  ctx.fillText('EMBERFALL ISLE', vw / 2, vh / 2 - 90);
  ctx.fillStyle = P.text; ctx.font = '20px system-ui';
  ctx.fillText('Gather by day. Build before dark. Survive the wolves.', vw / 2, vh / 2 - 48);
  ctx.font = '15px system-ui'; ctx.fillStyle = P.dim;
  ctx.fillText('WASD move · E gather · F eat · C craft · Space fight · R rest', vw / 2, vh / 2 - 8);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 19px system-ui';
  ctx.fillText('Press Enter or click to wash ashore', vw / 2, vh / 2 + 44);
  ctx.textAlign = 'left';
}

export function drawGameOver(ctx, state, vw, vh) {
  ctx.fillStyle = 'rgba(10,6,10,0.66)';
  ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5534b'; ctx.font = 'bold 52px system-ui';
  ctx.fillText('THE ISLE CLAIMS YOU', vw / 2, vh / 2 - 60);
  ctx.fillStyle = P.text; ctx.font = '19px system-ui';
  ctx.fillText(`You survived ${state.day} day${state.day === 1 ? '' : 's'} · wolves driven off: ${state.wolvesGone}`, vw / 2, vh / 2 - 14);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 18px system-ui';
  ctx.fillText('Press Enter to try again', vw / 2, vh / 2 + 30);
  ctx.textAlign = 'left';
}
