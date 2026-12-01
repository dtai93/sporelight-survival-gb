// Animates the advancing fog front and lets light carve safe ground.
import * as THREE from 'three';

function makeMistTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const haze = context.createRadialGradient(128, 64, 5, 128, 64, 130);
  haze.addColorStop(0, 'rgba(201,126,244,0.82)');
  haze.addColorStop(0.52, 'rgba(154,82,218,0.48)');
  haze.addColorStop(1, 'rgba(99,47,158,0)');
  context.fillStyle = haze;
  context.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createSporeTide(scene) {
  const group = new THREE.Group();
  const texture = makeMistTexture();
  const curtains = [];
  for (let layer = 0; layer < 4; layer++) {
    const curtain = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 7 + layer * 1.1),
      new THREE.MeshBasicMaterial({
        map: texture,
        color: layer % 2 ? '#c08be3' : '#8b54c2',
        transparent: true,
        opacity: 0.48 - layer * 0.055,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    curtain.rotation.y = Math.PI / 2;
    curtain.position.set((layer - 1.5) * 0.42, 2.2 + layer * 1.15, (layer - 1.5) * 1.4);
    group.add(curtain);
    curtains.push(curtain);
  }
  const motes = [];
  for (let index = 0; index < 56; index++) {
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
    update(time, lights = [], surgeTime = 0, dt = 0) {
      pushTime = Math.max(0, pushTime - dt);
      const active = time.phase === 'DUSK' || time.phase === 'NIGHT';
      group.visible = active;
      if (!active) return;
      const duskProgress = time.phase === 'DUSK'
        ? THREE.MathUtils.clamp((time.seconds - 210) / 45, 0, 1)
        : 1;
      const surgePush = surgeTime > 0 ? (1.5 - surgeTime) * 4 : 0;
      const frontX = 15 - duskProgress * 24 - surgePush + Math.min(8, pushTime * 2.7);
      group.position.x = 0;
      for (let layer = 0; layer < curtains.length; layer++) {
        curtains[layer].position.x = frontX + (layer - 1.5) * 0.5;
        curtains[layer].position.z = Math.sin(time.seconds * 0.7 + layer) * 1.1;
      }
      for (const mote of motes) {
        const index = mote.userData.seed;
        const drift = time.seconds * (0.32 + (index % 3) * 0.08);
        mote.position.set(
          frontX + Math.sin(drift + index) * 3.3,
          0.5 + (index % 9) * 0.47 + Math.sin(drift * 1.8) * 0.24,
          (index % 8 - 3.5) * 4.1 + Math.cos(drift + index) * 1.2,
        );
      }
      for (const patch of patches) {
        const worldX = patch.position.x + group.position.x;
        const reached = worldX >= frontX - 1;
        const sheltered = lights.some(light =>
          light.radius > 0 && light.fuelSeconds > 0
          && light.position.distanceTo(patch.position) < light.radius * 0.82,
        );
        patch.visible = reached && !sheltered;
        patch.material.opacity = 0.22 + (Math.sin(time.seconds * 1.7 + patch.position.z) + 1) * 0.07;
      }
    },
    push(seconds = 3) { pushTime = Math.max(pushTime, seconds); },
  };
}
