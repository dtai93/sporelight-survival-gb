export function createInput(canvas) {
  const keys = new Set();
  const pressedKeys = new Set();
  const pointer = { x: 0, y: 0, down: false, pressed: false };
  addEventListener('keydown', event => {
    if (!keys.has(event.code)) pressedKeys.add(event.code);
    keys.add(event.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  });
  addEventListener('keyup', event => keys.delete(event.code));
  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  });
  canvas.addEventListener('pointerdown', () => { pointer.down = true; pointer.pressed = true; });
  addEventListener('pointerup', () => { pointer.down = false; });
  return {
    keys, pointer,
    consumeKey(code) { const pressed = pressedKeys.has(code); pressedKeys.delete(code); return pressed; },
    consumePress() { const pressed = pointer.pressed; pointer.pressed = false; return pressed; },
    axis() {
      return {
        x: Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')),
        z: Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp')),
      };
    },
  };
}
