import * as THREE from 'three';
import { createGlowSprite } from '../render/materials.js';

function mesh(scene, geometry, color, position, scale = [1, 1, 1], emissive = '#000000') {
  const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color, emissive, emissiveIntensity: emissive === '#000000' ? 0 : 1.1, flatShading: true,
  }));
  object.position.set(...position);
  object.scale.set(...scale);
  object.castShadow = true;
  object.receiveShadow = true;
  scene.add(object);
  return object;
}

export function createProps(scene, random) {
  const nodes = [];
  const trunk = new THREE.CylinderGeometry(0.35, 0.55, 3.2, 7);
  const cap = new THREE.IcosahedronGeometry(1.7, 1);
  const treeSpots = [[-8,-6],[6,-10],[-13,1],[14,-5],[-15,-10],[14,10],[-12,11],[15,-15],[-4,16]];
  for (const [x, z] of treeSpots) {
    const size = 0.85 + random() * 0.4;
    mesh(scene, trunk, '#a9634b', [x, 1.5 * size, z], [size, size, size]);
    mesh(scene, cap, random() > 0.5 ? '#f0d7a1' : '#dc8a63', [x, 3.2 * size, z], [1.3 * size, 0.72 * size, 1.2 * size]);
  }
  for (const [x, z] of [[-3,4],[4,-3],[-7,-1],[9,4],[-11,8],[2,11],[13,5]]) {
    mesh(scene, new THREE.DodecahedronGeometry(0.8), '#7b8980', [x, 0.45, z], [1.4, 0.9, 1.15]);
  }
  const items = [
    ['WOOD',-2,2,'#d68a5e'],['WOOD',-8,-8,'#d68a5e'],['STONE',-4,-1,'#9bada0'],
    ['BERRIES',3,5,'#e65d70'],['GLOWCAP',-1,-5,'#55e4d3'],['RESIN',8,-3,'#e8b34e'],
    ['WOOD',11,9,'#d68a5e'],['BERRIES',-12,-7,'#e65d70'],['GLOWCAP',-8,11,'#55e4d3'],
  ];
  for (const [kind, x, z, color] of items) {
    const geo = kind === 'STONE' ? new THREE.DodecahedronGeometry(0.7) : new THREE.SphereGeometry(0.55, 7, 5);
    const node = mesh(scene, geo, color, [x, 0.5, z], kind === 'STONE' ? [1.2,0.8,1] : [0.8,1.3,0.8], kind === 'GLOWCAP' ? color : '#000000');
    if (kind === 'GLOWCAP') {
      const aura = createGlowSprite('#55e4d3', 2.8, 0.42);
      aura.position.set(x, 0.58, z);
      scene.add(aura);
    }
    nodes.push({ kind, amount: kind === 'WOOD' ? 3 : 1, mesh: node, position: new THREE.Vector3(x, 0, z) });
  }
  const beetle = new THREE.Group();
  mesh(beetle, new THREE.SphereGeometry(0.9, 8, 6), '#b83c79', [0,0.65,0], [1.4,0.75,1.1], '#8f2456');
  mesh(beetle, new THREE.ConeGeometry(0.4, 0.8, 5), '#ed6b99', [0,0.85,-0.75], [1.2,0.7,1]);
  beetle.position.set(5, 0, -8);
  scene.add(beetle);
  const beetleRim = createGlowSprite('#ed6399', 3.2, 0.24);
  beetleRim.position.set(5, 0.9, -8);
  scene.add(beetleRim);
  nodes.push({ kind: 'THORNBACK', amount: 0, mesh: beetle, position: beetle.position, threat: true });
  const ghost = new THREE.Group();
  mesh(ghost, new THREE.ConeGeometry(0.75, 2.7, 6), '#7845a5', [0,1.45,0], [1,1,0.8], '#7d45bb');
  mesh(ghost, new THREE.SphereGeometry(0.44, 7, 5), '#c18be3', [0,2.7,0], [1,0.8,0.8], '#a25bd4');
  ghost.position.set(-5, 0, -8);
  scene.add(ghost);
  nodes.push({ kind: 'SPOREWIGHT', amount: 0, mesh: ghost, position: ghost.position, threat: true });
  const swarm = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const wing = mesh(swarm, new THREE.IcosahedronGeometry(0.32, 0), '#f4e3a8', [
      Math.cos(i * 0.9) * 0.9, 0.4 + (i % 3) * 0.25, Math.sin(i * 0.9) * 0.8,
    ], [2.4,0.6,1.3], '#eadb9d');
    wing.rotation.y = i * 0.9;
  }
  swarm.position.set(8, 2.6, -4);
  scene.add(swarm);
  const mothRim = createGlowSprite('#fff0ae', 3.5, 0.24);
  mothRim.position.set(8, 2.6, -4);
  scene.add(mothRim);
  nodes.push({ kind: 'MOTHWING', amount: 0, mesh: swarm, position: swarm.position, threat: true });
  return nodes;
}
