// Updates each forest threat with its distinct movement behavior.
import { updateMothwingSwarm } from './mothwing-swarm.js';
import { updateThornback } from './thornback.js';
import { updateSporewight } from './sporewight.js';
import { updateSporemother } from './sporemother.js';

const FIRST_NIGHT = { MOTHWING: 1, THORNBACK: 1, SPOREWIGHT: 2 };

export function updateCreatures(nodes, player, lights, stats, time, dt, walls = [], onWallBroken = () => {}) {
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  for (const node of nodes) {
    if (!node.threat) continue;
    const active = node.kind === 'SPOREMOTHER'
      ? night && (time.day === 3 || time.day === 5)
      : night && time.day >= FIRST_NIGHT[node.kind];
    node.mesh.visible = active && (node.health ?? 24) > 0;
    if (!node.mesh.visible) continue;
    if (node.kind === 'MOTHWING') {
      updateMothwingSwarm(node, player, lights, time, dt);
    } else if (node.kind === 'THORNBACK') {
      updateThornback(node, player, stats, time, dt, walls, onWallBroken);
    } else if (node.kind === 'SPOREWIGHT') {
      updateSporewight(node, player, lights, stats, time, dt);
    } else if (node.kind === 'SPOREMOTHER') {
      updateSporemother(node, player, lights, stats, time, dt);
    }
  }
}
