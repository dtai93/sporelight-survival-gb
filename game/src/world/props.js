// Seeds harvestable props, ruins, and forest threats across the world.
import * as THREE from 'three';
import { createGlowSprite } from '../render/materials.js';
import { createSporemother } from '../actors/sporemother.js';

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
  mesh(beetle, new THREE.SphereGeometry(0.72, 8, 6), '#75234e', [0,0.58,0.05], [1.25,0.55,1.35], '#8f2456');
  mesh(beetle, new THREE.SphereGeometry(0.7, 8, 5), '#c53d7d', [0,0.9,0.18], [1.28,0.62,1.08], '#8f2456');
  mesh(beetle, new THREE.SphereGeometry(0.52, 7, 5), '#e25491', [0,1.02,-0.55], [0.85,0.55,0.72], '#9b285b');
  for (let segment = -1; segment <= 1; segment++) {
    mesh(beetle, new THREE.BoxGeometry(0.08,0.5,0.84), '#f27ca9', [segment * 0.34,1.19,0.12], [1,1,1], '#9b285b');
  }
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 3; leg++) {
      const limb = mesh(beetle, new THREE.CylinderGeometry(0.09,0.13,0.78,5), '#702548',
        [side * 0.82,0.36,0.52 - leg * 0.54]);
      limb.rotation.z = side * -0.75;
      limb.rotation.x = leg === 0 ? -0.35 : 0.35;
    }
    const horn = mesh(beetle, new THREE.ConeGeometry(0.16,0.72,5), '#f68aae',
      [side * 0.34,1.35,-1.02]);
    horn.rotation.x = -0.42;
    mesh(beetle, new THREE.SphereGeometry(0.13,6,4), '#f8df63',
      [side * 0.27,1.05,-0.98], [1,1,0.6], '#f3bd38');
  }
  beetle.position.set(5, 0, -8);
  scene.add(beetle);
  const beetleRim = createGlowSprite('#ed6399', 3.2, 0.24);
  beetleRim.position.set(5, 0.9, -8);
  scene.add(beetleRim);
  nodes.push({ kind: 'THORNBACK', amount: 0, mesh: beetle, position: beetle.position, threat: true });
  const ghost = new THREE.Group();
  mesh(ghost, new THREE.CylinderGeometry(0.12,0.88,2.5,7), '#573478', [0,1.35,0], [1,1,0.72], '#48265f');
  mesh(ghost, new THREE.ConeGeometry(0.7,0.68,6), '#704397', [0,2.4,0.03], [1,1,0.82], '#7d45bb');
  mesh(ghost, new THREE.SphereGeometry(0.39,7,5), '#342748', [0,2.63,-0.1], [1,0.92,0.8], '#a25bd4');
  for (const side of [-1,1]) {
    const sleeve = mesh(ghost, new THREE.CylinderGeometry(0.12,0.2,1.45,5), '#69408a',
      [side * 0.72,1.62,-0.08], [1,1,0.75], '#7d45bb');
    sleeve.rotation.z = side * -0.48;
    mesh(ghost, new THREE.SphereGeometry(0.08,5,4), '#8af6ed',
      [side * 0.15,2.69,-0.4], [1,1,0.4], '#55e4d3');
  }
  for (let wisp = 0; wisp < 3; wisp++) {
    const tail = mesh(ghost, new THREE.ConeGeometry(0.24,1.2,5), '#9664b6',
      [(wisp - 1) * 0.45,0.35,0.28 + wisp * 0.08], [0.8,1,0.6], '#733c9e');
    tail.rotation.z = (wisp - 1) * 0.3;
  }
  ghost.position.set(-5, 0, -8);
  scene.add(ghost);
  nodes.push({ kind: 'SPOREWIGHT', amount: 0, mesh: ghost, position: ghost.position, threat: true });
  const swarm = new THREE.Group();
  swarm.userData.moths = [];
  for (let i = 0; i < 10; i++) {
    const moth = new THREE.Group();
    const angle = i * Math.PI * 2 / 10;
    moth.position.set(Math.cos(angle) * 1.15, 0.4 + (i % 3) * 0.24, Math.sin(angle) * 0.85);
    mesh(moth, new THREE.SphereGeometry(0.12,5,4), '#b98753', [0,0,0], [0.75,1,1.3]);
    const leftWing = mesh(moth, new THREE.SphereGeometry(0.2,5,4), '#fff0bd', [-0.19,0.04,0],
      [1.5,0.18,1], '#e8d69a');
    const rightWing = mesh(moth, new THREE.SphereGeometry(0.2,5,4), '#f8dea0', [0.19,0.04,0],
      [1.5,0.18,1], '#e8d69a');
    moth.userData.wings = [leftWing, rightWing];
    moth.rotation.y = -angle;
    swarm.add(moth);
    swarm.userData.moths.push(moth);
  }
  swarm.position.set(8, 2.6, -4);
  scene.add(swarm);
  const mothRim = createGlowSprite('#fff0ae', 3.5, 0.24);
  mothRim.position.set(8, 2.6, -4);
  scene.add(mothRim);
  nodes.push({ kind: 'MOTHWING', amount: 0, mesh: swarm, position: swarm.position, threat: true });
  nodes.push(createSporemother(scene));
  return nodes;
}
