import * as THREE from 'three';

const TIMES = { cover: 2 * 360 + 250, build: 360 + 207, siege: 3 * 360 + 323, ledger: 4 * 360 + 342 };
export function shotSeconds(name) { return TIMES[name] ?? 0; }

function card(className, title, body) {
  const el = document.createElement('section');
  el.className = `shot-card ${className}`;
  el.innerHTML = `<b>${title}</b>${body}`;
  document.body.append(el);
}

function addGhost(scene, position) {
  const material = new THREE.MeshStandardMaterial({ color: '#78f0a3', emissive: '#32bc75', emissiveIntensity: 0.8, transparent: true, opacity: 0.48, flatShading: true });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.2, 6), material);
  post.position.copy(position);
  post.position.y = 1.1;
  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), material);
  lamp.position.copy(position);
  lamp.position.y = 2.25;
  scene.add(post, lamp);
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

export function stageShot(name, { scene, wren, inventory, stats, nodes, lights }) {
  if (!TIMES[name]) return;
  stats.health = name === 'siege' ? 28 : name === 'cover' ? 64 : 82;
  stats.hunger = name === 'cover' ? 41 : 68;
  Object.assign(inventory.counts, { WOOD: 7, STONE: 5, BERRIES: 2, GLOWCAP: 2, RESIN: 1, LANTERN: 2, STEW: 1, CHITIN: 0 });
  wren.position.set(name === 'build' ? -1 : 0, 0, name === 'siege' ? 2 : 1);
  wren.rotation.y = Math.PI;
  const at = (kind, position, visible = true) => {
    const node = nodes.find(item => item.kind === kind);
    if (node) { node.position.set(...position); node.mesh.visible = visible; }
  };
  at('THORNBACK', name === 'cover' ? [5, 0, -1] : [2, 0, -2]);
  at('SPOREWIGHT', name === 'cover' ? [8, 0, -2] : [-2, 0, -2]);
  at('MOTHWING', [3, 2, -3]);
  if (name === 'cover') {
    card('cover-note', 'SPORE TIDE IN 0:18', 'Light is the last safe ground.');
  } else if (name === 'build') {
    at('WOOD', [-2, 0, 1], true);
    addGhost(scene, new THREE.Vector3(3, 0, 1));
    card('choice-card', 'GLOWCAP · CHOOSE', '<span>EAT IT <strong>+30 HUNGER</strong></span><span>BURN IT <strong>+90s LIGHT</strong></span>');
    card('build-card', 'BUILD MENU · B', '<span>Lantern Post <strong>3 wood + 1 glowcap</strong></span><span>Hearth <strong>5 stone + 4 wood</strong></span><span>Thorn Wall <strong>2 wood</strong></span>');
  } else if (name === 'siege') {
    stats.health = 28;
    addWall(scene, 1, -1);
    card('rain-note', 'RAIN: LANTERNS -25%', 'THORNBACK CHARGE - WALL DAMAGED');
  } else {
    card('ledger-card', 'NIGHT LEDGER · VICTORY', '<strong>5 NIGHTS SURVIVED</strong><span>LIGHT HELD · 84%</span><span>GLOWCAPS EATEN 2 · BURNED 5</span><span>WALLS BROKEN 1 · CREATURES DRIVEN OFF 8</span><span>FOOD LEFT 3 · SEED SPL-7-N5</span><span class="night-strip">N1 ✓　N2 ✓　N3 ✓　N4 ✓　N5 ★</span>');
  }
}
