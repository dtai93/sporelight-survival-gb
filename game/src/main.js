import * as THREE from 'three';
import { STEP, PLAYER_SPEED } from './core/config.js';
import { createRandom } from './core/random.js';
import { createInput } from './core/input.js';

const query = new URLSearchParams(location.search);
const seedValue = Number.parseInt(query.get('seed') ?? '7', 10);
const random = createRandom(Number.isFinite(seedValue) ? seedValue : 7);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a5bdad');
scene.fog = new THREE.Fog('#a5bdad', 23, 58);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 120);
camera.position.set(13, 16, 20);
const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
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

function block(parent, geometry, color, x, y, z, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  mesh.position.set(x, y, z);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

block(scene, new THREE.PlaneGeometry(90, 90), '#4d7665', 0, -0.15, 0).rotation.x = -Math.PI / 2;
const trunk = new THREE.CylinderGeometry(0.35, 0.55, 3.2, 7);
const cap = new THREE.IcosahedronGeometry(1.7, 1);
for (const [x, z] of [[-6, -5], [6, -7], [-8, 5], [7, 6], [1, -10], [-10, -3], [10, 0]]) {
  const size = 0.85 + random() * 0.4;
  block(scene, trunk, '#b96d4d', x, 1.5 * size, z, [size, size, size]);
  block(scene, cap, '#f2d9a2', x, 3.3 * size, z, [1.25 * size, 0.68 * size, 1.18 * size]);
}
block(scene, new THREE.DodecahedronGeometry(0.8), '#728278', -3, 0.5, 4, [1.5, 0.8, 1]);

const wren = new THREE.Group();
scene.add(wren);
block(wren, new THREE.SphereGeometry(0.55, 7, 5), '#f3a342', 0, 0.6, 0, [0.8, 1.2, 0.8]);
block(wren, new THREE.SphereGeometry(0.6, 7, 5), '#df9b48', 0, 1.6, 0, [0.9, 1.1, 0.9]);
block(wren, new THREE.ConeGeometry(0.7, 1.5, 6), '#6b4540', 0, 2.85, 0, [0.8, 1, 0.8]);
block(wren, new THREE.SphereGeometry(0.09, 6, 4), '#27323a', -0.22, 1.8, -0.52);
block(wren, new THREE.SphereGeometry(0.09, 6, 4), '#27323a', 0.22, 1.8, -0.52);
const input = createInput(canvas);
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let elapsed = 0;
let accumulator = 0;
let previous = performance.now();

function update() {
  elapsed += STEP;
  const axis = input.axis();
  const direction = new THREE.Vector3(axis.x, 0, axis.z);
  if (direction.lengthSq()) {
    direction.normalize().multiplyScalar(PLAYER_SPEED * (input.keys.has('ShiftLeft') ? 1.45 : 1) * STEP);
    wren.position.add(direction);
    wren.rotation.y = Math.atan2(direction.x, direction.z);
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  accumulator += Math.min((now - previous) / 1000, 0.25);
  previous = now;
  while (accumulator >= STEP) { update(); accumulator -= STEP; }
  pointerNdc.set(input.pointer.x / innerWidth * 2 - 1, -(input.pointer.y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  const aim = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(ground, aim)) wren.rotation.y = Math.atan2(aim.x - wren.position.x, aim.z - wren.position.z);
  camera.position.lerp(new THREE.Vector3(wren.position.x + 13, 16, wren.position.z + 20), 0.035);
  camera.lookAt(wren.position.x, 0, wren.position.z);
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
requestAnimationFrame(frame);
