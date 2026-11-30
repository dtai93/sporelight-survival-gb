import * as THREE from 'three';
import { STEP } from './core/config.js';
import { createRandom } from './core/random.js';
import { createInput } from './core/input.js';
import { createTerrain } from './world/terrain.js';
import { createProps } from './world/props.js';
import { createPlayer, movePlayer } from './actors/player.js';
import { createCameraRig } from './render/camera-rig.js';
import { createDayNightCycle } from './world/day-night-cycle.js';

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
const cycle = createDayNightCycle(scene, sun);

createTerrain(scene);
const nodes = createProps(scene, random);

const wren = createPlayer(scene);
const cameraRig = createCameraRig(camera);
const input = createInput(canvas);
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let elapsed = 0;
let accumulator = 0;
let previous = performance.now();

function update() {
  elapsed += STEP;
  cycle.update(STEP);
  movePlayer(wren, input, camera, STEP);
  cameraRig.update(wren, STEP);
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
  renderer.render(scene, camera);
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
requestAnimationFrame(frame);
