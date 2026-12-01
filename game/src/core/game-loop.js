// Advances gameplay at 60 Hz and renders the shared world state.
import * as THREE from 'three';
import { STEP } from './config.js';
import { movePlayer } from '../actors/player.js';
import { updateCreatures } from '../actors/creature-director.js';
import { updateOldPell } from '../actors/old-pell.js';
import { LIGHT_BOMB_RECIPE } from '../systems/crafting-recipes.js';

export function startGameLoop(context) {
  const {
    shotName, scene, camera, renderer, wren, cameraRig, effects, combat, audio, input, hud,
    bossBar, speechBubbles, dialogue, questLog, questPanel, captions, buildMenu, craftingTree, buildPreview,
    threatTags, tideRadar, minimap, tideForecast, inventory, stats, ledger, gameState, gathering, lightBombs,
    lights, walls, territory, screens, ledgerCard, choiceCard, sporeTide, weather, weatherEvents,
    nodes, pell, sporemother, timeState: initialTimeState, raining: initialRaining,
  } = context;
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let timeState = initialTimeState;
  let raining = initialRaining;
  let previousPhase = timeState.phase;
  let accumulator = 0;
  let previous = performance.now();
  let shotUiUpdated = false;

  function update() {
    if (input.consumeKey('KeyP') && (gameState.mode === 'playing' || gameState.mode === 'paused')) {
      gameState.togglePause();
      if (gameState.mode === 'paused') screens.showPause();
      else screens.hide();
      return;
    }
    if (input.consumeKey('KeyM')) hud.toast(audio.toggleMuted() ? 'AUDIO MUTED' : 'AUDIO RESTORED');
    if (!gameState.playing) return;
    if (combat.consumeHitStop()) { combat.update(STEP); return; }
    combat.update(STEP);
    timeState = context.cycle.update(STEP);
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
    const tideStrength = timeState.phase === 'DUSK' ? (timeState.seconds - 210) / 45
      : timeState.phase === 'NIGHT' ? 1
        : timeState.phase === 'DAWN' ? 1 - (timeState.seconds - 330) / 30 : 0;
    audio.setTide(timeState.phase === 'DUSK' || timeState.phase === 'NIGHT' || timeState.phase === 'DAWN', tideStrength);
    const weatherEvent = weatherEvents.update(timeState);
    sporeTide.update(timeState, lights, sporemother?.surgeTime ?? 0, STEP, weatherEvent);
    raining = weather.update(timeState, STEP, weatherEvent);
    territory.update(STEP, timeState.phase, raining);
    const fallBack = hud.getCampPlan() === 'FALL BACK'
      && (timeState.phase === 'DUSK' || timeState.phase === 'NIGHT');
    const greatLamp = lights.find(light => light.kind === 'great-lamp');
    if (greatLamp) {
      greatLamp.radius = greatLamp.baseRadius + (fallBack ? 2 : 0);
      if (fallBack && greatLamp.fuelSeconds > 0) greatLamp.fuelSeconds = Math.max(0, greatLamp.fuelSeconds - STEP * 0.45);
    }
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
    if (input.consumeKey('KeyC')) craftingTree.toggle(inventory);
    if (input.consumeKey('KeyJ')) questPanel.toggle();
    if (input.consumeKey('KeyT')) {
      if (inventory.spend(LIGHT_BOMB_RECIPE.cost)) {
        inventory.add('LIGHT_BOMB', 1);
        hud.toast('LIGHT BOMB CRAFTED · RIGHT-CLICK TO THROW');
      } else hud.toast('LIGHT BOMB COST · 1 GLOWCAP + 1 RESIN');
    }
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
    if (buildMenu.isOpen() && hasPlacementPoint) buildPreview.show(placementPoint, placeable, buildMenu.angle(), recipe.id);
    else buildPreview.hide();
    if (input.consumePress()) {
      if (buildMenu.isOpen()) {
        if (placeable && inventory.spend(recipe.cost)) {
          audio.play('build');
          const structure = context.buildStructure(scene, recipe.id, placementPoint, buildMenu.angle());
          lights.push(structure);
          if (recipe.id === 'thorn-wall') { structure.health = 3; walls.push(structure); }
          if (recipe.id === 'great-lamp' && questLog.record('greatLamp')) dialogue.trigger('quest');
          if (recipe.id === 'lantern') inventory.add('LANTERN', 1);
          const questId = recipe.id === 'lantern' ? 'lantern' : recipe.id === 'thorn-wall' ? 'wall' : null;
          if (questId && questLog.record(questId)) dialogue.trigger('quest');
          hud.toast(`${recipe.name.toUpperCase()} BUILT`);
          buildMenu.render(inventory);
        } else hud.toast('INVALID SITE OR MISSING MATERIALS');
      } else {
        const combatMessage = combat.strike(nodes, wren, inventory);
        if (combatMessage) { audio.play('hit'); cameraRig.shake(0.35); }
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
    if (input.consumeRightPress() && !buildMenu.isOpen()) {
      if (inventory.spend({ LIGHT_BOMB: 1 })) {
        const target = hasPlacementPoint ? placementPoint.clone() : wren.position.clone();
        const offset = target.clone().sub(wren.position);
        if (!hasPlacementPoint || offset.lengthSq() < 0.1) {
          offset.set(Math.sin(wren.rotation.y), 0, Math.cos(wren.rotation.y)).multiplyScalar(8);
          target.copy(wren.position).add(offset);
        }
        if (offset.length() > 12) target.copy(wren.position).add(offset.normalize().multiplyScalar(12));
        target.y = 1;
        lightBombs.throw(wren.position.clone().add(new THREE.Vector3(0, 1.4, 0)), target);
        audio.play('light');
      } else hud.toast('CRAFT A LIGHT BOMB · T');
    }
    if (!choiceCard.isOpen() && input.consumeKey('KeyE')) {
      if (inventory.counts.STEW > 0) {
        audio.play('eat'); inventory.spend({ STEW: 1 }); stats.eat(40, 12); hud.toast('STEW · +40 HUNGER · +12 HEALTH');
      } else if (inventory.counts.BERRIES > 0) {
        audio.play('eat'); inventory.spend({ BERRIES: 1 }); stats.eat(24); hud.toast('+24 HUNGER');
      } else hud.toast('NO FOOD IN SATCHEL');
    }
    if (input.consumeKey('KeyH')) {
      const hearth = lights.find(light => light.kind === 'hearth' && light.position.distanceTo(wren.position) < 3);
      if (hearth && inventory.spend({ BERRIES: 2 })) {
        inventory.add('STEW', 1); hud.toast('HEARTH COOKED · +1 STEW');
      } else hud.toast(hearth ? 'COOKING COST · 2 BERRIES' : 'STAND BESIDE A HEARTH TO COOK');
    }
    buildMenu.render(inventory);
    craftingTree.render(inventory);
    effects.update(STEP);
    lightBombs.update(STEP);
    const safe = timeState.phase === 'DAY' || timeState.phase === 'DAWN' || territory.isLit(wren.position);
    stats.update(STEP, safe, sprinting, territory.nearestSeconds(wren.position));
    if (stats.health <= 30) dialogue.trigger('lowHealth');
    speechBubbles.update(STEP);
    captions.update(STEP);
    const transition = gameState.update(STEP, timeState, safe, stats, inventory);
    if (sporemother?.health <= 0 && questLog.record('sporemother')) dialogue.trigger('quest');
    questPanel.render();
    if (transition?.type === 'failed') screens.showFailure(transition.night, transition.time);
    else if (transition?.type === 'ledger') ledgerCard.show(transition.report);
    else if (transition?.type === 'victory') {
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
      if (raycaster.ray.intersectPlane(ground, aim)) {
        wren.rotation.y = Math.atan2(aim.x - wren.position.x, aim.z - wren.position.z);
      }
    }
    renderer.render(scene, camera);
    if (!shotName || !shotUiUpdated) {
      threatTags.update(camera);
      tideRadar.update(camera, wren, timeState);
      minimap.update(wren, lights, pell, timeState);
      tideForecast.update(timeState.day, timeState.phase);
      bossBar.render(sporemother);
      speechBubbles.render(camera);
      combat.render();
    const threat = nodes.find(node => node.threat);
    const shotReadouts = {
      cover: ['THORNBACK · 8 m', 'Race home · raise the thorn wall 2/3'],
      build: ['MOTHWING · 18 m', 'Chop +3 wood · craft the Great Lamp'],
      siege: ['SPOREMOTHER · CORE EXPOSED', 'Break the titan core · NIGHT 3'],
      ledger: ['THORNBACK · 12 m', 'Rekindle the Great Lamp · 5/5'],
    };
    const [watchLabel, objective] = shotReadouts[shotName] || [
      `THORNBACK · ${wren.position.distanceTo(threat.position).toFixed(0)} m`,
      inventory.counts.LANTERN > 0 ? 'Hold the lantern · keep hunger above zero' : 'Gather wood + glowcap · press B to build',
    ];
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
      threat: watchLabel,
      objective,
      inventory: inventory.counts,
      selectedSlot: inventory.selected,
      decisionVisible: shotName === 'build'
        || (!shotName && (timeState.phase === 'DUSK' || timeState.phase === 'NIGHT')),
      pressureMeters: Math.max(0, Math.round(sporeTide.frontX - wren.position.x)),
      pressureRate: timeState.phase === 'DUSK' ? 32 : 0,
      });
      shotUiUpdated = Boolean(shotName);
    }
    if (shotName) window.__shotReady = true;
  }
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  requestAnimationFrame(frame);
}
