// Charges Wren and damages palisade segments in its path.
export function updateThornback(node, player, stats, time, dt, walls = [], onWallBroken = () => {}) {
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  node.cooldown = Math.max(0, (node.cooldown || 0) - dt);
  node.windup = Math.max(0, (node.windup || 0) - dt);
  node.burst = Math.max(0, (node.burst || 0) - dt);
  if (!night) {
    node.mesh.rotation.z = Math.sin(time.seconds * 1.8) * 0.035;
    return;
  }
  const dx = player.position.x - node.position.x;
  const dz = player.position.z - node.position.z;
  const distance = Math.hypot(dx, dz);
  if (distance > 8) return;
  const wall = walls.find(item => item.health > 0 && item.position.distanceTo(node.position) < 1.35);
  if (wall) {
    if (node.cooldown === 0) {
      wall.health--;
      node.cooldown = 1.5;
      node.mesh.rotation.z = 0.18;
      if (wall.health <= 0) {
        wall.group.visible = false;
        onWallBroken();
      }
    }
    return;
  }
  if (node.windup > 0) {
    if (node.windup <= dt) {
      node.burst = 0.34;
      node.cooldown = 1.5;
    }
    node.mesh.rotation.z = Math.sin(time.seconds * 30) * 0.12;
    return;
  }
  if (node.burst > 0) {
    const direction = node.chargeDirection;
    node.position.x += direction.x * 8 * dt;
    node.position.z += direction.z * 8 * dt;
    if (node.burst <= dt) node.cooldown = 1.5;
    return;
  }
  if (node.cooldown === 0 && distance > 2.2) {
    node.windup = 0.42;
    node.chargeDirection = { x: dx / distance, z: dz / distance };
  }
  const speed = 1.3;
  if (distance > 1.5) {
    node.position.x += dx / distance * speed * dt;
    node.position.z += dz / distance * speed * dt;
  } else if (node.cooldown === 0) {
    stats.damage(12);
    player.position.x += dx / Math.max(distance, 0.1) * 0.65;
    player.position.z += dz / Math.max(distance, 0.1) * 0.65;
    node.cooldown = 1.5;
  }
  node.mesh.rotation.y = Math.atan2(dx, dz);
  node.mesh.rotation.z = node.cooldown === 0 ? Math.sin(time.seconds * 18) * 0.07 : 0;
}
