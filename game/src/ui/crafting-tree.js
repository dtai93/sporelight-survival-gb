// Shows the resource-to-defense crafting graph and handles its clickable nodes.
import { RECIPES, recipeCostText } from '../systems/crafting-recipes.js';

const plans = [
  { id: 'rope', name: 'Rope', cost: { WOOD: 2, CHITIN: 1 }, output: 'ROPE', lane: 0 },
  { id: 'oil', name: 'Lamp Oil', cost: { RESIN: 1, BERRIES: 1 }, output: 'LAMP_OIL', lane: 1 },
  { id: 'stew', name: 'Stew', cost: { BERRIES: 2 }, output: 'STEW', lane: 2 },
  { id: 'lantern', name: 'Lantern Post', danger: 'SPORES', lane: 0 },
  { id: 'hearth', name: 'Hearth', danger: 'NIGHT', lane: 1 },
  { id: 'thorn-wall', name: 'Thorn Wall', danger: 'THORNBACK', lane: 2 },
  { id: 'spore-sieve', name: 'Spore Sieve', danger: 'SPORES', lane: 3 },
  { id: 'bedroll', name: 'Bedroll', danger: 'FATIGUE', lane: 4 },
  { id: 'great-lamp', name: 'Great Lamp', danger: 'SPOREMOTHER', lane: 5 },
  { id: 'stone-axe', name: 'Stone Axe', cost: { WOOD: 2, STONE: 2 }, output: 'STONE_AXE', danger: 'NIGHT', lane: 6 },
  { id: 'light-bomb', name: 'Light Bomb', cost: { GLOWCAP: 1, RESIN: 1 }, output: 'LIGHT_BOMB', danger: 'SPOREMOTHER', lane: 6 },
];

export function createCraftingTree(buildMenu, hud) {
  const panel = document.createElement('section');
  panel.className = 'crafting-tree plate';
  panel.hidden = true;
  panel.innerHTML = '<header><b>FORAGER&#39;S CRAFTING TREE</b><span>RESOURCES → PREPARATION → DEFENSE</span><button type="button" class="tree-close">CLOSE · C</button></header><div class="tree-columns"><div class="tree-lane"><h3>GATHER</h3><div class="tree-resources"></div></div><div class="tree-lane"><h3>PREPARE</h3><div class="tree-prep"></div></div><div class="tree-lane"><h3>BUILD · SURVIVE</h3><div class="tree-build"></div></div></div><footer>SELECT A NODE TO CRAFT OR EQUIP IT · GREEN = READY · DEFENDS AGAINST: THORNBACK / SPORES / SPOREMOTHER</footer>';
  document.body.append(panel);
  const resourceArea = panel.querySelector('.tree-resources');
  resourceArea.innerHTML = ['WOOD', 'STONE', 'BERRIES', 'GLOWCAP', 'RESIN', 'CHITIN']
    .map(name => `<div class="tree-node resource" data-item="${name}"><b>${name}</b><span class="node-count">0</span></div>`).join('');
  const prepArea = panel.querySelector('.tree-prep');
  prepArea.innerHTML = plans.slice(0, 3).map(plan =>
    `<button class="tree-node" data-plan="${plan.id}"><b>${plan.name}</b><span>${recipeCostText(plan.cost)}</span><small>CRAFT 1</small></button>`,
  ).join('');
  const buildArea = panel.querySelector('.tree-build');
  let inventoryRef = null;
  buildArea.innerHTML = plans.slice(3).map(plan => {
    const recipe = RECIPES.find(item => item.id === plan.id);
    const cost = recipe?.cost || plan.cost;
    return `<button class="tree-node defense" data-plan="${plan.id}"><b>${plan.name}</b><span>${recipeCostText(cost)}</span><small>DEFENDS AGAINST: ${plan.danger}</small></button>`;
  }).join('');
  panel.querySelector('.tree-close').addEventListener('click', () => panel.hidden = true);
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-plan]');
    if (!button) return;
    const plan = plans.find(item => item.id === button.dataset.plan);
    if (plan.output) {
      if (!inventoryRef?.spend(plan.cost)) { hud.toast(`NEED ${recipeCostText(plan.cost).toUpperCase()}`); return; }
      inventoryRef.add(plan.output, 1);
      hud.toast(`${plan.name.toUpperCase()} CRAFTED`);
      return;
    }
    if (RECIPES.some(recipe => recipe.id === plan.id)) {
      panel.hidden = true;
      buildMenu.select(plan.id);
      buildMenu.open();
    } else hud.toast('STONE AXE · CRAFTING PLAN LOCKED');
  });
  return {
    toggle(inventory) {
      inventoryRef = inventory;
      panel.hidden = !panel.hidden;
      this.render(inventory);
    },
    show(inventory) {
      inventoryRef = inventory;
      panel.hidden = false;
      this.render(inventory);
    },
    isOpen() { return !panel.hidden; },
    render(inventory) {
      for (const node of resourceArea.querySelectorAll('[data-item]')) {
        node.querySelector('.node-count').textContent = inventory.counts[node.dataset.item] ?? 0;
      }
      for (const node of panel.querySelectorAll('[data-plan]')) {
        const plan = plans.find(item => item.id === node.dataset.plan);
        const recipe = RECIPES.find(item => item.id === plan.id);
        const cost = recipe?.cost || plan.cost;
        const ready = Object.entries(cost || {}).every(([item, amount]) => (inventory.counts[item] || 0) >= amount);
        node.classList.toggle('ready', ready);
        node.classList.toggle('locked', !ready);
      }
    },
  };
}
