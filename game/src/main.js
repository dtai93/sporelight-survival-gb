// Boots the world, connects gameplay systems, and advances the fixed-step loop.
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
import { placeLantern, placeHearth, buildStructure, createBuildPreview } from './systems/building.js';
import { createSporeTide } from './world/spore-tide.js';
import { shotSeconds, stageShot } from './shots/shot-scenes.js';
import { createThreatTags } from './ui/threat-tags.js';
import { updateCreatures } from './actors/creature-director.js';
import { createCombatSystem } from './systems/combat.js';
import { createWeather } from './world/weather.js';
import { createBuildMenu } from './ui/build-menu.js';
import { createChoiceCard } from './ui/choice-card.js';
import { createLightTerritory } from './world/light-territory.js';
import { createNightLedger } from './systems/night-ledger.js';
import { createGameState } from './systems/game-state.js';
import { readSeed, dailySeed, openSeed } from './systems/save-seed.js';
import { createScreens } from './ui/screens.js';
import { createLedgerCard } from './ui/ledger-card.js';
import { createTideRadar } from './ui/tide-radar.js';
import { createEffects } from './render/effects.js';
import { createSynth } from './audio/synth.js';
import { createBossBar } from './ui/boss-bar.js';
import { createOldPell, updateOldPell } from './actors/old-pell.js';
import { createSpeechBubbles } from './ui/speech-bubbles.js';
import { createDialogue } from './systems/dialogue.js';
import { createQuestLog } from './systems/quest-log.js';
import { createQuestPanel } from './ui/quest-panel.js';
import { createEventCaptions } from './ui/event-captions.js';

const query = new URLSearchParams(location.search);
const shotName = query.get('shot');
const seedValue = readSeed(location.search);
const random = createRandom(seedValue);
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
const ambient = new THREE.HemisphereLight('#e5f5e2', '#32424c', 2.1);
scene.add(ambient);
const sun = new THREE.DirectionalLight('#fff0c9', 3.2);
sun.position.set(-7, 15, 9);
sun.castShadow = true;
scene.add(sun);
const cycle = createDayNightCycle(scene, sun, shotSeconds(shotName), ambient);
const sporeTide = createSporeTide(scene);
const weather = createWeather(scene, random);

createTerrain(scene);
const nodes = createProps(scene, random);
const sporemother = nodes.find(node => node.kind === 'SPOREMOTHER');
const pell = createOldPell(scene);

const wren = createPlayer(scene);
const cameraRig = createCameraRig(camera);
const effects = createEffects(scene, camera);
const combat = createCombatSystem(scene, camera, position => effects.hit(position));
const audio = createSynth();
const input = createInput(canvas);
const hud = createHud();
const bossBar = createBossBar();
const speechBubbles = createSpeechBubbles();
const dialogue = createDialogue(speechBubbles, wren, pell);
const questLog = createQuestLog();
const questPanel = createQuestPanel(questLog);
const captions = createEventCaptions();
const buildMenu = createBuildMenu();
const buildPreview = createBuildPreview(scene);
const threatTags = createThreatTags(nodes);
const tideRadar = createTideRadar(nodes);
const inventory = createInventory();
const stats = createSurvivalStats();
const ledger = createNightLedger(seedValue);
const gameState = createGameState(ledger);
const gathering = createGatheringSystem(scene);
const lights = [
  placeHearth(scene, new THREE.Vector3(-3, 0, 0)),
  placeLantern(scene, new THREE.Vector3(2.5, 0, 1.2)),
  pell.light,
];
const walls = [];
const territory = createLightTerritory(lights);
let screens;
const ledgerCard = createLedgerCard(() => {
  gameState.continueLedger();
  screens.hide();
});
screens = createScreens({
  onStart: () => { gameState.start(); screens.hide(); },
  onDailySeed: () => openSeed(dailySeed()),
  onRetry: () => openSeed(seedValue),
  onResume: () => { gameState.togglePause(); screens.hide(); },
});
if (!shotName) screens.showTitle(seedValue);
else document.body.classList.add('shot-frozen');
const choiceCard = createChoiceCard(choice => {
  audio.play(choice === 'eat' ? 'eat' : 'light');
  if (!inventory.spend({ GLOWCAP: 1 })) { hud.toast('GLOWCAP NO LONGER IN SATCHEL'); return; }
  if (choice === 'eat') {
    stats.eat(30, 8);
    stats.glowcapsEaten++;
    hud.toast('GLOWCAP EATEN · +30 HUNGER · +8 HEALTH');
    return;
  }
  const lantern = lights.filter(light => light.kind === 'lantern' || light.kind === 'hearth')
    .sort((a, b) => a.position.distanceTo(wren.position) - b.position.distanceTo(wren.position))[0];
  if (!lantern) { inventory.add('GLOWCAP', 1); hud.toast('BUILD A LIGHT BEFORE BURNING THIS'); return; }
  lantern.fuelSeconds = (lantern.fuelSeconds ?? 0) + 90;
  lantern.radius += 2;
  stats.glowcapsBurned++;
  hud.toast('GLOWCAP BURNED · +90s LIGHT · +2 RADIUS');
});
let timeState = { phase: 'DAY', day: 1, hour: 6, minute: 0 };
let raining = false;
let previousPhase = timeState.phase;
if (shotName) {
  stageShot(shotName, { scene, camera, wren, inventory, stats, nodes, lights, pell, speechBubbles, buildMenu, buildPreview, choiceCard, questLog });
  questPanel.render();
  const shotCaptions = {
    cover: ['SPORE TIDE RISING!', 'The Sporemother wakes tonight'],
    build: ['GATHER BY DAY', 'Every lamp begins with a forager'],
    siege: ['THE SPOREMOTHER RISES!', 'Hold the light. Protect the camp.'],
    ledger: ['5 NIGHTS SURVIVED!', 'The Great Lamp burns again'],
  };
  if (shotCaptions[shotName]) captions.show(...shotCaptions[shotName], Infinity);
  timeState = cycle.update(0);
  sporeTide.update(timeState, lights, sporemother?.surgeTime ?? 0);
  raining = weather.update(timeState, 0, shotName === 'siege' ? 'SPORE_STORM' : null);
}
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
let elapsed = 0;
let accumulator = 0;
let previous = performance.now();

function update() {
  if (input.consumeKey('KeyP') && (gameState.mode === 'playing' || gameState.mode === 'paused')) {
    gameState.togglePause();
    if (gameState.mode === 'paused') screens.showPause();
    else screens.hide();
    return;
  }
  if (input.consumeKey('KeyM')) {
    hud.toast(audio.toggleMuted() ? 'AUDIO MUTED' : 'AUDIO RESTORED');
  }
  if (!gameState.playing) return;
  if (combat.consumeHitStop()) {
    combat.update(STEP);
    return;
  }
  combat.update(STEP);
  elapsed += STEP;
  timeState = cycle.update(STEP);
  if (timeState.phase === 'DAWN' && previousPhase !== 'DAWN') audio.play('dawn');
  const enteringDusk = timeState.phase === 'DUSK' && previousPhase !== 'DUSK';
  if (enteringDusk) {
    dialogue.trigger('dusk');
    captions.show('SPORE TIDE RISING!', 'Get back to the light!');
  }
  if (enteringDusk && (timeState.day === 3 || timeState.day === 5)) {
    dialogue.trigger('boss');
    captions.show('THE SPOREMOTHER RISES!', 'Protect the lantern line!');
  }
  previousPhase = timeState.phase;
  const tideStrength = timeState.phase === 'DUSK'
    ? (timeState.seconds - 210) / 45
    : timeState.phase === 'NIGHT' ? 1
      : timeState.phase === 'DAWN' ? 1 - (timeState.seconds - 330) / 30 : 0;
  audio.setTide(timeState.phase === 'DUSK' || timeState.phase === 'NIGHT' || timeState.phase === 'DAWN', tideStrength);
  sporeTide.update(timeState, lights, sporemother?.surgeTime ?? 0);
  raining = weather.update(timeState, STEP);
  territory.update(STEP, timeState.phase, raining);
  const wheelSteps = input.consumeWheel();
  if (wheelSteps) inventory.cycle(wheelSteps);
  for (let slot = 0; slot < 8; slot++) {
    if (input.consumeKey(`Digit${slot + 1}`)) inventory.select(slot);
  }
  const sprinting = movePlayer(wren, input, camera, STEP);
  cameraRig.update(wren, STEP, timeState.phase);
  updateCreatures(nodes, wren, lights, stats, timeState, STEP, walls, () => {
    ledger.recordWallBroken();
    captions.show('WALL BREACHED!', 'The Thornback broke through!');
  });
  updateOldPell(pell, timeState, STEP, walls);
  gathering.update(STEP, nodes);
  if (input.consumeKey('KeyB')) buildMenu.toggle();
  if (input.consumeKey('KeyJ')) questPanel.toggle();
  if (input.consumeKey('KeyR') && buildMenu.isOpen()) buildMenu.rotate();
  if (input.consumeKey('Escape')) buildMenu.close();
  if (choiceCard.isOpen()) {
    if (input.consumeKey('KeyQ')) choiceCard.choose('eat');
    else if (input.consumeKey('KeyE')) choiceCard.choose('burn');
  }
  const placementPoint = new THREE.Vector3();
  pointerNdc.set(input.pointer.x / innerWidth * 2 - 1, -(input.pointer.y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  const hasPlacementPoint = raycaster.ray.intersectPlane(ground, placementPoint);
  const recipe = buildMenu.recipe();
  const affordable = Object.entries(recipe.cost).every(([item, amount]) => inventory.counts[item] >= amount);
  const clear = nodes.filter(node => !node.threat && node.mesh.visible)
    .every(node => node.position.distanceTo(placementPoint) > 1.35);
  const awayFromBuilds = lights.every(light => light.position.distanceTo(placementPoint) > 1.65);
  const placeable = hasPlacementPoint && affordable && clear && awayFromBuilds
    && placementPoint.distanceTo(wren.position) < 8;
  if (buildMenu.isOpen() && hasPlacementPoint) {
    buildPreview.show(placementPoint, placeable, buildMenu.angle(), recipe.id);
  } else buildPreview.hide();
  if (input.consumePress()) {
    if (buildMenu.isOpen()) {
      if (placeable && inventory.spend(recipe.cost)) {
        audio.play('build');
        const structure = buildStructure(scene, recipe.id, placementPoint, buildMenu.angle());
        lights.push(structure);
        if (recipe.id === 'thorn-wall') {
          structure.health = 3;
          walls.push(structure);
        }
        if (recipe.id === 'lantern') inventory.add('LANTERN', 1);
        const questId = recipe.id === 'lantern' ? 'lantern' : recipe.id === 'thorn-wall' ? 'wall' : null;
        if (questId && questLog.record(questId)) dialogue.trigger('quest');
        hud.toast(`${recipe.name.toUpperCase()} BUILT`);
        buildMenu.render(inventory);
      } else hud.toast('INVALID SITE OR MISSING MATERIALS');
    } else {
      const combatMessage = combat.strike(nodes, wren, inventory);
      if (combatMessage) audio.play('hit');
      if (combatMessage) cameraRig.shake(0.35);
      if (combatMessage?.includes('DRIVEN OFF')) ledger.recordCreatureDrivenOff();
      const message = combatMessage || gathering.gather(nodes, wren.position, inventory);
      if (message) {
        const pickup = message.match(/^\+(\d+) ([A-Z]+)/);
        if (pickup) {
          effects.pickup(wren.position, pickup[2], Number(pickup[1]), inventory.selected);
          audio.play('pickup');
        } else if (message.startsWith('CHOP')) audio.play('chop');
        else if (message.startsWith('MINE')) audio.play('mine');
        else if (message.startsWith('GATHER')) audio.play('flutter');
        hud.toast(message);
        if (message.includes('GLOWCAP')) {
          if (questLog.record('glowcap', Number(pickup?.[1] ?? 1))) dialogue.trigger('quest');
          dialogue.trigger('glowcap');
          choiceCard.show();
        }
      }
    }
  }
  if (!choiceCard.isOpen() && input.consumeKey('KeyE')) {
    if (inventory.counts.STEW > 0) {
      audio.play('eat');
      inventory.spend({ STEW: 1 }); stats.eat(40, 12); hud.toast('STEW · +40 HUNGER · +12 HEALTH');
    } else if (inventory.counts.BERRIES > 0) {
      audio.play('eat');
      inventory.spend({ BERRIES: 1 }); stats.eat(24); hud.toast('+24 HUNGER');
    } else hud.toast('NO FOOD IN SATCHEL');
  }
  if (input.consumeKey('KeyC')) {
    const hearth = lights.find(light => light.kind === 'hearth' && light.position.distanceTo(wren.position) < 3);
    if (hearth && inventory.spend({ BERRIES: 2 })) {
      inventory.add('STEW', 1); hud.toast('HEARTH COOKED · +1 STEW');
    } else hud.toast(hearth ? 'COOKING COST · 2 BERRIES' : 'STAND BESIDE A HEARTH TO COOK');
  }
  buildMenu.render(inventory);
  effects.update(STEP);
  const safe = timeState.phase === 'DAY' || timeState.phase === 'DAWN' || territory.isLit(wren.position);
  stats.update(STEP, safe, sprinting, territory.nearestSeconds(wren.position));
  if (stats.health <= 30) dialogue.trigger('lowHealth');
  speechBubbles.update(STEP);
  captions.update(STEP);
  const transition = gameState.update(STEP, timeState, safe, stats, inventory);
  if (sporemother?.health <= 0 && questLog.record('sporemother')) dialogue.trigger('quest');
  questPanel.render();
  if (transition?.type === 'failed') {
    screens.showFailure(transition.night, transition.time);
  } else if (transition?.type === 'ledger') {
    ledgerCard.show(transition.report);
  } else if (transition?.type === 'victory') {
    ledgerCard.show(transition.report);
    screens.showVictory(transition.report.seed);
  }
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
  tideRadar.update(camera, wren, timeState);
  bossBar.render(sporemother);
  speechBubbles.render(camera);
  combat.render();
  const threat = nodes.find(node => node.threat);
  hud.render({
    health: stats.health,
    hunger: stats.hunger,
    day: timeState.day,
    phase: timeState.phase,
    hour: timeState.hour,
    minute: timeState.minute,
    seconds: timeState.seconds,
    safe: timeState.phase === 'DAY' || timeState.phase === 'DAWN' || territory.isLit(wren.position),
    lightSeconds: stats.lightSeconds,
    raining,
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
