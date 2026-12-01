// Animates the advancing fog front and lets light carve safe ground.
import * as THREE from 'three';

function makeMistTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const haze = context.createLinearGradient(0, 0, 512, 0);
  haze.addColorStop(0, 'rgba(102,48,156,0)');
  haze.addColorStop(0.12, 'rgba(159,79,202,0.64)');
  haze.addColorStop(0.5, 'rgba(188,108,231,0.84)');
  haze.addColorStop(0.88, 'rgba(139,65,191,0.6)');
  haze.addColorStop(1, 'rgba(84,39,144,0)');
  context.fillStyle = haze;
  context.fillRect(0, 0, 512, 256);
  const crown = context.createLinearGradient(0, 0, 0, 256);
  crown.addColorStop(0, 'rgba(118,58,170,0)');
  crown.addColorStop(0.18, 'rgba(185,110,229,0.8)');
  crown.addColorStop(0.7, 'rgba(157,82,213,0.48)');
  crown.addColorStop(1, 'rgba(116,51,172,0.18)');
  context.globalCompositeOperation = 'source-atop';
  context.fillStyle = crown;
  context.fillRect(0, 0, 512, 256);
  context.globalCompositeOperation = 'source-over';
  for (let index = 0; index < 24; index++) {
    const x = (index * 83) % 512;
    context.strokeStyle = `rgba(245,207,255,${0.18 + (index % 4) * 0.035})`;
    context.lineWidth = 3 + index % 4;
    context.beginPath();
    context.moveTo(x, 256);
    context.bezierCurveTo(x + 24, 180, x - 30, 94, x + Math.sin(index) * 38, 0);
    context.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

export function createSporeTide(scene) {
  const group = new THREE.Group();
  const texture = makeMistTexture();
  const curtains = [];
  for (let layer = 0; layer < 5; layer++) {
    const curtain = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 19 + layer * 0.6),
      new THREE.MeshBasicMaterial({
        map: texture,
        color: layer % 2 ? '#c08be3' : '#8b54c2',
        transparent: true,
        opacity: 0.27 - layer * 0.018,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    curtain.rotation.y = Math.PI / 2;
    curtain.position.set((layer - 2) * 0.42, 10 + layer * 0.18, (layer - 2) * 0.9);
    group.add(curtain);
    curtains.push(curtain);
  }
  const edgeMaterial = new THREE.MeshBasicMaterial({
    color: '#e9b5ff', transparent: true, opacity: 0.56, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const edges = [];
  for (let layer = 0; layer < 5; layer++) {
    for (let seam = 0; seam < 7; seam++) {
      const height = 5 + (seam * 3 % 5);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.06, height, 0.09), edgeMaterial);
      edge.position.set((layer - 2) * 0.43, 4 + seam % 3 * 3, -24 + seam * 8 + (layer % 2) * 2);
      edge.userData.seed = layer * 7 + seam;
      group.add(edge);
      edges.push(edge);
    }
  }
  const glints = [];
  for (let index = 0; index < 8; index++) {
    const points = [
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.5, 0.7),
      new THREE.Vector3(0, 4, -0.15), new THREE.Vector3(0, 7.5, 0.9),
      new THREE.Vector3(0, 10, 0.25), new THREE.Vector3(0, 13, 1),
    ];
    const glintMaterial = new THREE.LineBasicMaterial({
      color: '#f5dcff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
    });
    const glint = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), glintMaterial);
    glint.userData.seed = index;
    group.add(glint);
    glints.push(glint);
  }
  const motes = [];
  for (let index = 0; index < 112; index++) {
    const mote = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.07 + (index % 4) * 0.035, 0),
      new THREE.MeshBasicMaterial({
        color: index % 3 ? '#df9bff' : '#9060dd',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    mote.userData.seed = index;
    group.add(mote);
    motes.push(mote);
  }
  const patches = [];
  let pushTime = 0;
  let frontX = 15;
  for (let index = 0; index < 12; index++) {
    const patch = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 6.5),
      new THREE.MeshBasicMaterial({
        map: texture,
        color: index % 2 ? '#9655c5' : '#b56de0',
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(13 - (index % 4) * 5, 0.045, (Math.floor(index / 4) - 1) * 8);
    group.add(patch);
    patches.push(patch);
  }
  scene.add(group);

  return {
    update(time, lights = [], surgeTime = 0, dt = 0, weatherEvent = 'CLEAR') {
      pushTime = Math.max(0, pushTime - dt);
      const active = time.phase === 'DUSK' || time.phase === 'NIGHT' || time.phase === 'DAWN';
      group.visible = active;
      if (!active) return;
      const duskProgress = time.phase === 'DUSK'
        ? THREE.MathUtils.clamp((time.seconds - 210) / 45, 0, 1)
        : 1;
      const dawnProgress = time.phase === 'DAWN'
        ? THREE.MathUtils.clamp(((time.seconds ?? 330) - 330) / 30, 0, 1)
        : 0;
      const fade = 1 - dawnProgress;
      const surgePush = surgeTime > 0 ? (1.5 - surgeTime) * 4 : 0;
      const stormPush = weatherEvent === 'SPORE_STORM' ? 5 : 0;
      frontX = (15 - duskProgress * 24 + dawnProgress * 24)
        - surgePush - stormPush + Math.min(8, pushTime * 2.7);
      group.position.x = 0;
      for (let layer = 0; layer < curtains.length; layer++) {
        curtains[layer].position.x = frontX + (layer - 2) * 0.5;
        curtains[layer].position.z = Math.sin(time.seconds * 0.7 + layer) * 1.1;
        curtains[layer].material.opacity = (0.27 - layer * 0.018) * fade;
      }
      for (const edge of edges) {
        edge.position.x = frontX + Math.sin(time.seconds * 1.8 + edge.userData.seed) * 0.24;
        edge.material.opacity = fade * (0.3 + (Math.sin(time.seconds * 3 + edge.userData.seed) + 1) * 0.2);
      }
      for (const glint of glints) {
        const seed = glint.userData.seed;
        glint.position.set(frontX + Math.sin(time.seconds + seed) * 0.7, 0, -21 + seed * 6);
        glint.material.opacity = fade * (Math.sin(time.seconds * 4.5 + seed * 7) > 0.93 ? 0.95 : 0);
      }
      for (const mote of motes) {
        const index = mote.userData.seed;
        const drift = time.seconds * (0.32 + (index % 3) * 0.08);
        mote.position.set(
          frontX + Math.sin(drift + index) * 3.3,
          0.5 + (index % 17) * 1.12 + Math.sin(drift * 1.8) * 0.32,
          (index % 20 - 9.5) * 2.25 + Math.cos(drift + index) * 1.2,
        );
        mote.visible = fade > 0;
      }
      for (const patch of patches) {
        const worldX = patch.position.x + group.position.x;
        const reached = (time.phase === 'NIGHT' || time.phase === 'DAWN' || worldX >= frontX - 1) && fade > 0;
        const sheltered = lights.some(light =>
          light.radius > 0 && light.fuelSeconds > 0
          && light.position.distanceTo(patch.position) < light.radius * 0.82,
        );
        patch.visible = reached && !sheltered;
        patch.material.opacity = fade * (0.22 + (Math.sin(time.seconds * 1.7 + patch.position.z) + 1) * 0.07);
      }
    },
    get frontX() { return frontX; },
    push(seconds = 3) { pushTime = Math.max(pushTime, seconds); },
  };
}
