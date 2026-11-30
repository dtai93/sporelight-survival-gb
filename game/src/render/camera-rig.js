import * as THREE from 'three';

export function createCameraRig(camera) {
  const offset = new THREE.Vector3(12, 15, 18);
  return {
    update(target, dt) {
      const desired = target.position.clone().add(offset);
      camera.position.lerp(desired, 1 - Math.exp(-5 * dt));
      camera.lookAt(target.position.x, 0.5, target.position.z);
    },
  };
}
