export function gatherNearest(nodes, position, scene, inventory) {
  let nearest = null;
  let distance = 3.2;
  for (const node of nodes) {
    if (node.threat || !node.mesh.visible) continue;
    const next = position.distanceTo(node.position);
    if (next < distance) { nearest = node; distance = next; }
  }
  if (!nearest) return null;
  nearest.mesh.visible = false;
  inventory.add(nearest.kind, nearest.amount);
  return `+${nearest.amount} ${nearest.kind}`;
}
