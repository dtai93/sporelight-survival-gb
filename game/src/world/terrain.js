// Builds the walkable Mycel Wood floor, paths, and creek.
import * as THREE from 'three';

export function createTerrain(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90, 22, 22),
    new THREE.MeshStandardMaterial({ color: '#527b67', flatShading: true, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.receiveShadow = true;
  scene.add(ground);
  const bank = new THREE.Shape();
  bank.moveTo(-2, -48);
  bank.lineTo(1, -48);
  bank.lineTo(4, -18);
  bank.lineTo(0, 4);
  bank.lineTo(3, 25);
  bank.lineTo(0, 48);
  bank.lineTo(-3, 48);
  bank.lineTo(-1, 23);
  bank.lineTo(-4, 3);
  bank.lineTo(-2, -18);
  bank.closePath();
  const creek = new THREE.Mesh(new THREE.ShapeGeometry(bank), new THREE.MeshStandardMaterial({
    color: '#397f8a', roughness: 0.28, metalness: 0.12, side: THREE.DoubleSide,
  }));
  creek.rotation.x = -Math.PI / 2;
  creek.position.set(6, -0.08, 0);
  creek.receiveShadow = true;
  scene.add(creek);
  return { ground, creek };
}
