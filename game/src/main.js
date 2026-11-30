import * as THREE from 'three';
import { STEP } from './core/config.js';
import { createRandom } from './core/random.js';
import { createInput } from './core/input.js';
import { createTerrain } from './world/terrain.js';
import { createProps } from './world/props.js';
import { createPlayer, movePlayer } from './actors/player.js';
import { createCameraRig } from './render/camera-rig.js';
import { createDayNightCycle } from './world/day-night-cycle.js';
import { createHud } from './ui/hud.js';
import { createInventory } from './systems/inventory.js';
import { createSurvivalStats } from './systems/survival-stats.js';
import { createGatheringSystem } from './systems/gathering.js';
import { placeLantern, placeHearth } from './systems/building.js';
import { createSporeTide } from './world/spore-tide.js';
import { shotSeconds, stageShot } from './shots/shot-scenes.js';
import { createThreatTags } from './ui/threat-tags.js';
import { updateCreatures } from './actors/creature-director.js';
import { strikeNearestThreat } from './systems/combat.js';
import { createWeather } from './world/weather.js';

const query = new URLSearchParams(location.search);
const shotName = query.get('shot');
const seedValue = Number.parseInt(query.get('seed') ?? '7', 10);
const random = createRandom(Number.isFinite(seedValue) ? seedValue : 7);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a5bdad');
scene.fog = new THREE.Fog('#a5bdad', 23, 58);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 120);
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
const cycle = createDayNightCycle(scene, sun, shotSeconds(shotName));
const sporeTide = createSporeTide(scene);
const weather = createWeather(scene, random);

createTerrain(scene);
const nodes = createProps(scene, random);

const wren = createPlayer(scene);
const cameraRig = createCameraRig(camera);
const input = createInput(canvas);
const hud = createHud();
const threatTags = createThreatTags(nodes);
const inventory = createInventory();
const stats = createSurvivalStats();
const gathering = createGatheringSystem(scene);
const lights = [
  placeHearth(scene, new THREE.Vector3(-3, 0, 0)),
  placeLantern(scene, new THREE.Vector3(2.5, 0, 1.2)),
];
let timeState = { phase: 'DAY', day: 1, hour: 6, minute: 0 };
if (shotName) {
  stageShot(shotName, { scene, wren, inventory, stats, nodes, lights });
  timeState = cycle.update(0);
  sporeTide.update(timeState);
  weather.update(timeState, 0);
  cameraRig.update(wren, 1);
}
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let elapsed = 0;
let accumulator = 0;
let previous = performance.now();

function update() {
  elapsed += STEP;
  timeState = cycle.update(STEP);
  sporeTide.update(timeState);
  weather.update(timeState, STEP);
  const wheelSteps = input.consumeWheel();
  if (wheelSteps) inventory.cycle(wheelSteps);
  for (let slot = 0; slot < 8; slot++) {
    if (input.consumeKey(`Digit${slot + 1}`)) inventory.select(slot);
  }
  const sprinting = movePlayer(wren, input, camera, STEP);
  cameraRig.update(wren, STEP);
  updateCreatures(nodes, wren, lights, stats, timeState, STEP);
  gathering.update(STEP, nodes);
  if (sprinting) stats.hunger = Math.max(0, stats.hunger - STEP * 0.08);
  if (input.consumePress()) {
    const message = strikeNearestThreat(nodes, wren.position, inventory) || gathering.gather(nodes, wren.position, inventory);
    if (message) hud.toast(message);
  }
  if (input.consumeKey('KeyE')) {
    if (inventory.counts.BERRIES > 0) { inventory.spend({ BERRIES: 1 }); stats.eat(24); hud.toast('+24 HUNGER'); }
    else hud.toast('NO FOOD IN SATCHEL');
  }
  if (input.consumeKey('KeyB')) {
    if (inventory.spend({ WOOD: 3, GLOWCAP: 1 })) {
      lights.push(placeLantern(scene, wren.position.clone().add(new THREE.Vector3(1.8, 0, 0))));
      inventory.add('LANTERN', 1);
      hud.toast('LANTERN POST BUILT · LIGHT HOLDS THE TIDE');
    } else hud.toast('LANTERN COST · 3 WOOD + 1 GLOWCAP');
  }
  const night = timeState.phase === 'NIGHT' || timeState.phase === 'DUSK';
  const safe = !night || lights.some(light => light.position.distanceTo(wren.position) < light.radius);
  stats.update(STEP, safe);
}

function frame(now) {
  requestAnimationFrame(frame);
  accumulator += Math.min((now - previous) / 1000, 0.25);
  previous = now;
  if (!shotName) {
    while (accumulator >= STEP) { update(); accumulator -= STEP; }
    pointerNdc.set(input.pointer.x / innerWidth * 2 - 1, -(input.pointer.y / innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const aim = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(ground, aim)) wren.rotation.y = Math.atan2(aim.x - wren.position.x, aim.z - wren.position.z);
  }
  renderer.render(scene, camera);
  threatTags.update(camera);
  const threat = nodes.find(node => node.threat);
  hud.render({
    health: stats.health,
    hunger: stats.hunger,
    day: timeState.day,
    phase: timeState.phase,
    hour: timeState.hour,
    minute: timeState.minute,
    safe: timeState.phase === 'DAY' || lights.some(light => light.position.distanceTo(wren.position) < light.radius),
    threat: `THORNBACK · ${wren.position.distanceTo(threat.position).toFixed(0)} m`,
    objective: inventory.counts.LANTERN > 0 ? 'Hold the lantern · keep hunger above zero' : 'Gather wood + glowcap · press B to build',
    inventory: inventory.counts,
    selectedSlot: inventory.selected,
  });
  if (shotName) window.__shotReady = true;
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
requestAnimationFrame(frame);
