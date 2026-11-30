// Crafting and building: gathered wood, stone and fiber become tools,
// a campfire, a shelter and fences — spending one resource to answer a danger.

import { ITEMS, RECIPES } from './config.js';
import { isBlocked } from './world.js';

export function canAfford(inv, cost) {
  return Object.entries(cost).every(([k, v]) => (inv[k] || 0) >= v);
}

export function payCost(inv, cost) {
  for (const [k, v] of Object.entries(cost)) inv[k] -= v;
}

export function costText(cost) {
  return Object.entries(cost).map(([k, v]) => `${v} ${ITEMS[k].name}`).join(' + ');
}

export function craftRecipe(state, recipe, fx) {
  const p = state.player;
  if (recipe.kind === 'item' && recipe.id === 'axe' && p.inv.axe > 0) { fx.message('You already carry a stone axe'); return; }
  if (!canAfford(p.inv, recipe.cost)) { fx.message(`Need ${costText(recipe.cost)} for a ${recipe.name}`); fx.sound('deny'); return; }
  if (recipe.kind === 'structure') {
    state.building = recipe;
    state.panel = '';
    fx.message(`Placing ${recipe.name} — click to build, Esc to cancel`);
    return;
  }
  payCost(p.inv, recipe.cost);
  p.inv[recipe.id] += 1;
  fx.floater(p.x, p.y - 36, `Crafted ${recipe.name}`);
  fx.sound('craft');
}

export function placeStructure(state, wx, wy, fx) {
  const recipe = state.building;
  if (!recipe) return false;
  if (!canAfford(state.player.inv, recipe.cost)) { fx.message(`Need ${costText(recipe.cost)}`); state.building = null; return false; }
  if (isBlocked(state.world, wx, wy, 12)) { fx.message('Blocked — find clear ground'); fx.sound('deny'); return false; }
  payCost(state.player.inv, recipe.cost);
  state.world.structures.push({ kind: recipe.id, x: wx, y: wy, flame: 0, builtAt: state.time });
  fx.sound('build');
  fx.floater(wx, wy - 30, `${recipe.name} built`);
  fx.chips(wx, wy, 'build');
  if (!canAfford(state.player.inv, recipe.cost)) state.building = null;
  return true;
}

export function recipeByIndex(i) {
  return RECIPES[i] || null;
}
