// Keyboard and mouse: WASD/arrows move, E or mouse gathers, Space swings,
// F eats or roasts, C opens crafting, R rests in a shelter, 1-5 quick-crafts.

export function makeInput(canvas, handlers) {
  const input = {
    up: false, down: false, left: false, right: false, sprint: false,
    gather: false, rest: false, mouseDown: false, mx: 0, my: 0,
  };
  const keys = {
    KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
    ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyE: 'gather', KeyR: 'rest',
  };
  addEventListener('keydown', (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'Space') { handlers.attack(); e.preventDefault(); }
    if (e.code === 'KeyF') handlers.eat();
    if (e.code === 'KeyC' || e.code === 'KeyB') handlers.toggleCraft();
    if (e.code === 'KeyM') handlers.toggleMute();
    if (e.code === 'Enter') handlers.confirm();
    if (e.code === 'Escape') handlers.cancel();
    if (e.code.startsWith('Digit')) handlers.quickCraft(Number(e.code.slice(5)) - 1);
  });
  addEventListener('keyup', (e) => { if (keys[e.code]) input[keys[e.code]] = false; });
  canvas.addEventListener('pointermove', (e) => { input.mx = e.clientX; input.my = e.clientY; });
  canvas.addEventListener('pointerdown', (e) => {
    input.mx = e.clientX; input.my = e.clientY; input.mouseDown = true;
    handlers.pointerDown(e.clientX, e.clientY);
  });
  addEventListener('pointerup', () => { input.mouseDown = false; });
  return input;
}
