export function createSurvivalStats() {
  return {
    health: 100,
    hunger: 82,
    update(dt, safe) {
      this.hunger = Math.max(0, this.hunger - dt * 0.035);
      if (this.hunger === 0) this.health = Math.max(0, this.health - dt * 0.7);
      if (!safe) this.health = Math.max(0, this.health - dt * 2);
    },
    damage(value) { this.health = Math.max(0, this.health - value); },
    eat(value) { this.hunger = Math.min(100, this.hunger + value); this.health = Math.min(100, this.health + 4); },
  };
}
