const ITEMS = ['WOOD', 'STONE', 'BERRIES', 'GLOWCAP', 'RESIN', 'LANTERN', 'STEW', 'CHITIN'];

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
      <section class="plate clock"><b id="dayPhase">DAY 1 · MORNING</b><span id="clock">06:00</span><small id="tideClock">SPORE TIDE IN 03:30</small></section>
      <section class="plate threat"><b>FOREST WATCH</b><span id="threatLabel">THORNBACK · 12 m</span><small>CLICK TO GATHER · SPACE DODGE</small></section>
    </header>
    <div id="worldTag" class="world-tag">IN LIGHT</div>
    <div class="objective plate">OBJECTIVE <b id="objective">Gather supplies · build a lantern</b></div>
    <footer class="plate inventory"><b>INVENTORY</b><div id="slots"></div><small>WASD MOVE · SHIFT SPRINT · CLICK GATHER · B BUILD · E EAT</small></footer>
    <div id="toast" class="toast"></div>`;
  document.body.append(root);
  const slots = root.querySelector('#slots');
  slots.innerHTML = ITEMS.map((item, index) =>
    `<div class="slot"><small>${index + 1}</small><b>${item.slice(0, 3)}</b><strong id="item${item}">0</strong></div>`,
  ).join('');
  const get = id => root.querySelector(`#${id}`);
  return {
    render(state) {
      document.body.classList.toggle('critical', state.health < 35);
      get('healthValue').textContent = Math.ceil(state.health);
      get('hungerValue').textContent = Math.ceil(state.hunger);
      get('healthBar').style.width = `${Math.max(0, state.health)}%`;
      get('hungerBar').style.width = `${Math.max(0, state.hunger)}%`;
      get('dayPhase').textContent = `DAY ${state.day} · ${state.phase}`;
      get('clock').textContent = `${String(state.hour).padStart(2, '0')}:${String(state.minute).padStart(2, '0')}`;
      get('tideClock').textContent = state.phase === 'DAY' ? 'SPORE TIDE IN 03:30' : 'SPORE TIDE ACTIVE';
      get('threatLabel').textContent = state.threat || 'THORNBACK · 12 m';
      get('worldTag').textContent = state.safe ? 'IN LIGHT' : 'IN SPORES · −2 HP/s';
      get('worldTag').className = `world-tag ${state.safe ? 'safe' : 'danger'}`;
      get('objective').textContent = state.objective;
      for (const [item, count] of Object.entries(state.inventory)) {
        const label = get(`item${item}`);
        if (label) label.textContent = count;
      }
    },
    toast(message) {
      const el = get('toast');
      el.textContent = message;
      el.classList.add('visible');
      setTimeout(() => el.classList.remove('visible'), 1100);
    },
  };
}
