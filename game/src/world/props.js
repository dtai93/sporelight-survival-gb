// Seeds harvestable props, ruins, and forest threats across the world.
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
  const grassGeometry = new THREE.ConeGeometry(0.13, 0.58, 4);
  const grassMaterial = new THREE.MeshStandardMaterial({ color: '#78a36f', flatShading: true });
  for (let i = 0; i < 54; i++) {
    const x = (random() - 0.5) * 38;
    const z = (random() - 0.5) * 34;
    if (Math.hypot(x, z) < 5) continue;
    const tuft = new THREE.Group();
    for (let blade = 0; blade < 3; blade++) {
      const leaf = new THREE.Mesh(grassGeometry, grassMaterial);
      leaf.position.set((blade - 1) * 0.15, 0.28, (random() - 0.5) * 0.2);
      leaf.rotation.z = (blade - 1) * 0.32;
      tuft.add(leaf);
    }
    tuft.position.set(x, 0, z);
    scene.add(tuft);
  }
  const smallStem = new THREE.CylinderGeometry(0.08, 0.11, 0.42, 5);
  const smallCap = new THREE.IcosahedronGeometry(0.27, 0);
  for (let i = 0; i < 17; i++) {
    const x = (random() - 0.5) * 36;
    const z = (random() - 0.5) * 32;
    if (Math.hypot(x, z) < 5.5) continue;
    const tint = i % 3 === 0 ? '#e37a60' : i % 3 === 1 ? '#dfc98b' : '#82c7a2';
    mesh(scene, smallStem, '#e8d2a7', [x, 0.21, z]);
    mesh(scene, smallCap, tint, [x, 0.49, z], [1.2, 0.72, 1.1]);
  }
  const fallenLog = new THREE.CylinderGeometry(0.25, 0.32, 2.8, 6);
  for (const [x, z, angle] of [[-17,4,0.2],[17,-3,1.1],[-5,18,-0.6],[12,16,0.8],[-18,-14,0.4],[19,12,-0.3]]) {
    const log = mesh(scene, fallenLog, '#8a5942', [x, 0.3, z], [1, 1, 1]);
    log.rotation.z = Math.PI / 2;
    log.rotation.y = angle;
  }
  const ruinStone = new THREE.MeshStandardMaterial({ color: '#8f9585', flatShading: true });
  for (const [x, z] of [[-19,-5],[18,6],[-14,17],[16,-15],[-21,9],[9,20]]) {
    const ruin = new THREE.Group();
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.2, 5), ruinStone);
    column.position.y = 0.55;
    column.rotation.z = 0.25;
    const capstone = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.72), ruinStone);
    capstone.position.set(0, 1.65, 0);
    ruin.add(column, capstone);
    ruin.position.set(x, 0, z);
    ruin.rotation.y = random() * Math.PI;
    scene.add(ruin);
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
