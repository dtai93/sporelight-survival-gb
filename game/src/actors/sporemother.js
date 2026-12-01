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
  part(mesh, new THREE.SphereGeometry(2.4, 9, 7), '#6f398c', [0, 3.8, 0], [1.35, 1.3, 0.9], '#53266e');
  part(mesh, new THREE.CylinderGeometry(0.7, 1.25, 3.2, 8), '#503568', [0, 1.4, 0], [1.3, 1, 0.9]);
  const core = part(mesh, new THREE.OctahedronGeometry(0.82, 1), '#42d6cd', [0, 4, -2.02], [1, 1.2, 0.7], '#159a92');
  const coreGlow = createGlowSprite('#20e9d8', 1.5, 0.16);
  coreGlow.position.set(0, 4, 2.55);
  mesh.add(coreGlow);
  for (let index = 0; index < 5; index++) {
    const angle = index * Math.PI * 2 / 5;
    const cap = part(mesh, new THREE.SphereGeometry(1.05, 7, 5), index % 2 ? '#a84eae' : '#cd6bbd',
      [Math.cos(angle) * 1.55, 6.7 + (index % 2) * 0.38, Math.sin(angle) * 1.15],
      [1.25, 0.43, 0.95], '#8f408e');
    cap.rotation.z = Math.cos(angle) * 0.18;
  }
  part(mesh, new THREE.CylinderGeometry(1.1, 2.6, 0.65, 8), '#652e82',
    [0, 7.45, 0], [1, 1, 0.85], '#34174b');
  const gills = [];
  for (let index = 0; index < 7; index++) {
    const gill = part(mesh, new THREE.BoxGeometry(0.13, 1.6, 0.12), '#42d6cd',
      [(index - 3) * 0.31, 3.65, -2.15], [1, 1, 1], '#168f8d');
    gill.rotation.z = (index - 3) * 0.12;
    gills.push(gill);
    const farGill = part(mesh, new THREE.BoxGeometry(0.13, 1.6, 0.12), '#42d6cd',
      [(index - 3) * 0.31, 3.65, 2.15], [1, 1, 1], '#168f8d');
    farGill.rotation.z = (index - 3) * 0.12;
    gills.push(farGill);
  }
  const gillGlow = createGlowSprite('#20e9d8', 1.3, 0.12);
  gillGlow.position.set(0, 3.7, 2.45);
  mesh.add(gillGlow);
  part(mesh, new THREE.OctahedronGeometry(0.82, 1), '#42d6cd', [0, 4, 2.02], [1, 1.2, 0.7], '#159a92');
  for (const side of [-1, 1]) {
    const arm = part(mesh, new THREE.CylinderGeometry(0.24, 0.55, 3.5, 6), '#78428e',
      [side * 3.05, 2.8, -0.15], [1, 1, 0.8], '#4c2b64');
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
