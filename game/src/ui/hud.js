// Renders the survival readouts, objectives, weather, and toast messages.
import { createInventoryBar } from './inventory-bar.js';

export function createHud() {
  const root = document.createElement('div');
  root.id = 'hud';
  root.innerHTML = `
    <header class="topbar">
      <section class="plate status"><strong class="brand">SPORELIGHT</strong>
        <div class="meter"><b>♥ HEALTH</b><span id="healthValue">100</span><i><em id="healthBar"></em></i></div>
        <div class="meter"><b>◆ HUNGER</b><span id="hungerValue">80</span><i><em id="hungerBar"></em></i></div>
        <small>WREN · FORAGER</small>
      </section>
      <section class="plate clock"><div class="tide-compass"><i class="radar-needle">▲</i></div><div class="clock-heading"><b id="dayPhase">DAY 1 · MORNING</b><span id="nightProgress" class="night-progress">NIGHT 1/5</span></div><span id="clock">06:00</span><small id="tideClock">SPORE TIDE IN 03:30</small><small id="lightClock">NEAREST LIGHT --</small><small id="weatherLabel">WIND ↗ · CLEAR SKIES</small></section>
      <section class="plate threat"><b>FOREST WATCH</b><span id="threatLabel">THORNBACK · 12 m</span><small class="threat-roster"><i>✦ MOTH</i> · <strong>◈ THORN</strong> · <em>✧ WIGHT</em></small></section>
    </header>
    <div class="plate lamp-pressure" id="lampPressure">LAMP RESERVE -- · FOG PRESSURE --</div>
    <section class="plate dusk-decision" id="duskDecision" hidden><b>DUSK DECISION</b>
      <button data-plan="HOLD CAMP" title="The outer wall takes the hit">HOLD CAMP · WALL</button>
      <button data-plan="FALL BACK" title="The Great Lamp burns hotter">FALL BACK · LAMP</button>
    </section>
    <div id="worldTag" class="world-tag">IN LIGHT</div>
    <div class="objective plate">OBJECTIVE <b id="objective">Gather supplies · build a lantern</b></div>
    <footer class="plate inventory"><b>INVENTORY</b><div id="slots"></div><small>WASD MOVE · SHIFT SPRINT · CLICK GATHER · B BUILD · C CRAFT · H COOK · E EAT · M MUTE</small></footer>
    <div id="toast" class="toast"></div>`;
  document.body.append(root);
  let campPlan = 'HOLD CAMP';
  const decision = root.querySelector('#duskDecision');
  for (const button of decision.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      campPlan = button.dataset.plan;
      for (const option of decision.querySelectorAll('button')) {
        option.classList.toggle('chosen', option === button);
      }
    });
  }
  decision.querySelector('[data-plan="HOLD CAMP"]').classList.add('chosen');
  const inventoryBar = createInventoryBar(root);
  const get = id => root.querySelector(`#${id}`);
  return {
    render(state) {
      document.body.classList.toggle('critical', state.health < 35);
      get('healthValue').textContent = Math.ceil(state.health);
      get('hungerValue').textContent = Math.ceil(state.hunger);
      get('healthBar').style.width = `${Math.max(0, state.health)}%`;
      get('hungerBar').style.width = `${Math.max(0, state.hunger)}%`;
      get('dayPhase').textContent = `DAY ${state.day} · ${state.phase}`;
      get('nightProgress').textContent = `NIGHT ${Math.min(5, state.day)}/5`;
      get('clock').textContent = `${String(state.hour).padStart(2, '0')}:${String(state.minute).padStart(2, '0')}`;
      const remaining = Math.max(0, 210 - (state.seconds ?? 0));
      const tideLabel = {
        DAY: `SPORE TIDE IN ${Math.floor(remaining / 60)}:${String(Math.floor(remaining % 60)).padStart(2, '0')}`,
        DUSK: 'SPORE FRONT ADVANCING',
        NIGHT: 'SPORE TIDE ACTIVE',
        DAWN: 'TIDE BURNS OFF AT SUNRISE',
      };
      get('tideClock').textContent = tideLabel[state.phase];
      get('lightClock').textContent = `NEAREST LIGHT ${Math.floor(state.lightSeconds / 60)}:${String(Math.floor(state.lightSeconds % 60)).padStart(2, '0')}`;
      get('weatherLabel').textContent = state.raining ? 'WIND ↗ · RAIN: LANTERNS -25%' : 'WIND ↗ · CLEAR SKIES';
      get('threatLabel').textContent = state.threat || 'THORNBACK · 12 m';
      get('worldTag').textContent = state.safe ? 'IN LIGHT' : 'IN SPORES · −2 HP/s';
      get('worldTag').className = `world-tag ${state.safe ? 'safe' : 'danger'}`;
      get('objective').textContent = state.objective;
      decision.hidden = !state.decisionVisible;
      const fogRate = state.pressureRate ? `-${state.pressureRate} m/min` : 'STABLE';
      get('lampPressure').textContent = `LAMP RESERVE ${Math.floor(state.lightSeconds / 60)}:${String(Math.floor(state.lightSeconds % 60)).padStart(2, '0')} · FOG PRESSURE ${state.pressureMeters}m · ${fogRate}`;
      inventoryBar.render({ counts: state.inventory, selected: state.selectedSlot ?? 0 });
    },
    getCampPlan() { return campPlan; },
    toast(message) {
      const el = get('toast');
      el.textContent = message;
      el.classList.add('visible');
      setTimeout(() => el.classList.remove('visible'), 1100);
    },
  };
}
