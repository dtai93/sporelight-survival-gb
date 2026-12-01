// Collects keyboard, pointer, and wheel input for deterministic game updates.
export function createInput(canvas) {
  const keys = new Set();
  const pressedKeys = new Set();
  const pointer = { x: 0, y: 0, down: false, pressed: false, rightPressed: false };
  let wheelSteps = 0;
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
  canvas.addEventListener('pointerdown', event => {
    pointer.down = event.button === 0;
    if (event.button === 0) pointer.pressed = true;
    if (event.button === 2) pointer.rightPressed = true;
  });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  addEventListener('pointerup', () => { pointer.down = false; });
  canvas.addEventListener('wheel', event => {
    wheelSteps += Math.sign(event.deltaY);
    event.preventDefault();
  }, { passive: false });
  return {
    keys, pointer,
    consumeKey(code) { const pressed = pressedKeys.has(code); pressedKeys.delete(code); return pressed; },
    consumePress() { const pressed = pointer.pressed; pointer.pressed = false; return pressed; },
    consumeRightPress() { const pressed = pointer.rightPressed; pointer.rightPressed = false; return pressed; },
    consumeWheel() { const steps = wheelSteps; wheelSteps = 0; return steps; },
    axis() {
      return {
        x: Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft')),
        z: Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp')),
      };
    },
  };
}
