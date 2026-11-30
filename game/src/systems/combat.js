export function strikeNearestThreat(nodes, position, inventory) {
  let target = null;
  let range = 3.6;
  for (const node of nodes) {
    if (!node.threat || !node.mesh.visible) continue;
    const distance = position.distanceTo(node.position);
    if (distance < range) { target = node; range = distance; }
  }
  if (!target) return null;
  target.health = (target.health ?? 24) - 12;
  const knockback = target.position.clone().sub(position);
  knockback.y = 0;
  if (knockback.lengthSq()) target.position.addScaledVector(knockback.normalize(), 1.2);
  if (target.health <= 0) {
    target.mesh.visible = false;
    inventory.add('RESIN', 1);
    inventory.add('CHITIN', 1);
    return `${target.kind} DRIVEN OFF · +1 RESIN`;
  }
  return `-12 ${target.kind}`;
}
