// Gives each deterministic showcase a distinct cinematic composition.
import * as THREE from 'three';

const SHOTS = {
  cover: { offset: [-4, 2, 10], target: [2, 5, -6.5], fov: 45 },
  build: { offset: [1.8, 3.2, 8.5], target: [0.2, 1.5, -3.2], fov: 43 },
  siege: { offset: [4.5, 6.5, 22], target: [0.5, 5.5, -4.5], fov: 55 },
  ledger: { offset: [6.5, 4, 16], target: [-3.5, 3, -8], fov: 64 },
};

export function applyShotCamera(camera, wren, name) {
  const shot = SHOTS[name];
  if (!shot) return;
  const offset = new THREE.Vector3(...shot.offset);
  const targetOffset = new THREE.Vector3(...shot.target);
  const target = wren.position.clone().add(targetOffset);
  camera.position.copy(wren.position).add(offset);
  camera.lookAt(target);
  camera.fov = shot.fov;
  camera.updateProjectionMatrix();
}
