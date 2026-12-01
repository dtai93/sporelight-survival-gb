// Displays the active Sporemother phase and remaining health.
export function createBossBar() {
  const plate = document.createElement('section');
  plate.className = 'boss-bar';
  plate.innerHTML = '<b></b><span></span><i></i>';
  document.body.append(plate);
  const title = plate.querySelector('b');
  const phase = plate.querySelector('span');
  const fill = plate.querySelector('i');
  return {
    render(boss) {
      const visible = Boolean(boss?.mesh.visible && boss.health > 0);
      plate.hidden = !visible;
      if (!visible) return;
      const ratio = Math.max(0, boss.health / boss.maxHealth);
      title.textContent = `THE SPOREMOTHER · ${Math.round(ratio * 100)}%`;
      phase.textContent = ratio > 0.66 ? 'PHASE I · AWAKENING'
        : ratio > 0.33 ? 'PHASE II · SPORE SURGE' : 'PHASE III · CORE EXPOSED';
      fill.style.width = `${ratio * 100}%`;
    },
  };
}
