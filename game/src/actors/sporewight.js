// Hunts exposed players and retreats from safe light territory.
export function updateSporewight(node, player, lights, stats, time, dt) {
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  node.cooldown = Math.max(0, (node.cooldown || 0) - dt);
  node.position.y = Math.sin(time.seconds * 1.6 + node.position.x) * 0.12;
  if (!night) return;

  const lit = position => lights.some(light =>
    light.radius > 0 && light.fuelSeconds > 0 && light.position.distanceTo(position) < light.radius,
  );
  const dx = player.position.x - node.position.x;
  const dz = player.position.z - node.position.z;
  const distance = Math.hypot(dx, dz);
  if (lit(node.position)) {
    const awayX = node.position.x - player.position.x;
    const awayZ = node.position.z - player.position.z;
    const length = Math.max(Math.hypot(awayX, awayZ), 0.1);
    node.position.x += awayX / length * 1.8 * dt;
    node.position.z += awayZ / length * 1.8 * dt;
  } else if (distance > 1.65) {
    node.position.x += dx / distance * 1.25 * dt;
    node.position.z += dz / distance * 1.25 * dt;
  } else if (!lit(player.position) && node.cooldown === 0) {
    stats.damage(7);
    node.cooldown = 1.8;
  }
  node.mesh.rotation.y = Math.atan2(dx, dz);
}
