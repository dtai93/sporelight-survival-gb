// Creates the world, actors, UI, and initial deterministic shot state.
import * as THREE from 'three';
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createTerrain } from '../world/terrain.js';
import { createProps } from '../world/props.js';
import { createPlayer } from '../actors/player.js';
import { createCameraRig } from '../render/camera-rig.js';
import { createDayNightCycle } from '../world/day-night-cycle.js';
import { createHud } from '../ui/hud.js';
import { createInventory } from '../systems/inventory.js';
import { createSurvivalStats } from '../systems/survival-stats.js';
import { createGatheringSystem } from '../systems/gathering.js';
import { placeLantern, placeHearth, buildStructure, createBuildPreview } from '../systems/building.js';
import { createSporeTide } from '../world/spore-tide.js';
import { shotSeconds, stageShot } from '../shots/shot-scenes.js';
import { createThreatTags } from '../ui/threat-tags.js';
import { createCombatSystem } from '../systems/combat.js';
import { createWeather } from '../world/weather.js';
import { createBuildMenu } from '../ui/build-menu.js';
import { createChoiceCard } from '../ui/choice-card.js';
import { createLightTerritory } from '../world/light-territory.js';
import { createNightLedger } from '../systems/night-ledger.js';
import { createGameState } from '../systems/game-state.js';
import { readSeed, dailySeed, openSeed } from '../systems/save-seed.js';
import { createScreens } from '../ui/screens.js';
import { createLedgerCard } from '../ui/ledger-card.js';
import { createTideRadar } from '../ui/tide-radar.js';
import { createEffects } from '../render/effects.js';
import { createSynth } from '../audio/synth.js';
import { createBossBar } from '../ui/boss-bar.js';
import { createOldPell } from '../actors/old-pell.js';
import { createSpeechBubbles } from '../ui/speech-bubbles.js';
import { createDialogue } from '../systems/dialogue.js';
import { createQuestLog } from '../systems/quest-log.js';
import { createQuestPanel } from '../ui/quest-panel.js';
import { createEventCaptions } from '../ui/event-captions.js';
import { createLightBombs } from '../systems/light-bomb.js';
import { createCraftingTree } from '../ui/crafting-tree.js';
import { createMinimap } from '../ui/minimap.js';
import { createTideForecast } from '../ui/tide-forecast.js';
import { createWeatherEvents } from '../world/weather-events.js';
import { createSettlement } from '../world/settlement.js';

export function bootstrapGame() {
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
  const weatherEvents = createWeatherEvents();
  createTerrain(scene);
  const nodes = createProps(scene, random);
  const settlement = createSettlement(scene);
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
  const craftingTree = createCraftingTree(buildMenu, hud);
  const buildPreview = createBuildPreview(scene);
  const threatTags = createThreatTags(nodes);
  const tideRadar = createTideRadar(nodes);
  const minimap = createMinimap(nodes);
  const tideForecast = createTideForecast();
  const inventory = createInventory();
  const stats = createSurvivalStats();
  const ledger = createNightLedger(seedValue);
  const gameState = createGameState(ledger);
  const gathering = createGatheringSystem(scene);
  const lightBombs = createLightBombs(scene, position => {
    sporeTide.push(3);
    let hits = 0;
    for (const node of nodes) {
      if (!node.threat || !node.mesh.visible || node.position.distanceTo(position) > 4.5) continue;
      node.health = (node.health ?? 24) - (node.kind === 'SPOREMOTHER' ? 48 : 24);
      if (node.kind === 'SPOREMOTHER') node.coreExposeTime = 3;
      effects.hit(node.position);
      hits++;
      if (node.health <= 0) {
        node.mesh.visible = false;
        inventory.add('RESIN', 1);
        inventory.add('CHITIN', 1);
        ledger.recordCreatureDrivenOff();
      }
    }
    hud.toast(hits ? `LIGHT BOMB · ${hits} CREATURE HIT${hits > 1 ? 'S' : ''} · TIDE PUSHED`
      : 'LIGHT BOMB · TIDE PUSHED BACK');
  });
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
  else document.body.classList.add('shot-frozen', `shot-${shotName}`);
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
  weatherEvents.update(timeState);
  if (shotName) {
    stageShot(shotName, { scene, camera, wren, inventory, stats, nodes, lights, pell, speechBubbles, buildMenu, buildPreview, choiceCard, questLog, craftingTree });
    questPanel.render();
    const shotCaptions = {
      cover: ['SPORE TIDE RISING!', 'Tide in 0:18 · the Sporemother wakes tonight'],
      build: ['GATHER BY DAY', 'Every lamp begins with a forager'],
      siege: ['THE SPOREMOTHER RISES!', 'Hold the light. Protect the camp.'],
      ledger: ['5 NIGHTS SURVIVED!', 'The Great Lamp burns again'],
    };
    if (shotCaptions[shotName]) captions.show(...shotCaptions[shotName], Infinity);
    timeState = cycle.update(0);
    const event = weatherEvents.update(timeState, shotName === 'siege' ? 'SPORE_STORM' : null);
    if (shotName === 'cover') sporeTide.push(2.5);
    sporeTide.update(timeState, lights, sporemother?.surgeTime ?? 0, 0, event);
    raining = weather.update(timeState, 0, event);
  }
  return {
    shotName, scene, camera, renderer, wren, cameraRig, effects, combat, audio, input, hud,
    bossBar, speechBubbles, dialogue, questLog, questPanel, captions, buildMenu, craftingTree, buildPreview,
    threatTags, tideRadar, minimap, tideForecast, inventory, stats, ledger, gameState, gathering, lightBombs,
    lights, walls, territory, screens, ledgerCard, choiceCard, sporeTide, weather, weatherEvents,
    nodes, pell, sporemother, timeState, raining, cycle, buildStructure, settlement,
  };
}
