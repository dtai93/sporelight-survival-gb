// Builds and updates the Sporemother boss and her timed spore surges.
import * as THREE from 'three';
import { createGlowSprite } from '../render/materials.js';

function part(parent, geometry, color, position, scale, emissive = '#000000') {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color, emissive,
    emissiveIntensity: emissive === '#000000' ? 0
      : emissive === '#159a92' || emissive === '#168f8d' ? 1.2 : 0.75,
    flatShading: true,
  }));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createSporemother(scene, position = [11, 0, -9]) {
  const mesh = new THREE.Group();
  part(mesh, new THREE.CylinderGeometry(0.72, 1.2, 4.2, 8), '#594064',
    [0, 2.7, 0], [1, 1, 0.9], '#311f45');
  part(mesh, new THREE.SphereGeometry(1.25, 8, 6), '#784589',
    [0, 4.35, 0], [1, 0.9, 0.78], '#48265e');
  const capProfile = [
    new THREE.Vector2(0, 0), new THREE.Vector2(1.05, 0.04),
    new THREE.Vector2(2.5, 0.22), new THREE.Vector2(3.65, 0.48),
    new THREE.Vector2(4.15, 0.75), new THREE.Vector2(3.65, 0.92),
    new THREE.Vector2(2.55, 0.8), new THREE.Vector2(1.35, 0.56),
    new THREE.Vector2(0, 0.48),
  ];
  part(mesh, new THREE.LatheGeometry(capProfile, 10), '#963d9b',
    [0, 6.35, 0], [1, 1, 0.82], '#5d286f');
  part(mesh, new THREE.CylinderGeometry(3.45, 3.45, 0.16, 10), '#e184c7',
    [0, 6.21, 0], [1, 1, 0.82], '#9b428c');
  const core = part(mesh, new THREE.OctahedronGeometry(0.72, 1), '#65fff0',
    [0, 4.35, 1.13], [1, 1.15, 0.7], '#16c9bd');
  const coreGlow = createGlowSprite('#20e9d8', 1.35, 0.18);
  coreGlow.position.set(0, 4.35, 1.5);
  mesh.add(coreGlow);
  const gills = [];
  for (let index = -4; index <= 4; index++) {
    const x = index * 0.52;
    const gill = part(mesh, new THREE.BoxGeometry(0.16, 0.72, 0.12), '#72f5df',
      [x, 5.77 - Math.abs(index) * 0.035, 1.5], [1, 1, 1], '#168f8d');
    gill.rotation.z = index * 0.055;
    gills.push(gill);
  }
  const gillGlow = createGlowSprite('#20e9d8', 1.5, 0.16);
  gillGlow.position.set(0, 5.75, 1.65);
  mesh.add(gillGlow);
  for (let index = -3; index <= 3; index++) {
    const length = 1.25 + (Math.abs(index) % 2) * 0.48;
    const tendril = part(mesh, new THREE.CylinderGeometry(0.045, 0.16, length, 5),
      index % 2 ? '#713879' : '#a94b9d',
      [index * 0.92, 5.75 - length / 2, 1.14], [1, 1, 1], '#542b68');
    tendril.rotation.z = index * -0.07;
  }
  for (const side of [-1, 1]) {
    const arm = part(mesh, new THREE.CylinderGeometry(0.22, 0.48, 3.4, 6), '#78428e',
      [side * 2.25, 2.55, 0], [1, 1, 0.8], '#4c2b64');
    arm.rotation.z = side * -0.5;
  }
  const surgeRing = new THREE.Mesh(
    new THREE.RingGeometry(1, 1.18, 32),
    new THREE.MeshBasicMaterial({ color: '#d996ff', transparent: true, opacity: 0, side: THREE.DoubleSide }),
  );
  surgeRing.rotation.x = -Math.PI / 2;
  surgeRing.position.y = 0.12;
  mesh.add(surgeRing);
  mesh.position.set(...position);
  mesh.traverse(object => { if (object.isMesh) object.castShadow = true; });
  scene.add(mesh);
  return {
    kind: 'SPOREMOTHER', amount: 0, mesh, position: mesh.position, threat: true,
    health: 480, maxHealth: 480, core, gills, surgeRing, surgeCooldown: 7, surgeTime: 0,
    bob: Math.PI / 3, surgeHit: false, coreExposed: false, coreExposeTime: 0,
  };
}

export function updateSporemother(boss, player, lights, stats, time, dt) {
  const active = time.phase === 'DUSK' || time.phase === 'NIGHT';
  if (!active || boss.health <= 0) return;
  boss.bob += dt * 1.8;
  boss.coreExposeTime = Math.max(0, boss.coreExposeTime - dt);
  boss.coreExposed = boss.coreExposeTime > 0;
  boss.mesh.position.y = Math.sin(boss.bob) * 0.24;
  boss.core.material.emissiveIntensity = 1.3 + (Math.sin(boss.bob * 2) + 1) * 0.45;
  boss.surgeCooldown -= dt;
  boss.surgeTime = Math.max(0, boss.surgeTime - dt);
  if (boss.surgeCooldown <= 0) {
    boss.surgeCooldown = 12;
    boss.surgeTime = 1.5;
    boss.surgeHit = false;
  }
  boss.surgeRing.material.opacity = boss.surgeTime > 0 ? boss.surgeTime * 0.32 : 0;
  const radius = boss.surgeTime > 0 ? 5 + (1.5 - boss.surgeTime) * 8 : 1;
  boss.surgeRing.scale.setScalar(radius);
  if (boss.surgeTime > 0 && boss.surgeTime <= 0.75 && !boss.surgeHit) {
    boss.surgeHit = true;
    const sheltered = lights.some(light => light.fuelSeconds > 0 && light.radius > 0
      && light.position.distanceTo(player.position) < light.radius);
    if (!sheltered && boss.position.distanceTo(player.position) < 15) stats.damage(8);
  }
}
