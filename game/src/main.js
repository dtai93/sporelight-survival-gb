import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#a5bdad');
scene.fog = new THREE.Fog('#a5bdad', 23, 58);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
camera.position.set(13, 16, 20);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#world'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
scene.add(new THREE.HemisphereLight('#e5f5e2', '#32424c', 2.1));
const sun = new THREE.DirectionalLight('#fff0c9', 3.2);
sun.position.set(-7, 15, 9);
sun.castShadow = true;
scene.add(sun);

function block(geometry, color, x, y, z, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  mesh.position.set(x, y, z);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

block(new THREE.PlaneGeometry(90, 90), '#4d7665', 0, -0.15, 0, [1, 1, 1]).rotation.x = -Math.PI / 2;
const trunk = new THREE.CylinderGeometry(0.35, 0.55, 3.2, 7);
const cap = new THREE.IcosahedronGeometry(1.7, 1);
for (const [x, z, s] of [[-6, -5, 1.1], [6, -7, 1.25], [-8, 5, 1], [7, 6, 1.15], [1, -10, 0.9]]) {
  block(trunk, '#b96d4d', x, 1.5 * s, z, [s, s, s]);
  block(cap, '#f2d9a2', x, 3.3 * s, z, [1.25 * s, 0.68 * s, 1.18 * s]);
}
block(new THREE.DodecahedronGeometry(0.8), '#728278', -3, 0.5, 4, [1.5, 0.8, 1]);
block(new THREE.SphereGeometry(0.55, 7, 5), '#f3a342', 1, 0.6, 2, [0.8, 1.2, 0.8]);
block(new THREE.SphereGeometry(0.6, 7, 5), '#df9b48', 1, 1.6, 2, [0.9, 1.1, 0.9]);
block(new THREE.ConeGeometry(0.7, 1.5, 6), '#6b4540', 1, 2.85, 2, [0.8, 1, 0.8]);
block(new THREE.SphereGeometry(0.09, 6, 4), '#27323a', 0.75, 1.8, 1.48);
block(new THREE.SphereGeometry(0.09, 6, 4), '#27323a', 1.22, 1.8, 1.48);

function frame() {
  requestAnimationFrame(frame);
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
frame();
