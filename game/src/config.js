// Emberfall Isle — shared constants: world size, item table, recipes, palette.

export const WORLD = { w: 1680, h: 1260 };
export const DAY_SECONDS = 210; // one full day-night cycle
export const TILE = 42;

export const ITEMS = {
  wood:   { name: 'Wood',   icon: '🪵', color: '#b07a3f' },
  stone:  { name: 'Stone',  icon: '🪨', color: '#9aa3ad' },
  fiber:  { name: 'Fiber',  icon: '🌾', color: '#d8c56a' },
  berry:  { name: 'Berry',  icon: '🫐', color: '#7a5fd0' },
  cooked: { name: 'Roast Berry', icon: '🍡', color: '#e08a4c' },
  torch:  { name: 'Torch',  icon: '🔦', color: '#ffb347' },
  axe:    { name: 'Stone Axe', icon: '🪓', color: '#c9d1d9' },
};

export const HOTBAR = ['wood', 'stone', 'fiber', 'berry', 'cooked', 'torch', 'axe'];

// Crafting: tools go to the inventory, structures enter build mode and are placed with the mouse.
export const RECIPES = [
  { id: 'torch',    name: 'Torch',    kind: 'item',      cost: { wood: 1, fiber: 2 }, hint: 'Carry light into the dark' },
  { id: 'axe',      name: 'Stone Axe', kind: 'item',    cost: { wood: 2, stone: 2 }, hint: 'Gather faster, hit harder' },
  { id: 'campfire', name: 'Campfire', kind: 'structure', cost: { wood: 4, stone: 3 }, hint: 'Warmth, light, cooking, safety' },
  { id: 'shelter',  name: 'Shelter',  kind: 'structure', cost: { wood: 6, fiber: 4 }, hint: 'Rest to heal; wolves keep away' },
  { id: 'fence',    name: 'Fence',    kind: 'structure', cost: { wood: 2 },           hint: 'A wall wolves cannot cross' },
];

export const PALETTE = {
  grass: '#4d7c4a', grassDark: '#426b3f', sand: '#d9c48f', water: '#2e6f9e', waterDeep: '#24597f',
  trunk: '#6b4a2b', leaf: '#2f6b35', leafLight: '#3f8a45', pine: '#27543a',
  rock: '#8b939c', rockDark: '#6d757e', berryBush: '#356b3a', berryDot: '#8a6fe8',
  skin: '#e8b58a', coat: '#c2543a', coatDark: '#9c3f2a', pants: '#3d4a63',
  wolf: '#5a5f6b', wolfDark: '#43474f', wolfEye: '#ffd94d',
  fire: '#ff9a3c', fireCore: '#ffd76a', ember: '#ff6a2a',
  hud: 'rgba(12,18,28,0.82)', hudLine: 'rgba(255,255,255,0.16)', text: '#f2f0e6', dim: '#b9c0c9',
  health: '#e5534b', hunger: '#f0a13c', stamina: '#7fc76a', warmth: '#5fb3d9',
};
