// Follows Wren and widens the view as danger approaches at dusk.
import * as THREE from 'three';

export function createCameraRig(camera) {
  const offset = new THREE.Vector3(10, 13, 15);
  let shakeTime = 0;
  let shakeStrength = 0;
  let clock = 0;
  return {
    update(target, dt, phase = 'DAY') {
      clock += dt;
      shakeTime = Math.max(0, shakeTime - dt);
      const zoom = phase === 'DUSK' ? 1.2 : phase === 'NIGHT' ? 1.12 : 1;
      const desired = target.position.clone().addScaledVector(offset, zoom);
      if (shakeTime > 0) {
        const falloff = shakeTime / 0.22;
        desired.x += Math.sin(clock * 83) * shakeStrength * falloff;
        desired.y += Math.sin(clock * 117) * shakeStrength * falloff * 0.45;
      }
      camera.position.lerp(desired, 1 - Math.exp(-5 * dt));
      camera.lookAt(target.position.x, 0.5, target.position.z);
    },
    shake(strength = 0.28) {
      shakeTime = 0.22;
      shakeStrength = strength;
    },
  };
}
