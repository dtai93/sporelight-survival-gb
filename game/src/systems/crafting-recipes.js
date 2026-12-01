// Defines structure recipes and their readable material costs.
export const RECIPES = [
  { id: 'lantern', name: 'Lantern Post', cost: { WOOD: 3, GLOWCAP: 1 }, light: 6 },
  { id: 'hearth', name: 'Hearth', cost: { STONE: 5, WOOD: 4 }, light: 9 },
  { id: 'thorn-wall', name: 'Thorn Wall', cost: { WOOD: 2 } },
  { id: 'spore-sieve', name: 'Spore Sieve', cost: { RESIN: 2, STONE: 3 } },
  { id: 'bedroll', name: 'Bedroll', cost: { WOOD: 4 } },
];

export function recipeCostText(cost) {
  return Object.entries(cost).map(([item, amount]) => `${amount} ${item.toLowerCase()}`).join(' + ');
}
