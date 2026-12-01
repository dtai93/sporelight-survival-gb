// Animates cloud shadows, rain, fireflies, dawn rays, and wind.
import * as THREE from 'three';

export function createWeather(scene, random) {
  const clouds = [];
  const shadows = [];
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: '#e5e8d1', transparent: true, opacity: 0.62, flatShading: true,
  });
  const shadowMaterial = new THREE.MeshBasicMaterial({
    color: '#263b46', transparent: true, opacity: 0.13, depthWrite: false,
  });
  for (let i = 0; i < 7; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + random(), 1), cloudMaterial);
      puff.position.set((j - 1) * 1.5, random() * 0.4, (random() - 0.5) * 1.2);
      puff.scale.set(1.5, 0.42, 0.72);
      cloud.add(puff);
    }
    cloud.position.set((random() - 0.5) * 44, 9 + random() * 2, (random() - 0.5) * 36);
    scene.add(cloud);
    clouds.push(cloud);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(2.7 + random(), 12), shadowMaterial);
    shade.rotation.x = -Math.PI / 2;
    shade.position.set(cloud.position.x, 0.025, cloud.position.z);
    shade.scale.set(1.7, 0.75, 1);
    scene.add(shade);
    shadows.push(shade);
  }

  const drops = [];
  const rain = new THREE.Group();
  const rainGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(), new THREE.Vector3(0, -0.8, 0),
  ]);
  const rainMaterial = new THREE.LineBasicMaterial({
    color: '#c4e7f2', transparent: true, opacity: 0.52,
  });
  for (let i = 0; i < 130; i++) {
    const drop = new THREE.Line(rainGeometry, rainMaterial);
    drop.position.set((random() - 0.5) * 42, random() * 13, (random() - 0.5) * 38);
    rain.add(drop);
    drops.push(drop);
  }
  scene.add(rain);

  const splashes = [];
  const splashGeometry = new THREE.TorusGeometry(0.13, 0.025, 3, 10);
  const splashMaterial = new THREE.MeshBasicMaterial({ color: '#b8e4ed', transparent: true, opacity: 0.5 });
  for (let i = 0; i < 30; i++) {
    const splash = new THREE.Mesh(splashGeometry, splashMaterial);
    splash.rotation.x = -Math.PI / 2;
    splash.position.set((random() - 0.5) * 38, 0.035, (random() - 0.5) * 34);
    splash.visible = false;
    scene.add(splash);
    splashes.push({ mesh: splash, age: random() });
  }

  const fireflies = [];
  const flyGeometry = new THREE.SphereGeometry(0.07, 5, 4);
  const flyMaterial = new THREE.MeshBasicMaterial({ color: '#d9ff9e', transparent: true, opacity: 0.85 });
  for (let i = 0; i < 26; i++) {
    const fly = new THREE.Mesh(flyGeometry, flyMaterial);
    fly.position.set((random() - 0.5) * 34, 0.6 + random() * 2.4, (random() - 0.5) * 30);
    scene.add(fly);
    fireflies.push({ mesh: fly, phase: random() * Math.PI * 2, speed: 0.5 + random() });
  }

  const shafts = [];
  const rayCanvas = document.createElement('canvas');
  rayCanvas.width = 64;
  rayCanvas.height = 256;
  const rayContext = rayCanvas.getContext('2d');
  const rayWidth = rayContext.createLinearGradient(0, 0, 64, 0);
  rayWidth.addColorStop(0, 'rgba(255,255,255,0)');
  rayWidth.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  rayWidth.addColorStop(0.5, 'rgba(255,255,255,0.7)');
  rayWidth.addColorStop(0.65, 'rgba(255,255,255,0.45)');
  rayWidth.addColorStop(1, 'rgba(255,255,255,0)');
  rayContext.fillStyle = rayWidth;
  rayContext.fillRect(0, 0, 64, 256);
  rayContext.globalCompositeOperation = 'destination-in';
  const rayLength = rayContext.createLinearGradient(0, 0, 0, 256);
  rayLength.addColorStop(0, 'rgba(255,255,255,0)');
  rayLength.addColorStop(0.25, 'rgba(255,255,255,0.6)');
  rayLength.addColorStop(0.72, 'rgba(255,255,255,0.45)');
  rayLength.addColorStop(1, 'rgba(255,255,255,0)');
  rayContext.fillStyle = rayLength;
  rayContext.fillRect(0, 0, 64, 256);
  const rayTexture = new THREE.CanvasTexture(rayCanvas);
  const shaftMaterial = new THREE.MeshBasicMaterial({
    map: rayTexture, color: '#ffe0aa', transparent: true, opacity: 0.7,
    depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 5; i++) {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 18), shaftMaterial);
    shaft.position.set(-8 + i * 4, 8, -8 - (i % 2) * 4);
    shaft.rotation.y = -0.3;
    scene.add(shaft);
    shafts.push(shaft);
  }

  let splashClock = 0;
  return {
    update(time, dt, event = null) {
      const sporeStorm = event === 'SPORE_STORM';
      const raining = sporeStorm || event === 'RAIN' || (event === null && time.phase === 'NIGHT' && time.day % 2 === 0);
      const dusk = time.phase === 'DUSK';
      const dawn = time.phase === 'DAWN';
      rainMaterial.color.set(sporeStorm ? '#d99af5' : '#c4e7f2');
      rain.visible = raining;
      for (let i = 0; i < clouds.length; i++) {
        const cloud = clouds[i];
        cloud.position.x += dt * 0.32;
        if (cloud.position.x > 25) cloud.position.x = -25;
        shadows[i].position.x = cloud.position.x;
        shadows[i].position.z = cloud.position.z;
      }
      if (raining) {
        for (const drop of drops) {
          drop.position.y -= dt * 15;
          drop.position.x -= dt * 1.4;
          if (drop.position.y < 0) {
            drop.position.set((random() - 0.5) * 42, 12, (random() - 0.5) * 38);
          }
        }
        splashClock += dt;
        if (splashClock > 0.08) {
          splashClock = 0;
          const splash = splashes[Math.floor(random() * splashes.length)];
          splash.age = 0;
          splash.mesh.position.set((random() - 0.5) * 34, 0.04, (random() - 0.5) * 30);
          splash.mesh.visible = true;
        }
      }
      for (const splash of splashes) {
        splash.age += dt * (raining ? 2.8 : 5);
        splash.mesh.visible = raining && splash.age < 1;
        splash.mesh.scale.setScalar(0.4 + splash.age * 1.8);
      }
      for (const fly of fireflies) {
        fly.phase += dt * fly.speed;
        fly.mesh.visible = dusk || time.phase === 'NIGHT';
        fly.mesh.position.y = 1.2 + Math.sin(fly.phase) * 0.55;
        fly.mesh.material.opacity = 0.35 + (Math.sin(fly.phase * 2) + 1) * 0.28;
      }
      for (const shaft of shafts) shaft.visible = dawn;
      return raining;
    },
  };
}
