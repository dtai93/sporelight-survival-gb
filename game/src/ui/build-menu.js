// Presents structure choices, costs, and rotation controls.
import { RECIPES, recipeCostText } from '../systems/crafting-recipes.js';

export function createBuildMenu() {
  const panel = document.createElement('section');
  panel.id = 'buildMenu';
  panel.className = 'plate build-menu';
  panel.hidden = true;
  panel.innerHTML = '<b>BUILD · CLICK GROUND TO PLACE</b><div class="build-recipes"></div><small>R ROTATE · ESC CANCEL</small>';
  document.body.append(panel);
  const list = panel.querySelector('.build-recipes');
  list.innerHTML = RECIPES.map(recipe =>
    `<button type="button" data-recipe="${recipe.id}"><strong>${recipe.name}</strong><span>${recipeCostText(recipe.cost)}</span></button>`,
  ).join('');
  let selected = 'lantern';
  let rotation = 0;
  for (const button of list.querySelectorAll('button')) {
    button.addEventListener('click', () => { selected = button.dataset.recipe; });
  }
  return {
    toggle() { panel.hidden = !panel.hidden; },
    open() { panel.hidden = false; },
    close() { panel.hidden = true; },
    isOpen() { return !panel.hidden; },
    recipe() { return RECIPES.find(item => item.id === selected); },
    select(id) {
      if (RECIPES.some(item => item.id === id)) selected = id;
      panel.hidden = false;
    },
    rotate() { rotation = (rotation + Math.PI / 4) % (Math.PI * 2); },
    angle() { return rotation; },
    render(inventory) {
      for (const button of list.querySelectorAll('button')) {
        const recipe = RECIPES.find(item => item.id === button.dataset.recipe);
        const affordable = Object.entries(recipe.cost).every(([item, amount]) => inventory.counts[item] >= amount);
        button.classList.toggle('affordable', affordable);
        button.classList.toggle('chosen', recipe.id === selected);
      }
    },
  };
}
