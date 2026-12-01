// Builds Old Pell and maintains his lantern-lit repair watch.
import * as THREE from 'three';

function part(parent, geometry, color, position, scale = [1, 1, 1], emissive = '#000000') {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color, emissive, emissiveIntensity: emissive === '#000000' ? 0 : 1.5, flatShading: true,
  }));
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

export function createOldPell(scene, position = [-4, 0, -1]) {
  const mesh = new THREE.Group();
  const robe = part(mesh, new THREE.CylinderGeometry(0.38, 0.82, 1.9, 7), '#486b52', [0, 1.05, 0]);
  robe.rotation.z = -0.12;
  part(mesh, new THREE.SphereGeometry(0.58, 7, 5), '#52745a', [-0.08, 2.05, 0], [1.1, 0.9, 0.95]);
  part(mesh, new THREE.IcosahedronGeometry(0.54, 1), '#344e45', [-0.08, 2.48, 0.02], [1.15, 0.88, 1.1]);
  part(mesh, new THREE.ConeGeometry(0.3, 0.72, 6), '#6f8e5d', [-0.08, 1.72, -0.35]);
  for (const side of [-1, 1]) {
    part(mesh, new THREE.SphereGeometry(0.095, 6, 4), '#a4ff79',
      [side * 0.17, 2.13, -0.49], [1, 1, 0.55], '#70ed55');
  }
  const staff = part(mesh, new THREE.CylinderGeometry(0.07, 0.11, 3.7, 5), '#76513d', [0.95, 1.8, 0.02]);
  staff.rotation.z = -0.1;
  part(mesh, new THREE.SphereGeometry(0.32, 7, 5), '#c3ff8b', [0.76, 3.73, 0], [0.8, 1.15, 0.8], '#7aff54');
  const lampLight = new THREE.PointLight('#9dff72', 7, 8, 2);
  lampLight.position.set(0.76, 3.73, 0);
  mesh.add(lampLight);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.055, 5, 40),
    new THREE.MeshBasicMaterial({ color: '#b7f18a', transparent: true, opacity: 0.5 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.055;
  mesh.add(ring);
  mesh.position.set(...position);
  mesh.rotation.y = Math.PI;
  scene.add(mesh);
  const light = {
    kind: 'pell-lantern', position: mesh.position, radius: 2.2, baseRadius: 2.2,
    fuelSeconds: 9999, baseIntensity: 7, baseOpacity: 0.5, ring, pointLight: lampLight,
  };
  return { kind: 'OLD PELL', mesh, position: mesh.position, ring, light, staff, idle: 0, repairTime: 5 };
}

export function updateOldPell(pell, time, dt, walls) {
  pell.idle += dt;
  pell.mesh.position.y = Math.sin(pell.idle * 1.4) * 0.04;
  pell.staff.rotation.z = -0.1 + Math.sin(pell.idle * 0.8) * 0.025;
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  pell.light.radius = night ? 2.2 : 0;
  pell.ring.visible = night;
  pell.repairTime -= dt;
  if (!night || pell.repairTime > 0) return;
  pell.repairTime = 7;
  const wall = walls.find(item => item.health < 3 && pell.position.distanceTo(item.position) < 7);
  if (wall) {
    wall.health = Math.min(3, wall.health + 1);
    wall.group.visible = true;
    pell.staff.rotation.x = -0.25;
  }
}
