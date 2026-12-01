// Advances hunger, health, light exposure, and glowcap choices.
export function createSurvivalStats() {
  return {
    health: 100,
    hunger: 82,
    lightSeconds: 0,
    glowcapsEaten: 0,
    glowcapsBurned: 0,
    update(dt, safe, sprinting = false, lightSeconds = 0) {
      this.hunger = Math.max(0, this.hunger - dt * (0.035 + (sprinting ? 0.08 : 0)));
      if (this.hunger === 0) this.damage(dt * 0.7);
      if (!safe) this.damage(dt * 2);
      this.lightSeconds = Math.max(0, lightSeconds);
    },
    damage(value) { this.health = Math.max(0, this.health - value); },
    heal(value) { this.health = Math.min(100, this.health + value); },
    eat(value, healing = 4) {
      this.hunger = Math.min(100, this.hunger + value);
      this.heal(healing);
    },
  };
}
