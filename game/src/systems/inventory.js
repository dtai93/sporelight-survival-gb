export function createInventory() {
  const counts = { WOOD: 4, STONE: 5, BERRIES: 2, GLOWCAP: 1, RESIN: 0, LANTERN: 0, STEW: 0, CHITIN: 0 };
  return {
    counts,
    add(item, amount) { counts[item] = (counts[item] || 0) + amount; },
    spend(cost) {
      if (Object.entries(cost).some(([item, amount]) => (counts[item] || 0) < amount)) return false;
      for (const [item, amount] of Object.entries(cost)) counts[item] -= amount;
      return true;
    },
  };
}
