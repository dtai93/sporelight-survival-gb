// Records each night's safety, supplies, and threat outcomes.
import { seedCode } from './save-seed.js';

export function createNightLedger(seed) {
  let previousPhase = 'DAY';
  let nightSeconds = 0;
  let litSeconds = 0;
  let creaturesDrivenOff = 0;
  let wallsBroken = 0;
  let nights = 0;

  return {
    update(dt, phase, safe, stats, inventory) {
      if (phase === 'DUSK' || phase === 'NIGHT') {
        nightSeconds += dt;
        if (safe) litSeconds += dt;
      }
      let report = null;
      if (previousPhase === 'NIGHT' && phase === 'DAWN') {
        nights++;
        const food = (inventory.counts.BERRIES || 0) + (inventory.counts.STEW || 0);
        report = {
          nights,
          lightPercent: nightSeconds > 0 ? Math.round(litSeconds / nightSeconds * 100) : 0,
          glowcapsEaten: stats.glowcapsEaten,
          glowcapsBurned: stats.glowcapsBurned,
          wallsBroken,
          creaturesDrivenOff,
          foodLeft: food,
          seed: seedCode(seed, nights),
        };
        nightSeconds = 0;
        litSeconds = 0;
        creaturesDrivenOff = 0;
        wallsBroken = 0;
      }
      previousPhase = phase;
      return report;
    },
    recordCreatureDrivenOff() { creaturesDrivenOff++; },
    recordWallBroken() { wallsBroken++; },
    get nights() { return nights; },
  };
}
