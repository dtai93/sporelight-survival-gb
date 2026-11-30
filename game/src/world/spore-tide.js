import * as THREE from 'three';

export function createSporeTide(scene) {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  const haze = context.createRadialGradient(128, 64, 8, 128, 64, 130);
  haze.addColorStop(0, 'rgba(190,105,240,0.68)');
  haze.addColorStop(0.55, 'rgba(143,72,211,0.36)');
  haze.addColorStop(1, 'rgba(99,47,158,0)');
  context.fillStyle = haze;
  context.fillRect(0, 0, 256, 128);
  const texture = new THREE.CanvasTexture(canvas);
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 8),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }),
  );
  curtain.rotation.y = Math.PI / 2;
  group.add(curtain);
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 5),
    new THREE.MeshBasicMaterial({ map: texture, color: '#9871ba', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
  );
  veil.rotation.y = Math.PI / 2;
  veil.position.y = 2.2;
  group.add(veil);
  const motes = [];
  for (let i = 0; i < 28; i++) {
    const mote = new THREE.Mesh(new THREE.SphereGeometry(0.11 + (i % 3) * 0.06, 5, 4),
      new THREE.MeshBasicMaterial({ color: i % 2 ? '#df8bff' : '#8554ce', transparent: true, opacity: 0.68 }));
    mote.position.set((i % 7 - 3) * 3.2, 0.5 + (i % 5) * 0.55, (Math.floor(i / 7) - 1.5) * 3.5);
    group.add(mote);
    motes.push(mote);
  }
  scene.add(group);
  return {
    update(time) {
      const active = time.phase === 'DUSK' || time.phase === 'NIGHT';
      group.visible = active;
      const progress = time.phase === 'DUSK' ? (time.seconds - 210) / 45 : time.phase === 'NIGHT' ? 1 : 0;
      group.position.set(14 - Math.max(0, Math.min(1, progress)) * 8, 0, 0);
      for (let i = 0; i < motes.length; i++) motes[i].position.y = 0.5 + (i % 5) * 0.55 + Math.sin(time.seconds * 1.8 + i) * 0.18;
    },
  };
}
