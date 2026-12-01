// Circles nearby lights and dims them while the swarm is active.
export function updateMothwingSwarm(node, player, lights, time, dt) {
  const night = time.phase === 'DUSK' || time.phase === 'NIGHT';
  node.cooldown = Math.max(0, (node.cooldown || 0) - dt);
  const targetLight = lights
    .filter(light => light.radius > 0 && light.fuelSeconds > 0)
    .sort((a, b) => a.position.distanceTo(node.position) - b.position.distanceTo(node.position))[0];
  const center = targetLight?.position ?? player.position;
  const angle = time.seconds * 1.8 + (node.orbitOffset ?? 0);
  const orbitRadius = targetLight ? Math.max(1.2, targetLight.radius * 0.55) : 2.8;
  const targetX = center.x + Math.cos(angle) * orbitRadius;
  const targetZ = center.z + Math.sin(angle) * orbitRadius;
  const dx = targetX - node.position.x;
  const dz = targetZ - node.position.z;
  const length = Math.hypot(dx, dz);
  if (length > 0.1) {
    const speed = night ? 2.1 : 0.8;
    node.position.x += dx / length * Math.min(length, speed * dt);
    node.position.z += dz / length * Math.min(length, speed * dt);
  }
  node.position.y = 2.3 + Math.sin(time.seconds * 4 + angle) * 0.35;
  for (const [index, moth] of (node.mesh.userData.moths ?? []).entries()) {
    const flap = Math.sin(time.seconds * 24 + index * 1.7) * 0.7;
    moth.userData.wings[0].rotation.z = flap;
    moth.userData.wings[1].rotation.z = -flap;
    moth.rotation.y += dt * (index % 2 ? -0.5 : 0.5);
  }
  if (night && targetLight && node.position.distanceTo(targetLight.position) < targetLight.radius && node.cooldown === 0) {
    targetLight.fuelSeconds = Math.max(0, targetLight.fuelSeconds - 5);
    node.cooldown = 2.2;
    node.mesh.userData.dimming = 0.45;
  }
  node.mesh.userData.dimming = Math.max(0, (node.mesh.userData.dimming || 0) - dt);
}
