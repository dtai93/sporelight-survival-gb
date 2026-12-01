// Stages fixed-step showcase states using the same game objects as play.
import * as THREE from 'three';
import { buildStructure, placeLantern } from '../systems/building.js';
import { createGlowSprite } from '../render/materials.js';
import { applyShotCamera } from './shot-cameras.js';

const TIMES = { cover: 2 * 360 + 237, build: 360 + 207, siege: 2 * 360 + 323, ledger: 4 * 360 + 342 };
export function shotSeconds(name) { return TIMES[name] ?? 0; }

function card(className, title, body) {
  const el = document.createElement('section');
  el.className = `shot-card ${className}`;
  el.innerHTML = `<b>${title}</b>${body}`;
  document.body.append(el);
}

function addChopChips(scene, position) {
  const material = new THREE.MeshStandardMaterial({ color: '#d68a5e', flatShading: true });
  for (let index = 0; index < 7; index++) {
    const chip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12 + (index % 2) * 0.05, 0), material);
    chip.position.set(position.x + (index - 3) * 0.18, 0.55 + (index % 3) * 0.16, position.z + (index % 2) * 0.24);
    chip.rotation.set(index * 0.4, index * 0.7, index * 0.3);
    scene.add(chip);
  }
}

function addStrikePose(scene, wren, target) {
  wren.userData.rightArm.rotation.x = -0.8;
  wren.userData.rightArm.rotation.z = -0.9;
  const tool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.075, 1.15, 5),
    new THREE.MeshStandardMaterial({ color: '#76513d', flatShading: true }),
  );
  tool.position.set(0.92, 1.45, -0.08);
  tool.rotation.set(0.7, 0, -0.65);
  wren.add(tool);
  const flash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshBasicMaterial({ color: '#fff5dd', transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  flash.position.copy(wren.position).lerp(target.position, 0.52);
  flash.position.y = 1.45;
  scene.add(flash);
}

function addWall(scene, x, z) {
  for (let i = -1; i <= 1; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.7, 6),
      new THREE.MeshStandardMaterial({ color: '#87533c', flatShading: true }));
    log.rotation.z = Math.PI / 2;
    log.position.set(x + i * 0.65, 0.35 + (i % 2) * 0.2, z);
    log.castShadow = true;
    scene.add(log);
  }
}

function addHearthEmbers(scene) {
  const emberMaterial = new THREE.MeshBasicMaterial({
    color: '#ffb34e', transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const emberGeometry = new THREE.TetrahedronGeometry(0.11, 0);
  for (let index = 0; index < 12; index++) {
    const ember = new THREE.Mesh(emberGeometry, emberMaterial);
    const angle = index * 2.399;
    const radius = 0.2 + (index % 4) * 0.16;
    ember.position.set(-3 + Math.cos(angle) * radius, 0.9 + (index % 5) * 0.26,
      Math.sin(angle) * radius);
    ember.rotation.set(index * 0.4, index * 0.7, index * 0.2);
    scene.add(ember);
  }
  const glow = createGlowSprite('#ff9348', 3.6, 0.42);
  glow.position.set(-3, 1.15, 0);
  scene.add(glow);
}

export function stageShot(name, { scene, camera, wren, inventory, stats, nodes, lights, pell, speechBubbles, buildMenu, buildPreview, choiceCard, questLog, craftingTree }) {
  if (!TIMES[name]) return;
  stats.health = { cover: 64, build: 91, siege: 28, ledger: 100 }[name];
  stats.hunger = { cover: 41, build: 72, siege: 19, ledger: 88 }[name];
  stats.lightSeconds = { cover: 65, build: 90, siege: 24, ledger: 180 }[name];
  Object.assign(inventory.counts, {
    WOOD: name === 'build' ? 12 : 7, STONE: name === 'build' ? 8 : 5,
    BERRIES: name === 'ledger' ? 4 : 2,
    GLOWCAP: name === 'siege' ? 0 : name === 'build' ? 3 : name === 'ledger' ? 4 : 2,
    RESIN: name === 'siege' ? 0 : name === 'build' ? 3 : name === 'ledger' ? 5 : 1,
    LANTERN: name === 'ledger' ? 3 : 2, STEW: name === 'ledger' ? 2 : 1,
    CHITIN: name === 'siege' ? 2 : 0, LIGHT_BOMB: name === 'siege' ? 1 : 0,
  });
  inventory.select({ cover: 0, build: 2, siege: 7, ledger: 4 }[name]);
  questLog.set('lantern', 1);
  if (name === 'cover') questLog.set('wall', 2);
  if (name === 'cover') questLog.set('glowcap', 3);
  if (name === 'build') questLog.set('glowcap', 1);
  if (name === 'siege') { questLog.set('wall', 2); questLog.set('sporemother', 0); }
  if (name === 'ledger') {
    questLog.set('glowcap', 3); questLog.set('wall', 3);
    questLog.set('sporemother', 1); questLog.set('greatLamp', 1);
  }
  wren.position.set(name === 'build' ? -1 : name === 'siege' ? -5 : name === 'ledger' ? 2 : 0, 0,
    name === 'siege' ? 2 : name === 'ledger' ? 3 : 1);
  if (name === 'siege') wren.scale.setScalar(1.8);
  if (name === 'ledger') wren.scale.setScalar(1.7);
  wren.rotation.y = Math.PI;
  const pellPosition = name === 'siege' ? [2, 0, -1.5] : name === 'build' ? [-1, 0, -2] : name === 'cover' ? [-2.5, 0, -2] : [-4, 0, -1];
  pell.position.set(...pellPosition);
  pell.mesh.scale.setScalar(name === 'cover' ? 1.25 : name === 'siege' ? 1.6 : name === 'ledger' ? 1.2 : 1);
  pell.light.radius = name === 'cover' || name === 'siege' ? 2.2 : 0;
  pell.ring.visible = pell.light.radius > 0;
  const at = (kind, position, visible = true) => {
    const node = nodes.find(item => item.kind === kind);
    if (node) { node.position.set(...position); node.mesh.visible = visible; }
  };
  const boss = nodes.find(node => node.kind === 'SPOREMOTHER');
  if (boss) {
    boss.position.set(name === 'siege' ? -4 : 3.8, 0, name === 'siege' ? -4.5 : -8);
    if (name === 'cover' || name === 'siege') boss.mesh.scale.set(1.9, 1.5, 1.65);
    boss.health = name === 'siege' ? 298 : boss.maxHealth;
    boss.surgeTime = name === 'siege' ? 1 : 0;
    boss.coreExposed = name === 'siege';
    boss.coreExposeTime = name === 'siege' ? 3 : 0;
    boss.mesh.visible = name === 'cover' || name === 'siege' || name === 'ledger';
    if (name === 'ledger') {
      boss.health = 0;
      boss.mesh.scale.setScalar(0.7);
      boss.mesh.rotation.z = Math.PI / 2;
    }
  }
  at('THORNBACK', name === 'cover' ? [7, 0, -4.8] : name === 'siege' ? [4, 0, -2.5]
    : name === 'ledger' ? [-1, 0, -2] : [2, 0, -2]);
  at('SPOREWIGHT', name === 'cover' ? [4.8, 0, -6.5] : name === 'siege' ? [-3, 0, 2] : [-2, 0, -2], name !== 'build');
  for (const [kind, scale] of [['THORNBACK', 1.45], ['SPOREWIGHT', 1.35]]) {
    const threat = nodes.find(node => node.kind === kind);
    if (threat && name === 'cover') threat.mesh.scale.setScalar(scale);
  }
  at('MOTHWING', name === 'siege' ? [4, 2, 4] : [3, 2, -3]);
  if (name === 'cover') {
    const swarm = nodes.find(node => node.kind === 'MOTHWING');
    if (swarm) { swarm.position.set(6, 3, -10); swarm.mesh.scale.setScalar(0.68); }
  }
  if (name === 'cover') {
    lights.push(placeLantern(scene, new THREE.Vector3(4.5, 0, -3.5)));
    const greatLamp = buildStructure(scene, 'great-lamp', new THREE.Vector3(-4.8, 0, -4));
    greatLamp.group.scale.setScalar(1.45);
    lights.push(greatLamp);
    addWall(scene, -1, -3);
    addHearthEmbers(scene);
    card('gather-pop', '+2 GLOWCAP', 'FORAGED · BURN OR EAT');
    card('cover-note', 'GREAT LAMP · BUILT', 'Safe light holds the camp.');
  } else if (name === 'build') {
    at('WOOD', [-2, 0, 1], true);
    const wood = nodes.find(node => node.kind === 'WOOD');
    if (wood) {
      wood.hitsTaken = 2;
      addStrikePose(scene, wren, wood);
    }
    addChopChips(scene, new THREE.Vector3(-1.7, 0, 1));
    card('gather-pop', '+3 WOOD', 'CHOP · PICKUP INTO SATCHEL');
    card('build-card', 'GREAT LAMP · VALID GHOST', 'GREEN PLACEMENT · 8 WOOD + 5 STONE');
    buildMenu.select('great-lamp');
    buildMenu.render(inventory);
    buildPreview.show(new THREE.Vector3(-3, 0, 0.5), true, 0, 'great-lamp');
    choiceCard.show(true);
  } else if (name === 'siege') {
    stats.health = 28;
    const wight = nodes.find(node => node.kind === 'SPOREWIGHT');
    if (wight) addStrikePose(scene, wren, wight);
    addWall(scene, 3, -2);
    addWall(scene, -3, -3);
    const greatLamp = buildStructure(scene, 'great-lamp', new THREE.Vector3(5, 0, -7));
    greatLamp.group.scale.setScalar(1.45);
    lights.push(greatLamp);
    lights.push(placeLantern(scene, new THREE.Vector3(-1, 0, 3)));
    lights.push(placeLantern(scene, new THREE.Vector3(3, 0, 1)));
    const bomb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 1),
      new THREE.MeshStandardMaterial({ color: '#fff2b0', emissive: '#ffb636', emissiveIntensity: 3 }));
    bomb.position.set(wren.position.x + 1.5, 1.9, wren.position.z - 0.2);
    scene.add(bomb);
    if (boss) {
      const burst = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 7),
        new THREE.MeshBasicMaterial({ color: '#fff0bd', transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
      burst.position.copy(boss.position);
      burst.position.y += 4;
      scene.add(burst);
    }
    card('rain-note', 'SPORE STORM', '+2 CHITIN · WALL BREACHED!');
    card('hit-pop', '-48 CRIT', 'LIGHT BOMB · SPOREMOTHER CORE');
  } else {
    addHearthEmbers(scene);
    const lamp = buildStructure(scene, 'great-lamp', new THREE.Vector3(-5, 0, -3));
    lamp.group.scale.setScalar(1.55);
    lamp.dome.visible = false;
    for (const rib of lamp.domeRibs) rib.visible = false;
    lights.push(lamp);
    card('ledger-card', 'NIGHT LEDGER · VICTORY', '<strong>5 NIGHTS SURVIVED</strong><span>LIGHT HELD · 84%</span><span>GLOWCAPS EATEN 2 · BURNED 5</span><span>WALLS BROKEN 1 · CREATURES DRIVEN OFF 8</span><span>FOOD LEFT 3 · SEED SPL-7-N5</span><span class="night-strip">N1 ✓　N2 ✓　N3 ✓　N4 ✓　N5 ★</span>');
  }
  for (const light of lights) {
    if (light.disc) light.disc.visible = name === 'cover' || name === 'siege';
    const scale = light.group?.scale.x ?? 1;
    if (light.kind === 'great-lamp' && scale > 1) {
      light.ring.scale.setScalar(1 / scale);
      if (light.disc) {
        light.disc.scale.setScalar(1 / scale);
        light.disc.material.opacity = name === 'cover' ? 0.06 : 0.24;
      }
    }
  }
  if (name === 'cover') speechBubbles.wren(wren, 'Back to the light — NOW!', 1.9);
  if (name === 'cover') speechBubbles.pell(pell, 'Hold the line, child!', 1.8);
  if (name === 'build') speechBubbles.pell(pell, 'Bring me 3 glowcaps · 1/3', 1.4);
  if (name === 'siege') speechBubbles.pell(pell, 'West wall — I am on it!', 1.5);
  if (name === 'ledger') speechBubbles.pell(pell, 'The Great Lamp burns again.', 1.1);
  applyShotCamera(camera, wren, name);
  if (name === 'build') {
    camera.updateMatrixWorld(true);
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const forward = camera.getWorldDirection(new THREE.Vector3());
    forward.y = 0;
    forward.normalize();
    const previewPosition = wren.position.clone().addScaledVector(right, -2.4).addScaledVector(forward, 3.5);
    previewPosition.y = 0;
    buildPreview.show(previewPosition, true, 0, 'great-lamp');
  }
}
