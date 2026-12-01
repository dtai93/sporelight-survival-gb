// Gives each deterministic showcase a distinct cinematic composition.
import * as THREE from 'three';

const SHOTS = {
  cover: { offset: [-3.6, 1.7, 10], target: [1.1, 4.1, -4.5], fov: 50 },
  build: { offset: [1.8, 3.2, 8.5], target: [0.2, 1.5, -3.2], fov: 43 },
  siege: { offset: [2, 25, 10], target: [2.5, 0, -1], fov: 61 },
  ledger: { offset: [8, 3, 13], target: [-1, 2.7, -4], fov: 68 },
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
