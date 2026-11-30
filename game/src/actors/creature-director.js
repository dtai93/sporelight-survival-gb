import * as THREE from 'three';

export function updateCreatures(nodes, player, lights, stats, time, dt) {
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  for (const node of nodes) {
    if (!node.threat || !node.mesh.visible) continue;
    node.cooldown = Math.max(0, (node.cooldown || 0) - dt);
    if (node.kind === 'MOTHWING') {
      node.position.y = 2.5 + Math.sin(time.seconds * 2.1) * 0.25;
      continue;
    }
    if (!night) continue;
    const offset = player.position.clone().sub(node.position);
    const distance = offset.length();
    if (node.kind === 'SPOREWIGHT' && lights.some(light => light.position.distanceTo(node.position) < light.radius)) continue;
    if (distance > 1.7) {
      offset.y = 0;
      node.position.addScaledVector(offset.normalize(), (node.kind === 'THORNBACK' ? 2.3 : 1.2) * dt);
      if (node.kind === 'THORNBACK') node.mesh.rotation.z = Math.sin(time.seconds * 12) * 0.08;
    } else if (node.cooldown === 0) {
      stats.damage(node.kind === 'THORNBACK' ? 12 : 7);
      node.cooldown = node.kind === 'THORNBACK' ? 1.4 : 2;
    }
  }
}
