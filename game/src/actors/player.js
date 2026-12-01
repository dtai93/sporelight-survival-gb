// Builds Wren and applies responsive keyboard movement and dodging.
import * as THREE from 'three';

function part(parent, geometry, color, position, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createPlayer(scene) {
  const wren = new THREE.Group();
  const coat = part(wren, new THREE.ConeGeometry(0.72, 1.65, 7), '#e67838', [0, 0.95, 0]);
  part(wren, new THREE.SphereGeometry(0.4, 8, 6), '#e8b888', [0, 1.96, -0.06]);
  part(wren, new THREE.ConeGeometry(0.6, 0.9, 6), '#633e42', [0, 2.42, 0.08], [1.2, 0.8, 1.1]);
  part(wren, new THREE.TorusGeometry(0.42, 0.09, 5, 8), '#b75c39', [0, 2.18, -0.04]).rotation.x = Math.PI / 2;
  part(wren, new THREE.BoxGeometry(0.55, 0.58, 0.38), '#6f4939', [-0.62, 1.12, 0.14]);
  const strap = part(wren, new THREE.BoxGeometry(0.13, 1.15, 0.1), '#f1bb6b', [-0.34, 1.35, -0.3]);
  strap.rotation.z = -0.35;
  part(wren, new THREE.BoxGeometry(0.3, 0.12, 0.08), '#e6c27a', [0, 1.18, -0.67]);
  const leftArm = part(wren, new THREE.CylinderGeometry(0.12, 0.16, 0.92, 5), '#e67838', [-0.58, 1.18, 0]);
  leftArm.rotation.z = -0.35;
  const rightArm = part(wren, new THREE.CylinderGeometry(0.12, 0.16, 0.92, 5), '#e67838', [0.58, 1.18, 0]);
  rightArm.rotation.z = 0.35;
  part(wren, new THREE.SphereGeometry(0.07, 6, 4), '#27313c', [-0.16, 2, -0.43]);
  part(wren, new THREE.SphereGeometry(0.07, 6, 4), '#27313c', [0.16, 2, -0.43]);
  part(wren, new THREE.ConeGeometry(0.09, 0.24, 5), '#d78a64', [0, 1.91, -0.49], [1, 1, 0.8]).rotation.x = -Math.PI / 2;
  part(wren, new THREE.CylinderGeometry(0.045, 0.06, 1.25, 5), '#76513d', [0.76, 1.05, -0.04]).rotation.z = -0.2;
  part(wren, new THREE.BoxGeometry(0.36, 0.3, 0.12), '#c9d7c5', [0.78, 1.61, -0.05]).rotation.z = -0.2;
  const legs = [
    part(wren, new THREE.CylinderGeometry(0.12, 0.15, 0.58, 5), '#4a3c3a', [-0.24, 0.3, 0]),
    part(wren, new THREE.CylinderGeometry(0.12, 0.15, 0.58, 5), '#4a3c3a', [0.24, 0.3, 0]),
  ];
  wren.scale.setScalar(1.4);
  scene.add(wren);
  wren.userData = { coat, legs, leftArm, rightArm, cooldown: 0, dash: 0, walk: 0 };
  return wren;
}

export function movePlayer(wren, input, camera, dt) {
  const axis = input.axis();
  const offset = camera.position.clone().sub(wren.position);
  offset.y = 0;
  const forward = offset.normalize().negate();
  const right = new THREE.Vector3(-forward.z, 0, forward.x);
  const direction = right.multiplyScalar(axis.x).addScaledVector(forward, -axis.z);
  const moving = direction.lengthSq() > 0;
  if (moving) direction.normalize();
  const data = wren.userData;
  data.cooldown = Math.max(0, data.cooldown - dt);
  data.dash = Math.max(0, data.dash - dt);
  if (input.keys.has('Space') && data.cooldown === 0) { data.dash = 0.16; data.cooldown = 0.85; }
  const sprint = input.keys.has('ShiftLeft') || input.keys.has('ShiftRight');
  const speed = data.dash > 0 ? 11 : sprint ? 5.8 : 3.8;
  if (moving) {
    wren.position.addScaledVector(direction, speed * dt);
    data.walk += dt * (sprint ? 15 : 10);
    data.coat.rotation.z = Math.sin(data.walk) * 0.07;
    data.legs[0].rotation.x = Math.sin(data.walk * 1.4) * 0.45;
    data.legs[1].rotation.x = -data.legs[0].rotation.x;
  } else {
    data.coat.rotation.z = 0;
    data.legs[0].rotation.x = 0;
    data.legs[1].rotation.x = 0;
  }
  return sprint && moving;
}
