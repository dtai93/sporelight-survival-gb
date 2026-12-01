// Gives each deterministic showcase a distinct cinematic composition.
import * as THREE from 'three';

const SHOTS = {
  cover: { offset: [8, 8, 18], target: [0, 1.3, 0], fov: 47 },
  build: { offset: [5.3, 6.5, 11.7], target: [0, 1.4, 0], fov: 48 },
  siege: { offset: [4, 17, 15], target: [1, 0, -1], fov: 53 },
  ledger: { offset: [13, 12, 16], target: [0, 0, -1], fov: 48 },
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
