import * as THREE from 'three';

export function createWeather(scene, random) {
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + random(), 1),
        new THREE.MeshStandardMaterial({ color: '#dce4d5', transparent: true, opacity: 0.72, flatShading: true }));
      puff.position.set((j - 1) * 1.6, random() * 0.5, (random() - 0.5) * 1.5);
      puff.scale.set(1.4, 0.48, 0.8);
      cloud.add(puff);
    }
    cloud.position.set((random() - 0.5) * 42, 9 + random() * 2, (random() - 0.5) * 36);
    scene.add(cloud);
    clouds.push(cloud);
  }
  const rain = new THREE.Group();
  const drops = [];
  const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -0.65, 0)]);
  const material = new THREE.LineBasicMaterial({ color: '#a8d7eb', transparent: true, opacity: 0.62 });
  for (let i = 0; i < 90; i++) {
    const drop = new THREE.Line(geometry, material);
    drop.position.set((random() - 0.5) * 38, random() * 12, (random() - 0.5) * 36);
    rain.add(drop);
    drops.push(drop);
  }
  scene.add(rain);
  return {
    update(time, dt) {
      const raining = time.phase === 'NIGHT' && time.day % 2 === 0;
      rain.visible = raining;
      for (const cloud of clouds) {
        cloud.position.x += dt * 0.3;
        if (cloud.position.x > 24) cloud.position.x = -24;
      }
      if (raining) for (const drop of drops) {
        drop.position.y -= dt * 13;
        drop.position.x -= dt * 1.3;
        if (drop.position.y < 0) {
          drop.position.y = 11;
          drop.position.x = (random() - 0.5) * 38;
          drop.position.z = (random() - 0.5) * 36;
        }
      }
      return raining;
    },
  };
}
