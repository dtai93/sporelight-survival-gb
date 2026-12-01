// Stores stack counts and selection state for Wren's eight-slot satchel.
const ITEMS = ['WOOD', 'STONE', 'BERRIES', 'GLOWCAP', 'RESIN', 'LANTERN', 'STEW', 'CHITIN', 'LIGHT_BOMB', 'ROPE', 'LAMP_OIL', 'STONE_AXE'];

export function createInventory() {
  const counts = Object.fromEntries(ITEMS.map(item => [item, 0]));
  Object.assign(counts, { WOOD: 4, STONE: 5, BERRIES: 2, GLOWCAP: 1 });
  return {
    counts,
    selected: 0,
    add(item, amount) {
      if (!ITEMS.includes(item) || amount <= 0) return 0;
      const added = Math.min(amount, 99 - counts[item]);
      counts[item] += added;
      return added;
    },
    spend(cost) {
      if (Object.entries(cost).some(([item, amount]) => (counts[item] || 0) < amount)) return false;
      for (const [item, amount] of Object.entries(cost)) counts[item] -= amount;
      return true;
    },
    select(index) { this.selected = Math.max(0, Math.min(7, index)); },
    cycle(direction) { this.select((this.selected + direction + 8) % 8); },
  };
}
