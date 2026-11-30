import * as THREE from 'three';

export function placeLantern(scene, position) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#76513d', flatShading: true });
  const glow = new THREE.MeshStandardMaterial({ color: '#ffcb68', emissive: '#ff9c3d', emissiveIntensity: 2.2, flatShading: true });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 2.3, 6), wood);
  post.position.y = 1.15;
  post.castShadow = true;
  group.add(post);
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), glow);
  lantern.position.y = 2.25;
  group.add(lantern);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.055, 5, 48), new THREE.MeshBasicMaterial({ color: '#ffc86b', transparent: true, opacity: 0.75 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);
  const light = new THREE.PointLight('#ffbb65', 30, 12, 1.7);
  light.position.y = 2.1;
  group.add(light);
  group.position.copy(position);
  scene.add(group);
  return { position: group.position, radius: 6, group };
}

export function placeHearth(scene, position) {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 0.4, 8), new THREE.MeshStandardMaterial({ color: '#5d5148', flatShading: true }));
  base.position.copy(position);
  base.position.y = 0.2;
  base.castShadow = true;
  scene.add(base);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.4, 6), new THREE.MeshStandardMaterial({ color: '#ffab53', emissive: '#ff641f', emissiveIntensity: 2.8, flatShading: true }));
  fire.position.copy(position);
  fire.position.y = 1.1;
  scene.add(fire);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.07, 5, 56), new THREE.MeshBasicMaterial({ color: '#ffbd65', transparent: true, opacity: 0.82 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(position.x, 0.04, position.z);
  scene.add(ring);
  const light = new THREE.PointLight('#ff9b50', 48, 18, 1.5);
  light.position.set(position.x, 2.5, position.z);
  scene.add(light);
  return { position, radius: 9 };
}
